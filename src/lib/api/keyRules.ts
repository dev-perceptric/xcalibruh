// API key rules, the pure half of keys.ts, so tests cover every rule. A key is a prefix and 32 random bytes (base64url,
// 43 characters), made in Settings > API. It acts as the person who made it. Only its hash is stored.
import { ApiError } from "./input";
import type { ApiCtx } from "./types";

export const KEY_PREFIX = "xcb_";
const SHAPE = new RegExp(`^${KEY_PREFIX}[A-Za-z0-9_-]{43}$`);

export const looksLikeKey = (v: string) => SHAPE.test(v);

/** How many characters of a key the list shows, so people can tell keys apart. */
export const shownPrefix = (key: string) => key.slice(0, KEY_PREFIX.length + 8);

/** The most keys in a workspace. */
export const MAX_KEYS = 25;

const unauthorized = (message: string) => new ApiError(401, "unauthorized", message);
const unavailable = () => new ApiError(503, "unavailable", "Couldn't check the key just now. Try again in a moment.");

export type KeyRow = { id: string; workspace_id: string; user_id: string };
export type MemberRow = { role: string; brand_ids: string[] | null; workspace: { name: string; timezone: string } };

/** What keyContext reads about a key, so the rules can run on rows from a test. */
export type KeyLookup = {
  key(hash: string): Promise<KeyRow | null>;
  member(workspaceId: string, userId: string): Promise<MemberRow | null>;
};

const isManager = (role: string) => role === "owner" || role === "admin";

/** The context for /api/v1 and MCP: the key acts as its person, with their role and brands right now. */
export async function keyContext(look: KeyLookup, key: string, hash: string): Promise<ApiCtx> {
  if (!looksLikeKey(key)) throw unauthorized(`Send an API key from Settings as Authorization: Bearer ${KEY_PREFIX}...`);
  let k: KeyRow | null;
  let m: MemberRow | null = null;
  try {
    k = await look.key(hash);
    if (k) m = await look.member(k.workspace_id, k.user_id);
  } catch {
    throw unavailable();
  }
  if (!k) throw unauthorized("This API key was deleted or never existed");
  if (!m) throw unauthorized("The person who made this key left the workspace");
  if (m.role === "client") throw new ApiError(403, "forbidden", "Clients can't use the API");
  const role = m.role as ApiCtx["role"];
  return { keyId: k.id, workspaceId: k.workspace_id, workspaceName: m.workspace.name, timezone: m.workspace.timezone, userId: k.user_id, role, brandIds: isManager(role) ? null : (m.brand_ids ?? null) };
}
