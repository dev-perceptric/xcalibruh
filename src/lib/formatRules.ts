// AI formats, the pure half: reading what Claude writes for a thread or a poll.
// No Supabase and no network, so tests run it as it is. The calls are in composer.ts.

/** The first JSON object in Claude's answer (it may wrap it in a code fence). Throws when there is none. */
export function jsonOf(text: string): Record<string, unknown> {
  const s = text.indexOf("{");
  const e = text.lastIndexOf("}");
  if (s < 0 || e <= s) throw new Error("Claude didn't send a usable answer. Try again.");
  try {
    return JSON.parse(text.slice(s, e + 1)) as Record<string, unknown>;
  } catch {
    throw new Error("Claude didn't send a usable answer. Try again.");
  }
}

const strings = (v: unknown) => (Array.isArray(v) ? v.filter((x): x is string => typeof x === "string").map((x) => x.trim()).filter(Boolean) : []);
const cut = (s: string, n: number) => ([...s].length > n ? [...s].slice(0, n - 1).join("").trimEnd() + "…" : s);

/** A thread of 2 to 10 posts, each within X's limit. */
export function parseThread(o: Record<string, unknown>, limit: number): string[] {
  const posts = strings(o.posts).map((p) => cut(p, limit)).slice(0, 10);
  if (posts.length < 2) throw new Error("Claude wrote fewer than 2 posts. Add more to the text and try again.");
  return posts;
}

/** A poll: a question within the limit and 2 to 4 options of up to 25 characters. */
export function parsePoll(o: Record<string, unknown>, limit: number): { question: string; options: string[] } {
  const question = typeof o.question === "string" ? cut(o.question.trim(), limit) : "";
  const options = strings(o.options).map((x) => cut(x, 25)).slice(0, 4);
  if (!question || options.length < 2) throw new Error("Claude didn't write a usable poll. Try again.");
  return { question, options };
}
