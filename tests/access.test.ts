// Limited keys and apps. They prove: a read key reaches only reads, a drafts key never schedules, posts, deletes or
// spends through any tool, a key reaches no more than its person and its own brands, ended keys stop, old keys keep
// working, and a new key's form is checked.
import { test } from "node:test";
import assert from "node:assert/strict";
import { ACCESS, OP_ACCESS, TOOL_OP, limitOps, mustAllow, savedAccess, toolAllowed, type Access } from "../src/lib/api/access";
import { ApiError } from "../src/lib/api/input";
import { keyEnded } from "../src/lib/api/accessLevels";
import { cleanNewKey, keyBrands, keyContext, type KeyRow, type MemberRow } from "../src/lib/api/keyRules";
import { TOOLS, handleMcp } from "../src/lib/api/mcp";
import type { Ops } from "../src/lib/api/types";

process.env.X_INBOX = "1";
const A = "11111111-1111-4111-8111-111111111111";
const B = "22222222-2222-4222-8222-222222222222";
const C = "33333333-3333-4333-8333-333333333333";
const AT = "2030-01-02T09:00:00Z";
const KEY = `xcb_${"a".repeat(43)}`;
const no = (re: RegExp) => (e: unknown) => e instanceof ApiError && e.status === 403 && re.test(e.message);

/** Actions that only write down what reached them. */
function spy(status = "draft") {
  const calls: { op: string; args: unknown[] }[] = [];
  const ops = Object.fromEntries(
    Object.keys(OP_ACCESS).map((op) => [
      op,
      async (...args: unknown[]) => {
        calls.push({ op, args });
        return op === "post" ? { id: args[0], status } : {};
      },
    ]),
  ) as unknown as Ops;
  return { ops, calls };
}

test("each access reaches exactly its actions, and a refused one runs nothing", async () => {
  for (const { value: access } of ACCESS) {
    for (const op of Object.keys(OP_ACCESS) as (keyof Ops)[]) {
      const { ops, calls } = spy();
      const run = () => (limitOps(ops, { access })[op] as (...a: unknown[]) => Promise<unknown>)(A, {});
      const ok = access === "full" || OP_ACCESS[op] === "read" || (access === "draft" && OP_ACCESS[op] === "draft");
      if (ok) {
        await run();
        assert.ok(calls.some((c) => c.op === op), `${access} runs ${op}`);
      } else {
        await assert.rejects(run, no(/^This key can only/), `${access} can't ${op}`);
        assert.equal(calls.length, 0);
      }
    }
  }
  const { ops } = spy();
  assert.equal(limitOps(ops, {}), ops, "the agent and full keys use the actions as they are");
  await assert.rejects(limitOps(ops, { access: "read", via: "oauth" }).remove(A), no(/^This app can only read/));
});

test("only looking counts as read, and nothing that sends, deletes or spends counts as drafts", () => {
  const of = (a: Access) => Object.entries(OP_ACCESS).filter(([, v]) => v === a).map(([k]) => k).sort();
  assert.deepEqual(of("draft"), ["create", "update", "uploadFromLink"]);
  assert.deepEqual(of("read"), ["analytics", "brands", "campaigns", "channelGroups", "channels", "credits", "generation", "inbox", "inboxThread", "media", "nextSlot", "notifications", "post", "posts"]);
});

test("a drafts key only saves drafts, whatever mode is asked", async () => {
  for (const mode of ["schedule", "now", "queue"] as const) {
    const { ops, calls } = spy();
    const o = limitOps(ops, { access: "draft" });
    await assert.rejects(o.create({ channelIds: [A], text: "x", mode }), no(/only write drafts/));
    await assert.rejects(o.update(A, { mode }), no(/only write drafts/));
    assert.equal(calls.length, 0);
  }
  const { ops, calls } = spy();
  await limitOps(ops, { access: "draft" }).update(A, { text: "y" });
  assert.deepEqual(calls.at(-1), { op: "update", args: [A, { text: "y", mode: "draft" }] });
});

test("a drafts key can't touch a post that isn't a draft", async () => {
  for (const status of ["review", "scheduled", "publishing", "published", "partial", "failed", "deleted"]) {
    const { ops, calls } = spy(status);
    await assert.rejects(limitOps(ops, { access: "draft" }).update(A, { text: "y" }), no(/only change drafts/));
    assert.ok(!calls.some((c) => c.op === "update"), status);
  }
});

type Res = { result: { tools: { name: string }[]; isError: boolean; content: { text: string }[]; instructions: string } };
const rpc = (ops: Ops, access: Access, method: string, params: unknown = {}) => handleMcp({ jsonrpc: "2.0", id: 1, method, params }, ops, "UTC", { access }) as Promise<Res>;

test("MCP: every tool names its action, and a key is shown only the tools it can use", async () => {
  assert.deepEqual(Object.keys(TOOL_OP).sort(), TOOLS.map((t) => t.name).sort());
  const { ops } = spy();
  for (const { value } of ACCESS) {
    const names = (await rpc(ops, value, "tools/list")).result.tools.map((t) => t.name);
    assert.deepEqual(names, TOOLS.filter((t) => toolAllowed(value, t.name)).map((t) => t.name));
  }
  // The tools' own hints agree: everything a read key sees is marked read only.
  for (const t of TOOLS) if (toolAllowed("read", t.name)) assert.equal(t.annotations.readOnlyHint, true, t.name);
  assert.equal(toolAllowed("draft", "made_up"), false);
  assert.equal(toolAllowed("draft", "toString"), false);
  assert.match((await rpc(ops, "draft", "initialize")).result.instructions, /only write drafts/);
  assert.match((await rpc(ops, "read", "initialize")).result.instructions, /only read/);
});

test("MCP: calling a hidden tool says why, and runs nothing", async () => {
  for (const access of ["read", "draft"] as const)
    for (const t of TOOLS.filter((x) => !toolAllowed(access, x.name))) {
      const { ops, calls } = spy();
      const r = await rpc(limitOps(ops, { access }), access, "tools/call", { name: t.name, arguments: { id: A, posts: [{ channel_ids: [A], publish_at: AT }] } });
      assert.equal(r.result.isError, true, t.name);
      assert.match(r.result.content[0].text, /This key can only/);
      assert.equal(calls.length, 0);
    }
});

test("MCP: in a batch from a drafts key, drafts are saved and the rest are refused one by one", async () => {
  const { ops, calls } = spy();
  const posts = [{ channel_ids: [A], text: "1", publish_at: AT }, { channel_ids: [A], text: "2", mode: "now" }, { channel_ids: [A], text: "3", publish_at: AT }];
  const r = await rpc(limitOps(ops, { access: "draft" }), "draft", "tools/call", { name: "bulk_create_posts", arguments: { posts } });
  assert.deepEqual((JSON.parse(r.result.content[0].text) as { results: { ok: boolean }[] }).results.map((x) => x.ok), [true, false, true]);
  assert.equal(calls.length, 2);
});

test("a saved access nobody knows gets the least, never the most", () => {
  assert.equal(savedAccess("full"), "full");
  for (const v of [null, undefined, "", "admin", 1]) assert.equal(savedAccess(v), "read");
  assert.throws(() => mustAllow({ access: "read" }, "create"), no(/only read/));
  mustAllow({}, "remove");
});

const ctxOf = (k: Partial<KeyRow> = {}, m: Partial<MemberRow> = {}) =>
  keyContext(
    {
      key: async () => ({ id: "k1", workspace_id: "w", user_id: "u", access: "full", brand_ids: null, expires_at: null, ...k }),
      member: async () => ({ role: "owner", brand_ids: null, workspace: { name: "W", timezone: "UTC" }, ...m }),
    },
    KEY,
    "hash",
  );

test("a key made before limits works as it did", async () => {
  const c = await ctxOf();
  assert.equal(c.access, "full");
  assert.equal(c.brandIds, null);
  assert.equal(c.brandKey, false);
});

test("a key reaches its brands and its person's, never more", async () => {
  assert.deepEqual((await ctxOf({ brand_ids: [A] })).brandIds, [A], "an owner's key keeps to its brands");
  assert.deepEqual((await ctxOf({ brand_ids: [A, B] }, { role: "editor", brand_ids: [B, C] })).brandIds, [B]);
  assert.deepEqual((await ctxOf({ brand_ids: [A] }, { role: "editor", brand_ids: [B] })).brandIds, [], "nothing in common is nothing, not everything");
  assert.deepEqual((await ctxOf({}, { role: "editor", brand_ids: [B] })).brandIds, [B]);
  assert.equal(keyBrands(null, null), null);
});

test("an ended key stops, and a date that can't be read counts as ended", async () => {
  const now = Date.parse("2030-01-01T00:00:00Z");
  assert.equal(keyEnded(null, now), false);
  assert.equal(keyEnded("2030-01-01T00:00:01Z", now), false);
  assert.equal(keyEnded("2030-01-01T00:00:00Z", now), true);
  assert.equal(keyEnded("nonsense", now), true);
  await assert.rejects(ctxOf({ expires_at: "2020-01-01T00:00:00Z" }), (e: unknown) => e instanceof ApiError && e.status === 401 && /has ended/.test(e.message));
  assert.equal((await ctxOf({ expires_at: "2999-01-01T00:00:00Z" })).keyId, "k1");
});

test("a new key's form is checked, and every brand has to be said", () => {
  const ok = { name: " Claude ", access: "draft", brandIds: null, days: null };
  assert.deepEqual(cleanNewKey(ok), { name: "Claude", access: "draft", brandIds: null, days: null });
  assert.deepEqual(cleanNewKey({ ...ok, brandIds: [A, A], days: 90 }), { name: "Claude", access: "draft", brandIds: [A], days: 90 });
  for (const bad of [null, { ...ok, name: " " }, { ...ok, access: "admin" }, { ...ok, access: undefined }, { ...ok, brandIds: [] }, { ...ok, brandIds: undefined }, { ...ok, brandIds: ["x"] }, { ...ok, days: 5 }, { ...ok, days: undefined }])
    assert.throws(() => cleanNewKey(bad), Error, JSON.stringify(bad));
});
