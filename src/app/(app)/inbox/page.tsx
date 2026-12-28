import { Inbox } from "lucide-react";
import { LinkButton, Page } from "@/components/ui";
import { ToolIntro } from "@/components/ToolIntro";
import { InboxView } from "@/components/InboxView";
import { listChannels } from "@/lib/channels";
import { teamCtx } from "@/lib/session";
import { getBrandCtx } from "@/lib/brands";
import { hasItems, inboxErrors, listThreads } from "@/lib/inbox";
import { inboxOn } from "@/lib/inboxOn";
import { redirect } from "next/navigation";

export default async function InboxPage() {
  if (!inboxOn()) redirect("/calendar");
  await teamCtx();
  const ctx = await getBrandCtx();
  const channels = await listChannels(ctx.workspaceId, ctx.scope);
  const ids = ctx.scope ? channels.map((c) => c.id) : null;
  const any = await hasItems(ctx.workspaceId, ids);
  if (!any)
    return (
      <Page icon={<Inbox />} title="Inbox">
        <ToolIntro
          figure="basket"
          title="Answer comments and messages"
          lead="Comments, replies, mentions and messages from your X accounts, in one place."
          action={channels.length ? undefined : <LinkButton href="/channels">Connect an X account</LinkButton>}
        />
      </Page>
    );
  const [threads, errors] = await Promise.all([listThreads(ctx.workspaceId, { status: "open", channelIds: ids }), inboxErrors(channels.map((c) => c.id))]);
  return (
    <Page icon={<Inbox />} title="Inbox" flush>
      <InboxView channels={channels} errors={errors} initial={threads} />
    </Page>
  );
}
