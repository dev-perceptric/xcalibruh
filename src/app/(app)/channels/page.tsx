import { redirect } from "next/navigation";
import { ConnectX, ChannelsView } from "@/components/ChannelsView";
import { ChannelTabs } from "@/components/ChannelTabs";
import { NetworkLogo } from "@/components/NetworkLogo";
import { Page } from "@/components/ui";
import { getBrandCtx } from "@/lib/brands";
import { listChannels } from "@/lib/channels";
import { PROVIDERS, isReady } from "@/lib/providers";
import { canManage } from "@/lib/session";

export default async function ChannelsPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const b = await getBrandCtx();
  if (b.role === "client") redirect("/calendar");
  const channels = await listChannels(b.workspaceId, b.scope);
  const { error } = await searchParams;
  const ready = isReady(PROVIDERS.x);
  return (
    <Page icon={<NetworkLogo id="x" size={16} />} title="X accounts" count={channels.length || undefined} tabs={<ChannelTabs />} actions={channels.length ? <ConnectX ready={ready}>Add account</ConnectX> : undefined}>
      <ChannelsView channels={channels} ready={ready} error={error ?? null} brands={canManage(b.role) && b.brands.length > 1 ? b.brands.map((x) => ({ id: x.id, name: x.name })) : []} />
    </Page>
  );
}
