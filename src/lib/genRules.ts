// AI pictures and videos made through fal.ai (one key, many models). People pick what to make and the app picks the
// model from what they asked for (autoPick), or they pick one themselves.
// Pure: the models, the input each one takes, how a model is picked, what each costs us (cents) and costs people (credits,
// MARKUP times the cost, creditRules.ts), how to read fal's answers and the limits. No fetch and no Supabase, so tests
// run it as it is.
// Inputs follow each model's schema on fal (fal.ai/models/<endpoint>/api); prices are from the same pages and fal's
// pricing API, 2026-11-05.

import { MAX_ACTION, priceOf } from "./creditRules";

export type GenKind = "image" | "video";
export const KINDS: GenKind[] = ["image", "video"];
export const KIND_NAME: Record<GenKind, string> = { image: "Picture", video: "Video" };
export type Aspect = "1:1" | "9:16" | "16:9";
export const ASPECTS: Aspect[] = ["1:1", "9:16", "16:9"];
export const SECONDS = [5, 10] as const;
export type Seconds = (typeof SECONDS)[number];
export const MAX_PROMPT = 2000;

type Built = { endpoint: string; input: Record<string, unknown> };
type Ask = { prompt: string; aspect: Aspect; seconds: Seconds; imageUrl: string | null };
type Cost = { prompt: string; seconds: Seconds };

export type GenModel = {
  id: string;
  kind: GenKind;
  name: string;
  /** "needs": only with a start picture (edits); "takes": with or without one; absent: never. */
  picture?: "needs" | "takes";
  build: (a: Ask) => Built;
  /** What it costs us, in cents (fal's price). */
  cost: (c: Cost) => number;
  /** What it costs people, in credits: at least MARKUP times the cost (tests/credits.test.ts checks every model). */
  credits: (c: Cost) => number;
};

const SIZE: Record<Aspect, string> = { "1:1": "square_hd", "9:16": "portrait_16_9", "16:9": "landscape_16_9" };
const veoLength = (s: Seconds) => (s === 5 ? 6 : 8);

/** The first model of each kind is its fallback. */
const LISTED: (Omit<GenModel, "credits"> & { credits?: GenModel["credits"] })[] = [
  // Pictures
  { id: "flux-2-pro", kind: "image", name: "FLUX.2 Pro", cost: () => 3, // $0.03 per megapixel
    build: (a) => ({ endpoint: "fal-ai/flux-2-pro", input: { prompt: a.prompt, image_size: SIZE[a.aspect], output_format: "jpeg", enable_safety_checker: true } }) },
  { id: "ideogram-v3", kind: "image", name: "Ideogram V3", cost: () => 3, // $0.03 with TURBO
    build: (a) => ({ endpoint: "fal-ai/ideogram/v3", input: { prompt: a.prompt, image_size: SIZE[a.aspect], rendering_speed: "TURBO", num_images: 1 } }) },
  { id: "nano-banana-2", kind: "image", name: "Nano Banana 2", cost: () => 8, // $0.08 at 1K
    build: (a) => ({ endpoint: "fal-ai/nano-banana-2", input: { prompt: a.prompt, aspect_ratio: a.aspect, resolution: "1K", num_images: 1, output_format: "jpeg" } }) },
  { id: "nano-banana-pro", kind: "image", name: "Nano Banana Pro", cost: () => 15, // $0.15 at 1K
    build: (a) => ({ endpoint: "fal-ai/nano-banana-pro", input: { prompt: a.prompt, aspect_ratio: a.aspect, resolution: "1K", num_images: 1, output_format: "jpeg" } }) },
  { id: "nano-banana-2-edit", kind: "image", name: "Nano Banana 2 Edit", picture: "needs", cost: () => 8, // $0.08 at 1K
    build: (a) => ({ endpoint: "fal-ai/nano-banana-2/edit", input: { prompt: a.prompt, image_urls: [a.imageUrl], aspect_ratio: a.aspect, resolution: "1K", num_images: 1, output_format: "jpeg" } }) },
  // Videos
  { id: "kling-3-pro", kind: "video", name: "Kling 3 Pro", picture: "takes", cost: (c) => 16.8 * c.seconds, // $0.168 a second with sound
    build: (a) =>
      a.imageUrl
        ? { endpoint: "fal-ai/kling-video/v3/pro/image-to-video", input: { prompt: a.prompt, start_image_url: a.imageUrl, duration: String(a.seconds), generate_audio: true } }
        : { endpoint: "fal-ai/kling-video/v3/pro/text-to-video", input: { prompt: a.prompt, aspect_ratio: a.aspect, duration: String(a.seconds), generate_audio: true } } },
  { id: "seedance-2-fast", kind: "video", name: "Seedance 2.0 Fast", picture: "takes", cost: (c) => ((1280 * 720 * c.seconds * 24) / 1024) * 0.00112, // $0.0112 per 1,000 tokens at 720p
    build: (a) =>
      a.imageUrl
        ? { endpoint: "bytedance/seedance-2.0/fast/image-to-video", input: { prompt: a.prompt, image_url: a.imageUrl, duration: String(a.seconds), resolution: "720p", generate_audio: true } }
        : { endpoint: "bytedance/seedance-2.0/fast/text-to-video", input: { prompt: a.prompt, aspect_ratio: a.aspect, duration: String(a.seconds), resolution: "720p", generate_audio: true } } },
  { id: "veo-3.1", kind: "video", name: "Veo 3.1", picture: "takes", cost: (c) => 40 * veoLength(c.seconds), // $0.40 a second with sound; 6 or 8 seconds
    build: (a) =>
      a.imageUrl
        ? { endpoint: "fal-ai/veo3.1/image-to-video", input: { prompt: a.prompt, image_url: a.imageUrl, duration: `${veoLength(a.seconds)}s`, resolution: "720p", generate_audio: true } }
        : { endpoint: "fal-ai/veo3.1", input: { prompt: a.prompt, aspect_ratio: a.aspect === "9:16" ? "9:16" : "16:9", duration: `${veoLength(a.seconds)}s`, resolution: "720p", generate_audio: true } } },
];
/** Every model, priced at MARKUP times its cost (rounded up, at least 1 credit), so prices follow creditRules.ts. */
export const MODELS: GenModel[] = LISTED.map((m) => ({ ...m, credits: (c: Cost) => Math.max(1, priceOf(m.cost(c))) }));

export const modelOf = (id: string) => MODELS.find((m) => m.id === id) ?? null;
export const defaultModel = (kind: GenKind) => MODELS.find((m) => m.kind === kind)!;
export const modelsFor = (kind: GenKind) => MODELS.filter((m) => m.kind === kind);
const model = (id: string) => modelOf(id)!;

// How a model is picked: the first rule that matches wins.
const has = (p: string, words: string[]) => words.some((w) => new RegExp(`\\b${w}\\b`, "i").test(p));

export type PickRule = { kind: GenKind; when: string; test: (prompt: string, picture: boolean) => boolean; model: string; why: string };

export const RULES: PickRule[] = [
  { kind: "image", when: "A picture is added", test: (_, pic) => pic, model: "nano-banana-2-edit", why: "you added a picture, so it gets edited" },
  { kind: "image", when: "Words to print (quotes, headline, sign, logo)", test: (p) => /["\u201c\u201d]/.test(p) || has(p, ["headline", "sign", "signs", "logo", "text", "poster", "caption", "words", "says", "flyer", "banner"]), model: "ideogram-v3", why: "it has words to print, and Ideogram spells them right" },
  { kind: "image", when: "Premium, hero, 4K, detailed", test: (p) => has(p, ["premium", "hero", "4k", "detailed", "magazine", "cover", "luxury"]), model: "nano-banana-pro", why: "you asked for top quality" },
  { kind: "image", when: "Anything else", test: () => true, model: "flux-2-pro", why: "it's fast and sharp for everyday posts" },
  { kind: "video", when: "Someone talks (says, speaks, talking)", test: (p) => has(p, ["say", "says", "said", "speak", "speaks", "talk", "talks", "talking", "dialogue", "interview", "voice"]), model: "seedance-2-fast", why: "people talk in it, and Seedance matches lips to speech" },
  { kind: "video", when: "Ad, cinematic, premium", test: (p) => has(p, ["ad", "commercial", "cinematic", "premium", "trailer", "film"]), model: "veo-3.1", why: "you asked for a cinematic look" },
  { kind: "video", when: "Anything else, with or without a picture", test: () => true, model: "kling-3-pro", why: "it has good motion with sound at a fair price" },
];

/** The model picked for this request, and why. */
export function autoPick(kind: GenKind, prompt: string, picture: boolean): { model: GenModel; why: string; rule: number } {
  const rules = RULES.filter((r) => r.kind === kind);
  const i = rules.findIndex((r) => r.test(prompt, picture));
  return { model: model(rules[i].model), why: rules[i].why, rule: i };
}

/** A checked request. sourceMediaId: a library picture to edit (pictures) or to start from (videos). */
export type GenRequest = { kind: GenKind; model: string; prompt: string; aspect: Aspect; seconds: Seconds; sourceMediaId: string | null; credits: number; why: string };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Checks what people or the API send, and picks the model unless one is named. Throws a message they can act on. */
export function genRequest(body: unknown): GenRequest {
  const b = (typeof body === "object" && body !== null && !Array.isArray(body) ? body : {}) as Record<string, unknown>;
  const kind = b.kind;
  if (kind !== "image" && kind !== "video") throw new Error('kind must be "image" or "video"');
  const prompt = typeof b.prompt === "string" ? b.prompt.trim() : "";
  if (!prompt) throw new Error("Describe what to make");
  if (prompt.length > MAX_PROMPT) throw new Error(`Keep it under ${MAX_PROMPT.toLocaleString("en-US")} characters`);
  const source = b.source_media_id ?? b.sourceMediaId ?? null;
  if (source != null && source !== "" && (typeof source !== "string" || !UUID.test(source))) throw new Error("source_media_id must be a picture's id from list_media");
  const picture = !!source;
  const aspect = b.aspect == null || b.aspect === "" ? "1:1" : b.aspect;
  if (!ASPECTS.includes(aspect as Aspect)) throw new Error(`aspect must be one of ${ASPECTS.join(", ")}`);
  const seconds = b.seconds == null || b.seconds === "" ? 5 : Number(b.seconds);
  if (kind === "video" && !SECONDS.includes(seconds as Seconds)) throw new Error(`seconds must be ${SECONDS.join(" or ")}`);
  const named = b.model == null || b.model === "" || b.model === "auto" ? null : b.model;
  let chosen: GenModel;
  let why: string;
  if (named) {
    const m = typeof named === "string" ? modelOf(named) : null;
    if (!m || m.kind !== kind) throw new Error(`model must be one of ${modelsFor(kind).map((x) => x.id).join(", ")}, or left out to pick one for you`);
    if (m.picture === "needs" && !picture) throw new Error(`${m.name} edits a picture: send source_media_id`);
    if (!m.picture && picture) throw new Error(`${m.name} doesn't take a picture`);
    chosen = m;
    why = "it was picked";
  } else ({ model: chosen, why } = autoPick(kind, prompt, picture));
  const secs = (kind === "image" ? 5 : seconds) as Seconds;
  return { kind, model: chosen.id, prompt, aspect: aspect as Aspect, seconds: secs, sourceMediaId: (source as string | null) || null, credits: chosen.credits({ prompt, seconds: secs }), why };
}

/** The fal endpoint and its input for a request. imageUrl: a link fal can fetch for the picture. */
export function falCall(r: GenRequest, imageUrl: string | null): Built {
  const m = modelOf(r.model);
  if (!m) throw new Error(`Unknown model ${r.model}`);
  return m.build({ prompt: r.prompt, aspect: r.aspect, seconds: r.seconds, imageUrl: m.picture ? imageUrl : null });
}

// fal's answers

/** A hiccup worth trying again: timeouts, busy, rate limits and server errors. */
export const transient = (status: number) => status === 0 || status === 408 || status === 409 || status === 425 || status === 429 || status >= 500;

/** The message in a fal error body, short enough for one line. */
export function falError(status: number, body: unknown): string {
  const b = body as { detail?: unknown; error?: unknown; message?: unknown } | null;
  let m: unknown = b?.detail ?? b?.error ?? b?.message;
  if (Array.isArray(m)) m = m.map((x) => (typeof x === "object" && x && "msg" in x ? (x as { msg: unknown }).msg : x)).join("; ");
  if (typeof m === "object" && m && "message" in m) m = (m as { message: unknown }).message;
  const text = typeof m === "string" && m.trim() ? m.trim() : `fal answered ${status}`;
  return text.slice(0, 300);
}

/** What a status check means: wait and look again, fetch the result, or stop with this error. */
export type Step = { kind: "wait" } | { kind: "fetch" } | { kind: "fail"; error: string };

export function statusStep(httpStatus: number, body: unknown): Step {
  if (transient(httpStatus)) return { kind: "wait" };
  if (httpStatus === 404) return { kind: "fail", error: "fal lost this request. Try again." };
  if (httpStatus < 200 || httpStatus >= 300) return { kind: "fail", error: falError(httpStatus, body) };
  const b = (body ?? {}) as { status?: unknown; error?: unknown };
  if (b.status === "COMPLETED") return b.error ? { kind: "fail", error: falError(httpStatus, b) } : { kind: "fetch" };
  if (b.status === "IN_QUEUE" || b.status === "IN_PROGRESS") return { kind: "wait" };
  return { kind: "wait" };
}

/** The file in a finished result: images[0] for pictures, video for videos. */
export function resultFile(kind: GenKind, body: unknown): { url: string; mime: string | null } {
  type F = { url?: unknown; content_type?: unknown };
  const b = (body ?? {}) as { images?: F[]; image?: F; video?: F };
  const f = kind === "image" ? (b.images?.[0] ?? b.image) : b.video;
  if (!f || typeof f.url !== "string" || !/^https:\/\//.test(f.url)) throw new Error(kind === "image" ? "fal sent no picture" : "fal sent no video");
  return { url: f.url, mime: typeof f.content_type === "string" ? f.content_type : null };
}

// Timing

/** A request still running after this long is cancelled and fails. */
export const GIVE_UP_MS = 30 * 60000;
/** A request fal finished keeps trying to save its file until this long after it started. */
export const FINISH_MS = 60 * 60000;
/** A lock older than this is a crashed worker's. */
export const LOCK_MS = 5 * 60000;

/** When to look again: every 4 seconds for the first 2 minutes, then every 15. */
export const nextLook = (startedAt: number, now: number) => now + (now - startedAt < 120000 ? 4000 : 15000);

/** A failed submit or save tries again with growing waits: 5s, 15s, 45s, then every 2 minutes. */
export const retryWait = (tries: number) => [5000, 15000, 45000][tries - 1] ?? 120000;

// Plan limits

/** At most this many being made at once per workspace. */
export const AT_ONCE = 4;
export type GenUse = { open: number };

/** Throws when this request would cost more than one action may, or too many are being made at once. Credits are
 *  checked by the ledger when the request holds them (credits.ts). */
export function checkLimits(r: Pick<GenRequest, "credits">, use: GenUse) {
  if (r.credits > MAX_ACTION) throw new Error(`This would cost ${r.credits} credits. One file can cost up to ${MAX_ACTION}.`);
  if (use.open >= AT_ONCE) throw new Error(`${AT_ONCE} are being made already. Wait for one to finish.`);
}

/** The library name of a made file: the first words of its description. */
export function fileName(prompt: string, mime: string) {
  const ext = mime === "image/png" ? "png" : mime === "image/webp" ? "webp" : mime.startsWith("video/") ? "mp4" : "jpg";
  const words = prompt.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim().split(" ").filter(Boolean).slice(0, 6).join("-");
  return `${(words || "ai").slice(0, 60)}.${ext}`;
}
