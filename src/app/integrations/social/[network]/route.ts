import { NextResponse, type NextRequest } from "next/server";
import { adminClient, userClient } from "@/lib/supabase/server";
import { providerOf } from "@/lib/providers";
import { appUrl, redirectFor, saveAccounts } from "@/lib/channels";
import { STATE_COOKIE, STATE_PATH, callbackProblem, networkError } from "@/lib/oauthState";
import { open } from "@/lib/crypto";
import type { NetworkId } from "@/lib/networks";

const ROW = "workspace_id, brand_id, user_id, verifier, input, created_at";

// X sends people back here after they approve. The state ties it to the workspace that asked.
export async function GET(request: NextRequest, { params }: { params: Promise<{ network: string }> }) {
  const { network } = await params;
  const q = request.nextUrl.searchParams;
  const p = providerOf(network);
  const back = (error?: string) => {
    const res = NextResponse.redirect(`${appUrl()}/channels${error ? `?error=${encodeURIComponent(error)}` : `?connected=${network}`}`);
    res.cookies.set(STATE_COOKIE, "", { httpOnly: true, secure: true, sameSite: "lax", path: STATE_PATH, maxAge: 0 });
    return res;
  };
  if (!p?.oauth) return back("Connecting X isn't set up");
  const code = p.oauth.codeFrom?.(q) ?? q.get("code");
  const cookieState = request.cookies.get(STATE_COOKIE)?.value ?? null;
  const state = q.get("state") ?? (p.oauth.stateless?.() ? cookieState : null);
  const failed = p.oauth.problem?.(q) ?? (q.get("error") ? networkError(q.get("error")) : null);
  if (failed) return back(failed);
  if (!state || !code) return back("Sign-in didn't finish");
  const { data: claims } = await (await userClient()).auth.getClaims();
  const sessionUserId = (claims?.claims?.sub as string | undefined) ?? null;
  // Only the person who started it, in the browser that started it, can finish it. Checked before the state is used up.
  if (!sessionUserId || cookieState !== state) return back(callbackProblem({ state, cookieState, rowUserId: null, sessionUserId, createdAt: new Date() }) ?? "Sign-in didn't finish");
  const { data: row } = await adminClient().from("oauth_states").delete().eq("state", state).eq("network", network).eq("user_id", sessionUserId).select(ROW).maybeSingle();
  if (!row) return back("Sign-in expired, try again");
  const problem = callbackProblem({ state, cookieState, rowUserId: row.user_id as string | null, sessionUserId, createdAt: row.created_at as string });
  if (problem) return back(problem);
  try {
    // Sealed by the connect route.
    const sealed = (row.input as { sealed?: unknown } | null)?.sealed;
    const input = typeof sealed === "string" ? (JSON.parse(open(sealed, `oauth:${state}`)) as Record<string, string>) : {};
    const accounts = await p.oauth.exchange({ code, verifier: (row.verifier as string | null) ?? "", redirect: redirectFor(network), input });
    await saveAccounts(row.workspace_id as string, network as NetworkId, accounts, (row.brand_id as string | null) ?? null);
  } catch (e) {
    return back(e instanceof Error ? e.message : String(e));
  }
  return back();
}
