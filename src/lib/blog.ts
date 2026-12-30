// The blog's posts: Markdown files in content/blog, read when the site is built (docs/blog.md has the format). Prices of
// other tools live once, in content/blog/tools.json, and ours come from plans.ts, so a price is changed in one place.
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { lexer, type Token, type Tokens } from "marked";
import { PLANS } from "./plans";

const DIR = join(process.cwd(), "content/blog");
/** Where the blog lives, for links that need the whole address (canonical, share pictures). */
export const SITE = "https://xcalibruh.com";

export type Tool = { id: string; name: string; domain: string; home: string; price: string; x: string; plans: string[]; checked?: string; sources?: string[] };
export type Post = { slug: string; title: string; description: string; keyword: string; kind: "list" | "alternatives"; published: string; updated: string; cover: string; math: string; body: string; minutes: number; tools: string[] };
export type Heading = { id: string; text: string; sub: boolean };

const sold = Object.values(PLANS).filter((p) => p.sold);
const OURS: Tool = {
  id: "xcalibruh",
  name: "Xcalibruh",
  domain: "xcalibruh.com",
  home: "/",
  price: `From $${PLANS.creator.price} a month`,
  x: "Included",
  plans: sold.map((p) => `${p.name}: $${p.price} a month, or $${p.yearly} a year, ${p.channels} X accounts`),
};

export const TOOLS: Record<string, Tool> = {
  xcalibruh: OURS,
  ...Object.fromEntries(Object.entries(JSON.parse(readFileSync(join(DIR, "tools.json"), "utf8")) as Record<string, Omit<Tool, "id">>).map(([id, t]) => [id, { id, ...t }])),
};
export const toolNamed = (name: string) => Object.values(TOOLS).find((t) => t.name === name) ?? null;
export function toolOf(id: string): Tool {
  const t = TOOLS[id];
  if (!t) throw new Error(`No tool "${id}" in content/blog/tools.json`);
  return t;
}

const NEEDED = ["title", "description", "keyword", "kind", "published", "updated", "cover"] as const;

/** One post from its file: "key: value" lines between two "---" lines, then Markdown. */
export function parsePost(slug: string, text: string): Post {
  const [, front, body] = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(text.replace(/\r\n/g, "\n")) ?? [];
  if (front == null || body == null) throw new Error(`${slug}: no front matter`);
  const f = Object.fromEntries(front.split("\n").map((l) => [l.slice(0, l.indexOf(":")).trim(), l.slice(l.indexOf(":") + 1).trim()]));
  for (const k of NEEDED) if (!f[k]) throw new Error(`${slug}: no ${k}`);
  const tools = [...body.matchAll(/^```tool (\S+)$/gm)].map((m) => m[1]!);
  return { slug, title: f.title!, description: f.description!, keyword: f.keyword!, kind: f.kind as Post["kind"], published: f.published!, updated: f.updated!, cover: f.cover!, math: f.math ?? "", body, minutes: Math.max(1, Math.round(body.split(/\s+/).length / 220)), tools };
}

let all: Post[] | null = null;
/** Every post, newest first. */
export function posts(): Post[] {
  if (all && process.env.NODE_ENV === "production") return all;
  return (all = readdirSync(DIR)
    .filter((n) => n.endsWith(".md"))
    .map((n) => parsePost(n.slice(0, -3), readFileSync(join(DIR, n), "utf8")))
    .sort((a, b) => b.published.localeCompare(a.published) || a.slug.localeCompare(b.slug)));
}

export const slugOf = (text: string) => text.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
/** The words of a piece of Markdown, without its marks. */
export const plain = (tokens: Token[] = []): string => tokens.map((t) => ("tokens" in t && t.tokens ? plain(t.tokens) : "text" in t ? t.text : "")).join("");

export const FAQ = "Frequently asked questions";
export type Parts = { body: Token[]; faq: { q: string; a: Tokens.Paragraph[] }[]; headings: Heading[] };

/** A post cut in two: the article, and the questions at its end. */
export function partsOf(post: Post): Parts {
  const tokens = lexer(post.body).filter((t) => t.type !== "space");
  const at = tokens.findIndex((t) => t.type === "heading" && t.text === FAQ);
  const body = at < 0 ? tokens : tokens.slice(0, at);
  const faq: Parts["faq"] = [];
  for (const t of at < 0 ? [] : tokens.slice(at + 1)) {
    if (t.type === "heading") faq.push({ q: t.text, a: [] });
    else if (t.type === "paragraph") faq.at(-1)?.a.push(t as Tokens.Paragraph);
    else throw new Error(`${post.slug}: only questions and paragraphs go under "${FAQ}"`);
  }
  const headings = body.filter((t): t is Tokens.Heading => t.type === "heading" && t.depth < 4).map((t) => ({ id: slugOf(plain(t.tokens)), text: plain(t.tokens), sub: t.depth === 3 }));
  if (faq.length) headings.push({ id: slugOf(FAQ), text: FAQ, sub: false });
  return { body, faq, headings };
}

/** "Key: value" lines of a block. */
export const fields = (text: string) => Object.fromEntries(text.split("\n").filter(Boolean).map((l) => [l.slice(0, l.indexOf(":")).trim(), l.slice(l.indexOf(":") + 1).trim()]));

export const day = (iso: string) => new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-US", { dateStyle: "long", timeZone: "UTC" });
