import { Check, Plus } from "lucide-react";
import { ConnectX } from "@/components/ChannelsView";
import { NetworkLogo } from "@/components/NetworkLogo";
import { ErrorNote, LinkButton } from "@/components/ui";
import { listChannels } from "@/lib/channels";
import { teamCtx } from "@/lib/session";
import { getBrandCtx } from "@/lib/brands";
import { PROVIDERS, isReady } from "@/lib/providers";

export default async function WelcomePage() {
  await teamCtx();
  const ctx = await getBrandCtx();
  const channels = await listChannels(ctx.workspaceId, ctx.scope);
  const step = channels.length ? 2 : 1;
  const ready = isReady(PROVIDERS.x);
  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
      <div className="mx-auto flex w-full max-w-[720px] flex-col gap-8 px-4 py-10 md:py-16">
        <ol className="grid grid-cols-2 gap-1 rounded-full bg-paper-deep p-1 shadow-track" aria-label="Progress">
          {["Connect X", "Schedule a post"].map((label, i) => {
            const done = i + 1 < step;
            const on = i + 1 === step;
            return (
              <li key={label} aria-current={on ? "step" : undefined} className={`flex h-9 min-w-0 items-center gap-2 rounded-full px-3 text-[13px] ${on ? "bg-panel font-medium text-ink shadow-chip" : done ? "text-ink" : "text-muted"}`}>
                <span className={`flex size-5 shrink-0 items-center justify-center rounded-full text-[11px] ${on || done ? "bg-signal text-on-signal" : "bg-panel shadow-chip"}`}>{done ? <Check size={12} /> : i + 1}</span>
                <span className="truncate">{label}</span>
              </li>
            );
          })}
        </ol>
        {step === 1 ? (
          <section className="flex flex-col items-start gap-5">
            <NetworkLogo id="x" size={32} />
            <h1 className="text-[30px] leading-[1.1] font-medium tracking-[-0.035em]">
              Connect your X account
              <br />
              <span className="text-muted">You approve it on X. It takes a few seconds.</span>
            </h1>
            <ConnectX ready={ready}>Connect X account</ConnectX>
            {ready ? null : <ErrorNote message="X isn't set up on this server yet" />}
          </section>
        ) : (
          <section className="flex flex-col items-start gap-5">
            <h1 className="text-[30px] leading-[1.1] font-medium tracking-[-0.035em]">
              Schedule your first post
              <br />
              <span className="text-muted">
                {channels.length} {channels.length === 1 ? "X account" : "X accounts"} connected.
              </span>
            </h1>
            <LinkButton href="/calendar?new=1">
              <Plus /> New post
            </LinkButton>
          </section>
        )}
      </div>
    </div>
  );
}
