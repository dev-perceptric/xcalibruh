"use server";

import { headers } from "next/headers";
import { adminClient } from "@/lib/supabase/server";
import { audit } from "@/lib/audit";
import { trustedIp } from "@/lib/clientIp";
import { firstWorkspaceId } from "@/lib/mfa";
import { readSecureToken } from "@/lib/deviceRules";
import { secureKey } from "@/lib/devices";
import { LIMITS, hashed, retryIn, take } from "@/lib/limits";

export type SecureState = { done?: boolean; removed?: number; error?: string };

/**
 * "Sign out everywhere" on the page the new-device email's "This wasn't me" opens. Ends every session the person has,
 * removes the API keys and connected apps made since that device first signed in (they'd keep working without a
 * session), forgets the device (so it alerts again) and logs it. A button, never the link itself, so a mail
 * scanner opening links can't sign anyone out.
 */
export async function secureAccount(_: SecureState, form: FormData): Promise<SecureState> {
  const who = readSecureToken(String(form.get("token") ?? ""), secureKey(), new Date());
  if (!who) return { error: "This link expired. Sign in and use Settings to sign out other devices, or reset your password." };
  const ip = trustedIp(await headers());
  const wait = await take(hashed("secure:user", who.userId), LIMITS.resetEmail);
  if (wait) return { error: `Too many tries. ${retryIn(wait)}` };
  const db = adminClient();
  const { error } = await db.rpc("revoke_user_sessions", { p_user: who.userId });
  if (error) {
    console.error("secure:", error.message);
    return { error: "Couldn't sign out every device. Try again in a minute." };
  }
  const removed = await removeAccessSince(who.userId, who.device);
  // The device stays known until this worked, so pressing the button again can finish it.
  if (removed === null) return { error: "Every device is signed out, but new API keys and apps couldn't be checked. Try again in a minute." };
  await db.from("login_devices").delete().eq("user_id", who.userId).eq("device", who.device);
  const { data } = await db.auth.admin.getUserById(who.userId);
  await audit({ workspaceId: await firstWorkspaceId(who.userId), actorId: who.userId, actorLabel: data.user?.email ?? null, action: "auth.secured", meta: { removed_access: removed }, ip });
  return { done: true, removed };
}

/** Removes what this person's sign-in made since the device first showed up: API keys and connected apps. Older ones
 *  keep working. How many went, or null when it couldn't be done. */
async function removeAccessSince(userId: string, device: string): Promise<number | null> {
  const db = adminClient();
  const { data: d, error } = await db.from("login_devices").select("first_seen").eq("user_id", userId).eq("device", device).maybeSingle();
  if (error) return null;
  // Already forgotten: this button did its work before.
  if (!d) return 0;
  const since = d.first_seen as string;
  // Codes first: one still open could turn into an app after the apps are removed. They last minutes.
  const codes = await db.from("oauth_codes").delete().eq("user_id", userId).is("used_at", null);
  const [keys, apps] = await Promise.all([
    db.from("api_keys").delete().eq("user_id", userId).gte("created_at", since).select("id"),
    db.from("oauth_grants").update({ revoked_at: new Date().toISOString() }).eq("user_id", userId).gte("created_at", since).is("revoked_at", null).select("id"),
  ]);
  if (codes.error || keys.error || apps.error) {
    console.error("secure:", (codes.error ?? keys.error ?? apps.error)!.message);
    return null;
  }
  return keys.data.length + apps.data.length;
}
