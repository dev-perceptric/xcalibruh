import { Check, Plus } from "lucide-react";
import { ConnectX } from "@/components/ChannelsView";
import { NetworkLogo } from "@/components/NetworkLogo";
import { PixelField } from "@/components/PixelField";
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
    <div data-field="" className="relative flex min-h-0 flex-1 flex-col overflow-y-auto">
      <PixelField />
      <div className="relative mx-auto flex w-full max-w-[720px] flex-col gap-10 px-4 py-10 md:py-16">
        <ol className="grid grid-cols-2 gap-px overflow-hidden rounded-md bg-line shadow-card" aria-label="Progress">
          {["Connect X", "Schedule a post"].map((label, i) => {
            const done = i + 1 < step;
            const on = i + 1 === step;
            return (
              <li key={label} aria-current={on ? "step" : undefined} className={`flex h-12 min-w-0 items-center gap-3 px-4 text-[14px] ${on ? "bg-panel text-ink" : done ? "bg-panel text-ink" : "bg-paper text-muted"}`}>
                <span className={`flex size-5 shrink-0 items-center justify-center font-mono text-[12px] ${done ? "bg-ink text-white" : on ? "px-fill text-white" : "bg-panel shadow-chip"}`}>{done ? <Check size={12} /> : i + 1}</span>
                <span className="truncate">{label}</span>
              </li>
            );
          })}
        </ol>
        {step === 1 ? (
          <section className="flex flex-col items-start gap-5">
            <NetworkLogo id="x" size={32} />
            <h1 className="text-[44px] leading-[1.08] max-sm:text-[34px]">
              Connect your X account
              <br />
              <span className="text-muted">You approve it on X. It takes a few seconds.</span>
            </h1>
            <ConnectX ready={ready}>Connect X account</ConnectX>
            {ready ? null : <ErrorNote message="X isn't set up on this server yet" />}
          </section>
        ) : (
          <section className="flex flex-col items-start gap-5">
            <h1 className="text-[44px] leading-[1.08] max-sm:text-[34px]">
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
