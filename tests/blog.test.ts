// The blog's posts. They prove: every post reads, its tools, pictures and links exist, every dollar amount comes from a
// checked price, no sentence is pasted between posts, our products lead each list, and the plan holds 200 different articles.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { KINDS, SCHEDULE, TOOLS, everyPost, fields, parsePost, partsOf, posts, toolNamed, toolOf } from "../src/lib/blog";
import { PLANS } from "../src/lib/plans";

const ROOT = join(import.meta.dirname, "..");
const all = everyPost();
const there = (path: string) => existsSync(join(ROOT, "public", path));
/** Each block of a kind in a post: what stands after its name, and its text. */
const blocks = (body: string, kind: string) => [...body.matchAll(new RegExp(`^\`\`\`${kind}(?: (\\S+))?\\n([\\s\\S]*?)^\`\`\`$`, "gm"))].map((m) => ({ id: m[1] ?? "", text: m[2]! }));
const dollars = (s: string) => (s.match(/\$\d[\d,]*(?:\.\d+)?/g) ?? []).map((d) => Number(d.replace(/[$,]/g, "")));

test("every post has its cover, a short description and real dates", () => {
  for (const p of all) {
    assert.ok(there(`blog/covers/${p.slug}.webp`) && there(`blog/covers/${p.slug}.jpg`), p.slug);
    assert.ok(!/^["']|["']$/.test(p.title), `${p.slug}: its title is in quotes`);
    assert.ok(p.description.length <= 160, `${p.slug}: ${p.description.length}`);
    assert.ok(p.kind in KINDS, p.slug);
    assert.match(p.published, /^\d{4}-\d\d-\d\d$/);
    assert.ok(p.updated >= p.published, p.slug);
  }
});

test("the title, the table and the sections name the same tools", () => {
  for (const p of all) {
    const table = blocks(p.body, "tools")[0]!.text.trim().split("\n").map((l) => l.split("|")[0]!.trim());
    // A comparison's two tools, and the plans a pricing post opens with, stand outside the numbered list.
    const numbered = p.tools.filter((t) => !p.heads.includes(t));
    assert.ok(numbered.length >= 10 && new Set(p.tools).size === p.tools.length, `${p.slug}: ${numbered.length} tools`);
    assert.deepEqual(table, numbered, p.slug);
    const priced = blocks(p.body, "pricing").map((b) => b.id);
    assert.deepEqual(p.kind === "pricing" ? priced.slice(1) : priced, p.tools, p.slug);
    if (p.kind === "list" || p.kind === "alternatives") assert.equal(Number(/^\d+/.exec(p.title)![0]), numbered.length, p.slug);
    if (p.kind === "versus") assert.ok(p.heads.length === 2 && p.heads.every((h) => p.tools.includes(h)), p.slug);
    const sections = [...p.body.matchAll(/^### (\d+)\. (.+)$/gm)];
    assert.deepEqual(sections.map((m) => toolNamed(m[2]!)?.id), numbered, p.slug);
    assert.deepEqual(sections.map((m) => Number(m[1])), numbered.map((_, i) => i + 1), p.slug);
    for (const b of blocks(p.body, "tool")) {
      const f = fields(b.text);
      assert.ok(f.best && f.like, `${p.slug}: ${b.id}`);
      assert.ok((!f.shot && toolOf(b.id).noShot) || there(f.shot ?? `blog/shots/${b.id}.webp`), `${p.slug}: ${b.id} has no picture`);
      assert.ok(b.id === "xcalibruh" || there(`blog/logos/${b.id}.png`), b.id);
      assert.ok(toolOf(b.id));
    }
  }
});

test("links and pictures in a post go somewhere", () => {
  const slugs = new Set(all.map((p) => p.slug));
  for (const p of all) {
    for (const [, path] of p.body.matchAll(/!\[[^\]]*\]\((\S+)/g)) assert.ok(there(path!), `${p.slug}: ${path}`);
    for (const [, slug] of p.body.matchAll(/\]\(\/blog\/([a-z0-9-]+)\)/g)) assert.ok(slugs.has(slug!), `${p.slug}: ${slug}`);
  }
});

test("every dollar amount is a price we checked", () => {
  // What X charges per call, from docs.x.com. The homepage shows the same rates.
  const ours = [0.015, 0.2, 0.005, 0.01, ...Object.values(PLANS).flatMap((p) => [p.price, p.yearly, p.yearly / 12])];
  for (const p of all) {
    // Only the prices of tools the post names count, so a price can't be borrowed from another tool by accident.
    const known = new Set([...ours, ...Object.values(TOOLS).filter((t) => p.body.includes(t.name)).flatMap((t) => dollars([t.price, ...t.plans].join(" ")))]);
    const sums = p.math.split(";").map((s) => s.trim()).filter(Boolean).map((s) => {
      const m = /^(\d+) x \$([\d.]+) = \$([\d.]+)$/.exec(s);
      assert.ok(m, `${p.slug}: can't read "${s}"`);
      assert.ok(Math.abs(Number(m[1]) * Number(m[2]) - Number(m[3])) < 0.005, `${p.slug}: ${s}`);
      assert.ok(known.has(Number(m[2])), `${p.slug}: ${s}`);
      return Number(m[3]);
    });
    for (const d of dollars(p.body)) assert.ok(known.has(d) || sums.includes(d), `${p.slug}: $${d} isn't in tools.json, plans.ts or "math"`);
  }
});

test("no long sentence is used in two posts, and none sounds like a brochure", () => {
  const seen = new Map<string, string>();
  for (const p of all) {
    const text = p.body.replace(/^```[\s\S]*?^```$/gm, "").replace(/^\|.*$/gm, "");
    assert.doesNotMatch(text, /—|\b(delve|leverage|seamless(ly)?|robust|game-changer|supercharge|unlock)\b/i, p.slug);
    for (const s of text.split(/(?<=[.?!])\s+|\n/).map((x) => x.replace(/^[-#\s]+/, "")).filter((x) => x.split(" ").length > 11)) {
      assert.ok(!seen.has(s), `${p.slug} and ${seen.get(s)}: ${s}`);
      seen.set(s, p.slug);
    }
  }
});

test("our products lead, and read like any other product", () => {
  for (const p of all) {
    // A list never names a tool for a job it can't do. Those are in "pair", and the post recommends them beside the list.
    const first = p.tools.filter((x) => !p.heads.includes(x)).slice(0, 3);
    for (const id of ["xcalibruh", "capybaroar"]) {
      if (p.pair.includes(id)) assert.ok(!p.tools.includes(id) && p.body.split(toolOf(id).name).length > 3, `${p.slug}: ${id}`);
      else assert.ok(p.heads.includes(id) || first.includes(id), `${p.slug}: ${id}`);
    }
    assert.doesNotMatch(p.body, /\bis ours\b|\bwe (built|build|made|make)\b|\bour (own )?(tool|plan|product|homepage)|grain of salt|made[- ]up|\b(unbiased|impartial|independent review|I tested|I've tested|we tested)\b/i, p.slug);
  }
});

test("posts go live at their own time, 2 to 4 a day", () => {
  assert.deepEqual(Object.keys(SCHEDULE).sort(), all.map((p) => p.slug).sort());
  const times = Object.values(SCHEDULE);
  assert.equal(new Set(times).size, times.length);
  const days = new Map<string, number>();
  for (const t of times) {
    assert.match(t, /^\d{4}-\d\d-\d\dT\d\d:\d\d:00Z$/);
    days.set(t.slice(0, 10), (days.get(t.slice(0, 10)) ?? 0) + 1);
  }
  for (const [d, n] of days) assert.ok(n >= 2 && n <= 4, `${d}: ${n}`);
  const first = times.sort()[0]!;
  assert.equal(posts(new Date(Date.parse(first) - 1000)).length, 0);
  assert.equal(posts(new Date(first)).length, 1);
  assert.equal(posts(new Date("2100-01-01")).length, all.length);
});

test("a post splits into its article and its questions", () => {
  for (const p of all) {
    const { faq, headings } = partsOf(p);
    assert.ok(faq.length >= 4 && faq.every((x) => x.q.endsWith("?") && x.a.length), p.slug);
    assert.equal(new Set(headings.map((h) => h.id)).size, headings.length, p.slug);
  }
  assert.throws(() => parsePost("x", "no front matter"), /front matter/);
  assert.throws(() => parsePost("x", "---\ntitle: X\n---\nHi"), /no description/);
});

test("the plan holds 200 different articles, and marks the written ones", () => {
  const rows = [...readFileSync(join(ROOT, "docs/blog-plan.md"), "utf8").matchAll(/^\| \d+ \| (.+?) \| `(.+?)` \| (.+?) \| (\w+) \|$/gm)];
  assert.equal(rows.length, 200);
  for (const i of [1, 2, 3]) assert.equal(new Set(rows.map((r) => r[i])).size, 200);
  assert.deepEqual(rows.filter((r) => r[4] === "Written").map((r) => r[2]).sort(), all.map((p) => p.slug).sort());
});
