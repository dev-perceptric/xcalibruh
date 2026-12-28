// Threads: parts after the first go out as replies to the part before. These cover the pure rules (thread.ts), the API
// input, and the reply X gets. The publisher's retry rules for threads are
// in publisher.test.ts. Run with: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { cleanThread, partProblem, splitThread, storedThread, threadOf } from "../src/lib/thread";
import { THREAD_MAX } from "../src/lib/networks";
import { ApiError, postFields } from "../src/lib/api/input";
import { PROVIDERS } from "../src/lib/providers";
import type { Publishable, Secret } from "../src/lib/providers/types";


test("parts are stored and read back, and malformed rows are skipped", () => {
  const parts = [{ text: "two", mediaIds: ["m1"] }];
  assert.deepEqual(threadOf(storedThread(parts)), parts);
  assert.deepEqual(threadOf([{ text: "ok" }, null, { media_ids: ["x"] }, "nope"]), [{ text: "ok", mediaIds: [] }]);
  assert.deepEqual(threadOf(null), []);
});

test("cleaning trims parts, drops empty ones and caps the count", () => {
  assert.deepEqual(cleanThread([{ text: "  a  ", mediaIds: [] }, { text: " ", mediaIds: [] }, { text: "", mediaIds: ["m", "m"] }]), [
    { text: "a", mediaIds: [] },
    { text: "", mediaIds: ["m"] },
  ]);
  assert.throws(() => cleanThread(Array.from({ length: THREAD_MAX + 1 }, () => ({ text: "x", mediaIds: [] }))), /up to 25 posts/);
});

test("a part over the network's limit is named by its place", () => {
  assert.equal(partProblem({ text: "x".repeat(281), mediaIds: [] }, 3, 280, "X"), "Post 3 of the thread is over X's 280 characters");
  assert.equal(partProblem({ text: "😀".repeat(280), mediaIds: [] }, 2, 280, "X"), null);
});

test("--- on its own line starts the next post", () => {
  assert.deepEqual(splitThread("one\n---\ntwo\n  ---  \nthree\n---\n"), { text: "one", thread: [{ text: "two", mediaIds: [] }, { text: "three", mediaIds: [] }] });
  assert.deepEqual(splitThread("a --- b"), { text: "a --- b", thread: [] });
});


test("the API takes a thread as objects or strings, and checks it", () => {
  const A = "11111111-1111-4111-8111-111111111111";
  const f = postFields({ channel_ids: [A], mode: "now", text: "one", thread: ["two", { text: "three", media_ids: [A] }] }, false);
  assert.deepEqual(f.thread, [{ text: "two", mediaIds: [] }, { text: "three", mediaIds: [A] }]);
  const bad = (body: unknown, re: RegExp) => assert.throws(() => postFields(body, false), (e: unknown) => e instanceof ApiError && re.test(e.message));
  bad({ channel_ids: [A], mode: "now", thread: "nope" }, /thread must be a list/);
  bad({ channel_ids: [A], mode: "now", thread: [{ txt: "x" }] }, /unknown field "txt"/);
  bad({ channel_ids: [A], mode: "now", thread: Array.from({ length: 25 }, () => "x") }, /up to 24 posts after the first/);
});

// The reply, read from the request X gets.
const secret = (extra: Record<string, unknown> = {}): Secret => ({ accessToken: "tok", refreshToken: null, expiresAt: null, extra });
const part: Publishable = { text: "part two", media: [], settings: {}, reply: { parent: "P1", root: "R1" } };

async function capture(run: () => Promise<unknown>, answer: (url: string, init: RequestInit) => Response) {
  const real = globalThis.fetch;
  const sent: { url: string; init: RequestInit }[] = [];
  globalThis.fetch = (async (u: string | URL | Request, init: RequestInit = {}) => {
    sent.push({ url: String(u), init });
    return answer(String(u), init);
  }) as typeof fetch;
  try {
    await run();
  } finally {
    globalThis.fetch = real;
  }
  return sent;
}

test("X: a part replies to the part before", async () => {
  const sent = await capture(() => PROVIDERS.x.publish(secret(), "me", part), () => Response.json({ data: { id: "2" } }));
  const body = JSON.parse(String(sent.find((s) => s.url.endsWith("/tweets"))!.init.body));
  assert.deepEqual(body.reply, { in_reply_to_tweet_id: "P1" });
  const first = await capture(() => PROVIDERS.x.publish(secret(), "me", { ...part, reply: undefined }), () => Response.json({ data: { id: "1" } }));
  assert.equal(JSON.parse(String(first[0].init.body)).reply, undefined);
});
