// X through Post for Me: sign-in, posts and threads that never go out twice, results and what it can't do.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { setPostForMeWait } from "../src/lib/providers/postforme";
import { x } from "../src/lib/providers/x";
import { AuthError, PostError, type MediaFile, type Publishable, type Secret } from "../src/lib/providers/types";

const WS = "11111111-1111-4111-8111-111111111111";
const s: Secret = { accessToken: "postforme", refreshToken: null, expiresAt: null, extra: { pfm: "spc_1" } };
const pic: MediaFile = { url: "https://private.example.com/p", mime: "image/png", size: 3, name: "p", alt: "A cup", bytes: async () => Buffer.from("abc") };
const post = (o: Partial<Publishable> = {}): Publishable => ({ text: "Hello X", media: [], settings: {}, key: "t1", ...o });

type Body = { caption: string; external_id: string; media?: { url: string; alt_text?: string; skip_processing: boolean }[]; platform_configurations: { x: Record<string, unknown> } };
type Post = { id: string; external_id: string; status: string; created_at: string; body: Body; error?: unknown };

/** A Post for Me that keeps what it's sent. `lose` drops the answer after taking the post; `fail` refuses it. */
function fake(o: { account?: object; lose?: number; fail?: (n: number) => unknown; feed?: object[]; slow?: number; status?: number } = {}) {
  const posts: Post[] = [];
  const calls: string[] = [];
  let polls = 0;
  let lose = o.lose ?? 0;
  const real = globalThis.fetch;
  globalThis.fetch = (async (u: string | URL | Request, init: RequestInit = {}) => {
    const url = new URL(String(u));
    const method = init.method ?? "GET";
    calls.push(`${method} ${url.host}${url.pathname}`);
    if (url.host === "up.example.com") return new Response("");
    if (url.host === "api.x.com") return Response.json({ data: { deleted: true } });
    assert.equal(new Headers(init.headers).get("authorization"), "Bearer test-key");
    if (o.status) return Response.json({ message: "bad key" }, { status: o.status });
    const path = url.pathname.replace("/v1", "");
    const body = typeof init.body === "string" ? JSON.parse(init.body) : null;
    if (path === "/social-accounts/auth-url") return Response.json({ url: "https://x.com/i/oauth2/authorize?a=1", asked: body });
    if (path.startsWith("/social-accounts/")) return Response.json({ id: "spc_1", platform: "x", username: "northwind", user_id: "42", profile_photo_url: "https://i/x", access_token: "", status: "connected", external_id: WS, metadata: { display_name: "Northwind" }, ...o.account });
    if (path === "/media/create-upload-url") return Response.json({ upload_url: "https://up.example.com/put", media_url: "https://media.example.com/p.png" });
    if (path === "/social-posts" && method === "POST") {
      const p: Post = { id: `sp_${posts.length + 1}`, external_id: body.external_id, status: "processed", created_at: new Date(Date.now() + posts.length).toISOString(), body, error: o.fail?.(posts.length + 1) };
      posts.push(p);
      if (lose-- > 0) throw new TypeError("fetch failed");
      return Response.json(p);
    }
    if (path === "/social-posts") return Response.json({ data: posts.filter((p) => p.external_id === url.searchParams.get("external_id")) });
    if (path === "/social-post-results") {
      const p = posts.find((y) => y.id === url.searchParams.get("post_id"));
      if (!p || ++polls <= (o.slow ?? 0)) return Response.json({ data: [] });
      const n = p.id.slice(3);
      return Response.json({ data: [p.error ? { id: "r", social_account_id: "spc_1", success: false, error: p.error } : { id: "r", social_account_id: "spc_1", success: true, platform_data: { id: `90${n}`, url: `https://x.com/northwind/status/90${n}` } }] });
    }
    if (path.startsWith("/social-account-feeds/")) return Response.json({ data: o.feed ?? [] });
    throw new Error(`unexpected ${method} ${url}`);
  }) as typeof fetch;
  return { posts, calls, end: () => (globalThis.fetch = real) };
}
async function using<T>(o: Parameters<typeof fake>[0], run: (f: ReturnType<typeof fake>) => Promise<T>) {
  const f = fake(o);
  try {
    return await run(f);
  } finally {
    f.end();
  }
}
before(() => {
  process.env.POSTFORME_API_KEY = "test-key";
  setPostForMeWait(1000, 2);
});
after(() => {
  delete process.env.POSTFORME_API_KEY;
});
const sign = { state: "s", redirect: "r", verifier: "v" };

test("sign-in goes through Post for Me, and only for the workspace that asked", () =>
  using({}, async () => {
    assert.deepEqual(await x.oauth!.authUrl({ ...sign, input: {}, owner: WS }), { url: "https://x.com/i/oauth2/authorize?a=1", keep: { pfm: WS } });
    assert.deepEqual(await x.oauth!.exchange({ ...sign, code: "spc_1", input: { pfm: WS } }), [{ accountId: "42", name: "Northwind", username: "northwind", avatar: "https://i/x", accessToken: "postforme", refreshToken: null, expiresAt: null, extra: { pfm: "spc_1" } }]);
    await assert.rejects(x.oauth!.exchange({ ...sign, code: "spc_1", input: { pfm: "someone-else" } }), PostError);
    assert.match(x.oauth!.problem!(new URLSearchParams("isSuccess=false&error=External+Id+already+exists+for+account+a")) ?? "", /another workspace/);
  }));

test("without the key, our own X app is used", () => {
  delete process.env.POSTFORME_API_KEY;
  assert.equal(x.oauth!.stateless, undefined);
  process.env.POSTFORME_API_KEY = "test-key";
});

test("a post keeps its picture, alt text and settings", () =>
  using({ slow: 2 }, async (f) => {
    const r = await x.publish(s, "42", post({ media: [pic], settings: { reply_settings: "following", made_with_ai: "yes", quote: "https://x.com/a/status/77" } }));
    assert.deepEqual(r, { id: "901", url: "https://x.com/northwind/status/901" });
    const b = f.posts[0].body;
    assert.equal(b.caption, "Hello X https://x.com/i/status/77");
    assert.deepEqual(b.media, [{ url: "https://media.example.com/p.png", skip_processing: true, alt_text: "A cup" }]);
    assert.deepEqual(b.platform_configurations.x, { reply_settings: "following", made_with_ai: true });
    await x.publish(s, "42", post({ text: "", media: [pic], key: "t2" }));
    assert.equal(f.posts[1].body.caption, " ");
  }));

test("polls and thread parts arrive as X's own", () =>
  using({}, async (f) => {
    await x.publish(s, "42", post({ settings: { poll: "Yes\nNo", poll_length: "60" } }));
    assert.deepEqual(f.posts[0].body.platform_configurations.x, { poll: { options: ["Yes", "No"], duration_minutes: 60 } });
    await x.publish(s, "42", post({ key: "t1-2", reply: { parent: "901", root: "901" } }));
    assert.deepEqual(f.posts[1].body.platform_configurations.x, { reply_to_tweet_id: "901" });
  }));

test("a lost answer never posts twice: the next try finds the post", () =>
  using({ lose: 1 }, async (f) => {
    await assert.rejects(x.publish(s, "42", post()), (e) => !(e instanceof PostError) && !(e instanceof AuthError));
    assert.equal((await x.publish(s, "42", post())).id, "901");
    assert.equal(f.posts.length, 1);
  }));

test("a refused post stops, a busy X is tried again, and a failed post can go again", async () => {
  await using({ fail: () => ({ message: "Text is too long" }) }, async () => assert.rejects(x.publish(s, "42", post()), PostError));
  await using({ fail: (n) => (n === 1 ? "Too Many Requests" : null) }, async (f) => {
    await assert.rejects(x.publish(s, "42", post()), (e) => !(e instanceof PostError) && !(e instanceof AuthError));
    assert.equal((await x.publish(s, "42", post())).id, "902");
    assert.equal(f.posts.length, 2);
  });
  await using({ fail: () => "invalid_grant" }, async () => assert.rejects(x.publish(s, "42", post()), AuthError));
});

test("a duplicate after an unclear try is the post that went out; on a first try it's refused", async () => {
  const feed = [{ platform_post_id: "555", caption: "Hello X", posted_at: new Date().toISOString() }];
  await using({ feed, fail: (n) => (n === 1 ? "Gateway timeout" : "duplicate content") }, async () => {
    await assert.rejects(x.publish(s, "42", post()), Error);
    assert.equal((await x.publish(s, "42", post())).id, "555");
  });
  await using({ feed, fail: () => "duplicate content" }, async () => assert.rejects(x.publish(s, "42", post()), PostError));
});

test("a lost sign-in asks to reconnect; a refused key of ours doesn't", async () => {
  await using({ account: { status: "disconnected" } }, async () => assert.rejects(x.publish(s, "42", post()), AuthError));
  await using({ status: 401 }, async () => assert.rejects(x.publish(s, "42", post()), (e) => !(e instanceof AuthError)));
});

test("results, disconnecting and deleting", async () => {
  await using({ feed: [{ platform_post_id: "901", metrics: { public_metrics: { impression_count: 900, like_count: 9, reply_count: 2, retweet_count: 3, quote_count: 1, bookmark_count: 4 } } }] }, async () =>
    assert.deepEqual(await x.postStats!(s, "42", "901"), { impressions: 900, likes: 9, comments: 2, shares: 4, saves: 4, clicks: null }));
  const r = { id: "901", url: null, at: null, media: 0, text: "" };
  await using({}, async (f) => {
    await x.revoke!(s);
    assert.deepEqual(f.calls, ["DELETE api.postforme.dev/v1/social-accounts/spc_1"]);
    await assert.rejects(x.unpublish!(s, "42", r), /Delete it on X/);
  });
  await using({ account: { access_token: "tok", access_token_expires_at: new Date(Date.now() + 600000).toISOString() } }, async (f) => {
    await x.unpublish!(s, "42", r);
    assert.equal(f.calls.at(-1), "DELETE api.x.com/2/tweets/901");
  });
});
