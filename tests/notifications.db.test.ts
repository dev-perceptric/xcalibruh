// The times notifications sort by and the notification bell's tables, on a real Postgres. They prove: a channel's part of
// a post is stamped when it fails and keeps that time while it stays failed, a channel is stamped when it starts needing
// a reconnect, both are cleared when the status moves on, and the bell's seen time never moves back.
//
// It starts its own Postgres from the binaries on this machine (initdb and pg_ctl, run as the postgres user when the
// tests run as root) and skips when there are none.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { chmodSync, existsSync, mkdtempSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { SCHEMA } from "./db";

function findBin(name: string): string | null {
  const r = spawnSync("which", [name], { encoding: "utf8" });
  if (r.status === 0 && r.stdout.trim()) return r.stdout.trim();
  const root = "/usr/lib/postgresql";
  if (!existsSync(root)) return null;
  for (const v of readdirSync(root).sort().reverse()) {
    const p = join(root, v, "bin", name);
    if (existsSync(p)) return p;
  }
  return null;
}

const initdb = findBin("initdb");
const pgCtl = findBin("pg_ctl");
const psqlBin = findBin("psql");
const root = process.getuid?.() === 0;
const asPg = root && spawnSync("id", ["postgres"]).status === 0 ? ["runuser", "-u", "postgres", "--"] : [];
const ready = !!(initdb && pgCtl && psqlBin) && (!root || asPg.length > 0);
const skip = ready ? false : "no Postgres binaries here";

let dir = "";
const port = 55000 + Math.floor(Math.random() * 900);

const run = (cmd: string, args: string[]) => {
  const [bin, ...rest] = [...asPg, cmd, ...args];
  return execFileSync(bin, rest, { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
};
const conn = () => ["-h", dir, "-p", String(port), "-U", "postgres", "-d", "postgres", "-v", "ON_ERROR_STOP=1"];

function sql(q: string): string[][] {
  const out = execFileSync(psqlBin!, [...conn(), "-tA", "-F", "\t", "-c", q], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
  return out
    .split("\n")
    .filter((l) => l.length)
    .map((l) => l.split("\t"));
}

const one = (q: string) => sql(q)[0]?.[0] ?? "";

let ws = "";
let n = 0;
const newWs = () => one("insert into public.workspaces (name) values ('w') returning id");
const newChannel = (status = "active", col = "id") => one(`insert into public.channels (workspace_id, network, account_id, name, status) values ('${ws}', 'x', 'a${++n}', 'Us', '${status}') returning ${col}`);

before(() => {
  if (!ready) return;
  dir = mkdtempSync(join(tmpdir(), "notices-pg-"));
  chmodSync(dir, 0o777);
  const data = join(dir, "data");
  run(initdb!, ["-D", data, "-U", "postgres", "--auth=trust", "-E", "UTF8"]);
  run(pgCtl!, ["-D", data, "-o", `-p ${port} -k ${dir} -c listen_addresses='' -c fsync=off`, "-w", "-l", join(dir, "log"), "start"]);
  execFileSync(psqlBin!, [...conn(), "-q"], { input: SCHEMA, encoding: "utf8", stdio: ["pipe", "pipe", "pipe"] });
  ws = newWs();
});

after(() => {
  if (!ready || !dir) return;
  try {
    run(pgCtl!, ["-D", join(dir, "data"), "-m", "immediate", "stop"]);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

const iso = (v: string) => new Date(v).toISOString();

test("a channel's part of a post is stamped when it fails, kept while it stays failed, cleared when it goes again", { skip }, () => {
  const ch = newChannel();
  const post = one(`insert into public.posts (workspace_id, status) values ('${ws}', 'scheduled') returning id`);
  const t = one(`insert into public.post_targets (post_id, workspace_id, channel_id) values ('${post}', '${ws}', '${ch}') returning id`);
  assert.equal(one(`select failed_at is null from public.post_targets where id = '${t}'`), "t");
  sql(`update public.post_targets set status = 'failed', error = 'Network said no' where id = '${t}'`);
  const first = one(`select failed_at from public.post_targets where id = '${t}'`);
  assert.ok(first);
  sql("select pg_sleep(0.02)");
  sql(`update public.post_targets set status = 'failed', error = 'Again' where id = '${t}'`);
  assert.equal(one(`select failed_at from public.post_targets where id = '${t}'`), first);
  sql(`update public.post_targets set status = 'pending', error = null where id = '${t}'`);
  assert.equal(one(`select failed_at is null from public.post_targets where id = '${t}'`), "t");
  sql(`update public.post_targets set status = 'failed' where id = '${t}'`);
  assert.ok(Date.parse(one(`select failed_at from public.post_targets where id = '${t}'`)) > Date.parse(first));
  const inserted = one(`insert into public.post_targets (post_id, workspace_id, channel_id, status) values ('${post}', '${ws}', '${newChannel()}', 'failed') returning failed_at`);
  assert.ok(inserted);
  assert.equal(one(`insert into public.post_targets (post_id, workspace_id, channel_id, status, failed_at) values ('${post}', '${ws}', '${newChannel()}', 'published', now()) returning failed_at is null`), "t");
});

test("a channel is stamped when it starts needing a reconnect and cleared once it's connected again", { skip }, () => {
  const ch = newChannel();
  assert.equal(one(`select reconnect_at is null from public.channels where id = '${ch}'`), "t");
  sql(`update public.channels set status = 'reconnect' where id = '${ch}'`);
  const first = one(`select reconnect_at from public.channels where id = '${ch}'`);
  assert.ok(first);
  sql("select pg_sleep(0.02)");
  sql(`update public.channels set status = 'reconnect', name = 'Renamed' where id = '${ch}'`);
  assert.equal(one(`select reconnect_at from public.channels where id = '${ch}'`), first);
  sql(`update public.channels set status = 'active' where id = '${ch}'`);
  assert.equal(one(`select reconnect_at is null from public.channels where id = '${ch}'`), "t");
  assert.ok(newChannel("reconnect", "reconnect_at"));
});

const open = (ch: string) => one(`select count(*) from public.channel_lost where channel_id = '${ch}' and resolved_at is null`);
const all = (ch: string) => one(`select count(*) from public.channel_lost where channel_id = '${ch}'`);

test("a channel that needs a reconnect opens one loss, and fixing it closes the loss", { skip }, () => {
  const ch = newChannel();
  assert.equal(all(ch), "0");
  sql(`update public.channels set status = 'reconnect' where id = '${ch}'`);
  assert.equal(open(ch), "1");
  assert.equal(one(`select lost_at = (select reconnect_at from public.channels where id = '${ch}') from public.channel_lost where channel_id = '${ch}'`), "t");
  sql(`update public.channels set status = 'reconnect' where id = '${ch}'`);
  assert.equal(all(ch), "1");
  sql(`update public.channels set status = 'active' where id = '${ch}'`);
  assert.equal(one(`select resolved_at is not null from public.channel_lost where channel_id = '${ch}'`), "t");
  assert.equal(open(ch), "0");
  sql(`update public.channels set status = 'reconnect' where id = '${ch}'`);
  assert.equal(all(ch), "2");
  assert.equal(open(ch), "1");
});

test("the seen time never moves back, and each workspace has its own row", { skip }, () => {
  const user = one("insert into auth.users default values returning id");
  const ws2 = newWs();
  const mark = (w: string, at: string) => sql(`select public.mark_notifications_seen('${user}', '${w}', '${at}')`);
  mark(ws, "2030-03-02T00:00:00Z");
  mark(ws, "2030-03-01T00:00:00Z");
  assert.equal(one(`select count(*) from public.notification_seen where user_id = '${user}' and workspace_id = '${ws}'`), "1");
  assert.equal(iso(one(`select seen_at from public.notification_seen where user_id = '${user}' and workspace_id = '${ws}'`)), "2030-03-02T00:00:00.000Z");
  mark(ws2, "2030-03-01T00:00:00Z");
  assert.equal(one(`select count(*) from public.notification_seen where user_id = '${user}'`), "2");
  assert.equal(iso(one(`select seen_at from public.notification_seen where user_id = '${user}' and workspace_id = '${ws2}'`)), "2030-03-01T00:00:00.000Z");
});

test("only the server can call mark_notifications_seen", { skip }, () => {
  const can = (role: string) => one(`select has_function_privilege('${role}', 'public.mark_notifications_seen(uuid, uuid, timestamptz)', 'execute')`);
  assert.equal(can("service_role"), "t");
  for (const r of ["anon", "authenticated"]) assert.equal(can(r), "f");
});
