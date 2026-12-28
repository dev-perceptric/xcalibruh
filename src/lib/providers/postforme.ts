import { AuthError, NotFound, PostError, call, isVideo, qs, sleep, type Account, type MediaFile, type PostStats, type Provider, type Publishable, type Published, type Secret } from "./types";

// X through Post for Me (api.postforme.dev), which has its own X app and pays X: people sign in there and it sends the
// posts. On when POSTFORME_API_KEY is set. Use a Post for Me project made only for Xcalibruh, with its redirect URL set
// to APP_URL/integrations/social/x: the project decides where people land after signing in.
//
// An account connected this way keeps only its Post for Me id (extra.pfm), never an X token.
const API = "https://api.postforme.dev/v1";
const key = () => process.env.POSTFORME_API_KEY?.trim() ?? "";
export const postForMeOn = () => Boolean(key());

type PfmAccount = { id: string; platform: string; username?: string | null; user_id: string; profile_photo_url?: string | null; access_token?: string | null; access_token_expires_at?: string | null; status: string; external_id?: string | null; metadata?: { display_name?: string | null } | null };
type PfmPost = { id: string; status: "draft" | "scheduled" | "processing" | "processed"; created_at?: string };
type PfmResult = { id: string; social_account_id: string; success: boolean; error?: unknown; platform_data?: { id?: string | null; url?: string | null } | null };
type Metrics = Record<"public_metrics" | "organic_metrics" | "non_public_metrics", Record<string, unknown> | undefined>;
type FeedItem = { platform_post_id: string; platform_url?: string | null; caption?: string | null; posted_at?: string | null; metrics?: Partial<Metrics> | null };

/** The Post for Me account behind a channel, or null for one connected with our own X app. */
export const pfmId = (s: Pick<Secret, "extra">): string | null => (typeof s.extra?.pfm === "string" && s.extra.pfm ? s.extra.pfm : null);

/** One call. A refused key is our problem, not the account's, so it never asks the person to reconnect. */
async function pfm<T>(path: string, init: RequestInit = {}): Promise<T> {
  if (!key()) throw new Error("Posting to X isn't set up");
  try {
    return await call<T>(`${API}${path}`, { ...init, headers: { Authorization: `Bearer ${key()}`, ...(init.body ? { "Content-Type": "application/json" } : {}) } }, { what: "X (Post for Me)" });
  } catch (e) {
    if (e instanceof AuthError) throw new Error(e.message);
    throw e;
  }
}

const accountOf = (id: string) => pfm<PfmAccount>(`/social-accounts/${encodeURIComponent(id)}`);

/** The account while it's connected. Gone or disconnected means the person signs in again. */
async function liveAccount(id: string): Promise<PfmAccount> {
  const a = await accountOf(id).catch((e: unknown) => {
    if (e instanceof NotFound) throw new AuthError("X sign-in ended");
    throw e;
  });
  if (a.status !== "connected") throw new AuthError("X sign-in ended");
  return a;
}

/** Deleting isn't in Post for Me's API. It works with the short-lived X token it shows for the account, when it shows one. */
export async function xToken(s: Secret): Promise<string> {
  const a = await liveAccount(pfmId(s)!);
  const until = a.access_token_expires_at ? new Date(a.access_token_expires_at).getTime() : NaN;
  if (!a.access_token || !(until > Date.now() + 30_000)) throw new PostError("This post can't be deleted from here. Delete it on X");
  return a.access_token;
}

/** Copies a file to Post for Me and returns its address there. Our own links are private and run out. */
async function upload(m: MediaFile): Promise<string> {
  const { upload_url, media_url } = await pfm<{ upload_url: string; media_url: string }>("/media/create-upload-url", { method: "POST" });
  const put = await fetch(upload_url, { method: "PUT", headers: { "Content-Type": m.mime }, body: new Uint8Array(await m.bytes()), signal: AbortSignal.timeout(4 * 60000) });
  if (!put.ok) throw new Error(`X upload: ${put.status}`);
  return media_url;
}

const textOf = (e: unknown): string => (typeof e === "string" ? e : e && typeof e === "object" ? String((e as { message?: unknown }).message ?? JSON.stringify(e)) : "X didn't take the post").slice(0, 300);
const SIGNED_OUT = /invalid_grant|invalid credentials|unauthori[sz]ed|token (has been |was )?(expired|revoked|invalid)|expired token/i;
const LATER = /rate limit|too many requests|\b(429|500|502|503|504)\b|over capacity|service unavailable|temporarily|time[d ]?-?out/i;
const DUPLICATE = /duplicate/i;

/** How long one try waits for X's answer, under the 10 minutes a job is held. A later try picks the same post up again. */
let WAIT_MS = 3 * 60000;
let STEP_MS = 1500;
export const setPostForMeWait = (wait: number, step: number) => {
  WAIT_MS = wait;
  STEP_MS = step;
};

const resultOf = async (postId: string, account: string) => (await pfm<{ data?: PfmResult[] }>(`/social-post-results?${qs({ post_id: postId })}`)).data?.find((r) => r.social_account_id === account) ?? null;

/** Words only: X swaps links for its own, so they can't be compared. */
const words = (t: string) => t.replace(/https?:\/\/\S+/g, "").replace(/\s+/g, " ").trim();

/** X says it already has this text, and an earlier try of ours ended without a clear answer: that try went out. */
async function alreadyLive(account: string, text: string, since: number): Promise<Published | null> {
  const want = words(text);
  if (!want) return null;
  const { data } = await pfm<{ data?: FeedItem[] }>(`/social-account-feeds/${encodeURIComponent(account)}?${qs({ limit: "20" })}`);
  const hit = data?.find((x) => words(x.caption ?? "") === want && x.posted_at && new Date(x.posted_at).getTime() >= since - 60_000);
  return hit ? { id: hit.platform_post_id, url: hit.platform_url ?? postUrl(hit.platform_post_id) } : null;
}

const postUrl = (id: string) => `https://x.com/i/web/status/${id}`;

/**
 * Sends one post. `body` is what x.ts would send to X itself. `p.key` is the same for every try of one post, so a try
 * after a lost answer finds what's already sent (or on its way) and never posts it twice. One that failed goes again.
 */
export async function publishThrough(s: Secret, p: Publishable, body: Record<string, unknown>): Promise<Published> {
  const id = pfmId(s)!;
  await liveAccount(id);
  const ref = `xc-${p.key ?? crypto.randomUUID()}`;
  let post: PfmPost | null = null;
  let done: PfmResult | null = null;
  let firstTry = NaN;
  if (p.key) {
    const had = (await pfm<{ data?: PfmPost[] }>(`/social-posts?${qs({ external_id: ref, limit: "20" })}`)).data ?? [];
    had.sort((a, b) => String(b.created_at ?? "").localeCompare(String(a.created_at ?? "")));
    firstTry = new Date(had.at(-1)?.created_at ?? NaN).getTime();
    post = had[0] ?? null;
    if (post?.status === "processed") {
      done = await resultOf(post.id, id);
      if (done && !done.success) post = done = null;
    }
  }
  if (!post) {
    const media = [];
    // x.ts has already checked the sizes X takes, so pictures and GIFs go as they are.
    for (const m of p.media.slice(0, 4)) media.push({ url: await upload(m), skip_processing: !isVideo(m), ...(m.alt?.trim() ? { alt_text: m.alt.trim().slice(0, 1000) } : {}) });
    const { text, reply, ...rest } = body as { text: string; reply?: { in_reply_to_tweet_id: string } };
    post = await pfm<PfmPost>("/social-posts", {
      method: "POST",
      body: JSON.stringify({
        // A picture on its own: Post for Me wants some caption, and X drops the space.
        caption: text || " ",
        external_id: ref,
        social_accounts: [id],
        ...(media.length ? { media } : {}),
        platform_configurations: { x: { ...rest, ...(reply ? { reply_to_tweet_id: reply.in_reply_to_tweet_id } : {}) } },
      }),
    });
  }
  for (const end = Date.now() + WAIT_MS; !done && Date.now() < end; ) {
    done = await resultOf(post.id, id);
    if (!done) await sleep(STEP_MS);
  }
  if (!done) throw new Error("X is still working on this post");
  if (!done.success) {
    const why = textOf(done.error);
    if (DUPLICATE.test(why) && firstTry) {
      const live = await alreadyLive(id, String(body.text), firstTry);
      if (live) return live;
    }
    if (SIGNED_OUT.test(why)) throw new AuthError(`X: ${why}`);
    if (LATER.test(why)) throw new Error(`X: ${why}`);
    throw new PostError(`X: ${why}`);
  }
  const url = done.platform_data?.url ?? null;
  const tweet = done.platform_data?.id || /status(?:es)?\/(\d+)/.exec(url ?? "")?.[1];
  // The post is out, so this never throws: without its id only results, deletes and thread parts are lost.
  if (!tweet) return { id: done.id, url, note: "X didn't say which post this is, so its results can't be read" };
  return { id: tweet, url: url ?? postUrl(tweet) };
}

export async function statsThrough(s: Secret, tweet: string): Promise<PostStats> {
  const r = await pfm<{ data?: FeedItem[] }>(`/social-account-feeds/${encodeURIComponent(pfmId(s)!)}?${qs({ platform_post_id: tweet, expand: "metrics" })}`);
  const m = r.data?.find((x) => x.platform_post_id === tweet)?.metrics;
  if (!m) return {};
  const n = (v: unknown) => (typeof v === "number" ? v : null);
  const sum = (a: unknown, b: unknown) => (n(a) == null && n(b) == null ? null : (n(a) ?? 0) + (n(b) ?? 0));
  const pub = m.public_metrics ?? {};
  const own = m.non_public_metrics ?? m.organic_metrics ?? {};
  return { impressions: n(pub.impression_count) ?? n(own.impression_count), likes: n(pub.like_count), comments: n(pub.reply_count), shares: sum(pub.retweet_count, pub.quote_count), saves: n(pub.bookmark_count), clicks: sum(own.url_link_clicks, own.user_profile_clicks) };
}

export const forget = async (s: Secret) => {
  await pfm(`/social-accounts/${encodeURIComponent(pfmId(s)!)}`, { method: "DELETE" });
};

/**
 * Sign-in through Post for Me. It doesn't hand our state back, so the callback takes it from the cookie (`stateless`).
 * The account carries the workspace that asked (external_id), checked before it's saved: a made-up account id in the
 * return address can't bring in someone else's account.
 */
export const pfmOauth: NonNullable<Provider["oauth"]> = {
  configured: postForMeOn,
  stateless: postForMeOn,
  authUrl: async ({ owner }) => {
    if (!owner) throw new Error("X sign-in needs a workspace");
    const { url } = await pfm<{ url: string }>("/social-accounts/auth-url", { method: "POST", body: JSON.stringify({ platform: "x", external_id: owner, permissions: ["posts", "feeds"] }) });
    return { url, keep: { pfm: owner } };
  },
  codeFrom: (q) => (q.get("isSuccess") === "true" ? q.get("accountIds") : null),
  problem: (q) => {
    if (/external id already exists/i.test(q.get("error") ?? "")) return "This X account is already connected in another workspace. Disconnect it there first";
    return q.get("isSuccess") === "false" ? "X sign-in didn't finish" : null;
  },
  exchange: async ({ code, input }): Promise<Account[]> => {
    const ids = [...new Set(code.split(",").map((x) => x.trim()).filter((x) => /^[\w-]{1,80}$/.test(x)))].slice(0, 10);
    const found = await Promise.all(ids.map(accountOf));
    const ours = found.filter((a) => (a.platform === "x" || a.platform === "twitter") && a.status === "connected" && !!input.pfm && a.external_id === input.pfm);
    if (!ours.length) throw new PostError("X sign-in didn't finish");
    return ours.map((a) => ({ accountId: a.user_id, name: a.metadata?.display_name || a.username || "X account", username: a.username ?? null, avatar: a.profile_photo_url ?? null, accessToken: "postforme", refreshToken: null, expiresAt: null, extra: { pfm: a.id } }));
  },
};
