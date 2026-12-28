import "server-only";
import { randomBytes } from "node:crypto";
import { adminClient } from "../supabase/server";
import { hashToken } from "../crypto";
import type { ApiCtx } from "./types";
import { record } from "../auditActor";
import type { Access } from "./accessLevels";
import { KEY_PREFIX, MAX_KEYS, keyContext, shownPrefix, type KeyLookup, type KeyRow, type NewKey } from "./keyRules";

// API keys: a prefix and 32 random bytes (keyRules.ts). Only the hash is stored, so a key is shown once, when it's made.
export { KEY_PREFIX, MAX_KEYS, looksLikeKey } from "./keyRules";

export type ApiKeyRow = { id: string; name: string; prefix: string; access: Access; brand_ids: string[] | null; expires_at: string | null; created_at: string; last_used_at: string | null };

export const newKey = () => `${KEY_PREFIX}${randomBytes(32).toString("base64url")}`;

/** The keys Settings lists. */
export async function listApiKeys(workspaceId: string): Promise<ApiKeyRow[]> {
  const { data, error } = await adminClient().from("api_keys").select("id, name, prefix, access, brand_ids, expires_at, created_at, last_used_at").eq("workspace_id", workspaceId).order("created_at");
  if (error) throw new Error(error.message);
  return (data ?? []) as ApiKeyRow[];
}

/** Make a key for this person in this workspace. The key comes back once and is never shown again. */
export async function createApiKey(workspaceId: string, userId: string, k: NewKey): Promise<{ id: string; key: string }> {
  const db = adminClient();
  const { count } = await db.from("api_keys").select("id", { count: "exact", head: true }).eq("workspace_id", workspaceId);
  if ((count ?? 0) >= MAX_KEYS) throw new Error(`A workspace can have up to ${MAX_KEYS} keys. Delete one first.`);
  let brands: string[] | null = null;
  if (k.brandIds) {
    const { data: found, error } = await db.from("brands").select("id, name").eq("workspace_id", workspaceId).in("id", k.brandIds);
    if (error) throw new Error(error.message);
    if (found.length !== k.brandIds.length) throw new Error("Brand not found");
    brands = found.map((b) => b.name as string);
  }
  const expiresAt = k.days ? new Date(Date.now() + k.days * 86400000).toISOString() : null;
  const key = newKey();
  const prefix = shownPrefix(key);
  const { data, error } = await db.from("api_keys").insert({ workspace_id: workspaceId, user_id: userId, name: k.name, access: k.access, brand_ids: k.brandIds, expires_at: expiresAt, prefix, hash: hashToken(key) }).select("id").single();
  if (error) throw new Error(error.message);
  await record({ workspaceId, action: "api_key.created", target: { type: "api_key", id: data.id as string, label: k.name }, meta: { prefix, access: k.access, brands: brands ?? "all", ends: expiresAt?.slice(0, 10) ?? "never" } });
  return { id: data.id as string, key };
}

export async function deleteApiKey(workspaceId: string, id: string) {
  const { data, error } = await adminClient().from("api_keys").delete().eq("id", id).eq("workspace_id", workspaceId).select("name, prefix");
  if (error) throw new Error(error.message);
  for (const k of data ?? []) await record({ workspaceId, action: "api_key.deleted", target: { type: "api_key", id, label: k.name as string }, meta: { prefix: k.prefix as string } });
}

const lookup: KeyLookup = {
  async key(hash) {
    const { data, error } = await adminClient().from("api_keys").select("id, workspace_id, user_id, access, brand_ids, expires_at, last_used_at").eq("hash", hash).maybeSingle();
    if (error) throw new Error(error.message);
    if (!data) return null;
    // Last used, at most once a minute, so busy keys don't write on every request.
    if (!data.last_used_at || Date.now() - new Date(data.last_used_at as string).getTime() > 60000) {
      void adminClient().from("api_keys").update({ last_used_at: new Date().toISOString() }).eq("id", data.id).then(() => undefined, () => undefined);
    }
    return data as KeyRow;
  },
  async member(workspaceId, userId) {
    const { data, error } = await adminClient().from("members").select("role, brand_ids, workspaces(name, timezone)").eq("workspace_id", workspaceId).eq("user_id", userId).maybeSingle();
    if (error) throw new Error(error.message);
    if (!data) return null;
    return { role: data.role as string, brand_ids: (data.brand_ids as string[] | null) ?? null, workspace: data.workspaces as unknown as { name: string; timezone: string } };
  },
};

/** The workspace and person behind a member or brand key, checked on every request (keyRules.ts has the rules). */
export const keyCtx = (key: string): Promise<ApiCtx> => keyContext(lookup, key, hashToken(key));
