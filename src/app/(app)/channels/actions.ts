"use server";

import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { managerCtx, writerCtx } from "@/lib/session";
import { adminClient } from "@/lib/supabase/server";
import { disconnectChannel } from "@/lib/workspaceDelete";
import { mayUseBrand, moveChannel } from "@/lib/brands";

export async function removeChannel(id: string): Promise<{ error?: string }> {
  try {
    const ctx = await writerCtx();
    const db = adminClient();
    const { data: ch } = await db.from("channels").select("brand_id, network, account_id, name").eq("id", id).eq("workspace_id", ctx.workspaceId).maybeSingle();
    if (!ch || !mayUseBrand(ctx, ch.brand_id as string | null)) return { error: "Account not found" };
    // End the app's access on X too, unless another workspace still uses the same account. Best effort: a failed revoke
    // never blocks disconnecting.
    await disconnectChannel(ctx.workspaceId, { id, network: ch.network as string, name: ch.name as string }, ctx);
  } catch (e) {
    unstable_rethrow(e);
    return { error: e instanceof Error ? e.message : String(e) };
  }
  revalidatePath("/channels");
  revalidatePath("/calendar");
  return {};
}

/** Move an account to another brand. Its scheduled posts keep going out. */
export async function setChannelBrand(id: string, brandId: string): Promise<{ error?: string }> {
  try {
    const ctx = await managerCtx();
    await moveChannel(ctx.workspaceId, id, brandId);
  } catch (e) {
    unstable_rethrow(e);
    return { error: e instanceof Error ? e.message : String(e) };
  }
  revalidatePath("/channels");
  revalidatePath("/calendar");
  return {};
}
