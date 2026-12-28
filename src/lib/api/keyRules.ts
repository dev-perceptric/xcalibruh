// API key rules, the pure half of keys.ts, so tests cover every rule. A key is a prefix and 32 random bytes (base64url,
// 43 characters), made in Settings > API. It acts as the person who made it, within the access, brands and end date
// it was made with. Only its hash is stored.
import { isAccess, keyEnded, savedAccess, type Access } from "./accessLevels";
import { ApiError, isId } from "./input";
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

/** How long a new key can last, in days. Null: until it's deleted. */
export const KEY_DAYS = [null, 30, 90, 365] as const;
export type NewKey = { name: string; access: Access; brandIds: string[] | null; days: (typeof KEY_DAYS)[number] };

/** What the form sent, checked. brandIds null is every brand, and it has to be said: an empty list is refused. */
export function cleanNewKey(v: unknown): NewKey {
  const f = (typeof v === "object" && v !== null ? v : {}) as Record<string, unknown>;
  const name = typeof f.name === "string" ? f.name.trim().slice(0, 60) : "";
  if (!name) throw new Error("Name the key");
  if (!isAccess(f.access)) throw new Error("Pick what the key can do");
  const days = KEY_DAYS.find((d) => d === f.days);
  if (days === undefined) throw new Error("Pick when the key ends");
  if (f.brandIds === null) return { name, access: f.access, brandIds: null, days };
  if (!Array.isArray(f.brandIds) || !f.brandIds.length || !f.brandIds.every(isId)) throw new Error("Pick at least one brand");
  return { name, access: f.access, brandIds: [...new Set(f.brandIds as string[])], days };
}

export type KeyRow = { id: string; workspace_id: string; user_id: string; access: string; brand_ids: string[] | null; expires_at: string | null };
export type MemberRow = { role: string; brand_ids: string[] | null; workspace: { name: string; timezone: string } };

/** What keyContext reads about a key, so the rules can run on rows from a test. */
export type KeyLookup = {
  key(hash: string): Promise<KeyRow | null>;
  member(workspaceId: string, userId: string): Promise<MemberRow | null>;
};

const isManager = (role: string) => role === "owner" || role === "admin";

/** The brands a key reaches: its own and its person's, whichever is less. Null is every brand. */
export const keyBrands = (person: string[] | null, key: string[] | null) => (!key ? person : !person ? key : key.filter((b) => person.includes(b)));

/** The context for /api/v1 and MCP: the key acts as its person, with their role and brands right now, held to its own limits. */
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
  if (keyEnded(k.expires_at)) throw unauthorized("This API key has ended. Make a new one in Settings, API and MCP.");
  if (!m) throw unauthorized("The person who made this key left the workspace");
  if (m.role === "client") throw new ApiError(403, "forbidden", "Clients can't use the API");
  const role = m.role as ApiCtx["role"];
  return { keyId: k.id, workspaceId: k.workspace_id, workspaceName: m.workspace.name, timezone: m.workspace.timezone, userId: k.user_id, role, brandIds: keyBrands(isManager(role) ? null : (m.brand_ids ?? null), k.brand_ids), brandKey: !!k.brand_ids, access: savedAccess(k.access) };
}
