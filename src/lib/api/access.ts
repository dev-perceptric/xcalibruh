// What a key or a connected app may do. Pure, so tests cover every action. The REST API and MCP both run Ops, so
// limitOps is the one place that says no.
import { ApiError } from "./input";
import type { Access } from "./accessLevels";
import type { ApiCtx, Ops } from "./types";

export { ACCESS, accessLabel, isAccess, savedAccess, type Access } from "./accessLevels";

const RANK: Record<Access, number> = { read: 0, draft: 1, full: 2 };

/** The least access each action takes. A new action doesn't compile until it's here. */
export const OP_ACCESS: Record<keyof Ops, Access> = {
  brands: "read",
  channels: "read",
  channelGroups: "read",
  campaigns: "read",
  posts: "read",
  post: "read",
  notifications: "read",
  media: "read",
  nextSlot: "read",
  analytics: "read",
  generation: "read",
  credits: "read",
  inbox: "read",
  inboxThread: "read",
  // Drafts only: limitOps also checks the mode and that the post is still a draft.
  create: "draft",
  update: "draft",
  uploadFromLink: "draft",
  remove: "full",
  unpublish: "full",
  retry: "full",
  // These use AI credits.
  generate: "full",
  suggestInboxReply: "full",
  replyInbox: "full",
  likeInbox: "full",
  setInboxStatus: "full",
  // Webhook addresses often hold a secret of their own, so even the list takes full access.
  webhooks: "full",
  createWebhook: "full",
  setWebhook: "full",
  deleteWebhook: "full",
  testWebhook: "full",
};

/** The action behind each MCP tool, so a limited key is only shown the tools it can use. A test checks none is missing. */
export const TOOL_OP: Record<string, keyof Ops> = {
  list_brands: "brands",
  list_channels: "channels",
  list_channel_groups: "channelGroups",
  list_campaigns: "campaigns",
  list_posts: "posts",
  get_post: "post",
  create_posts: "create",
  bulk_create_posts: "create",
  update_post: "update",
  delete_post: "remove",
  retry_failed_post: "retry",
  list_notifications: "notifications",
  list_media: "media",
  upload_media: "uploadFromLink",
  generate_media: "generate",
  get_generation: "generation",
  get_credits: "credits",
  next_queue_slot: "nextSlot",
  get_analytics: "analytics",
  list_webhooks: "webhooks",
  create_webhook: "createWebhook",
  set_webhook: "setWebhook",
  test_webhook: "testWebhook",
  delete_webhook: "deleteWebhook",
  list_inbox: "inbox",
  get_inbox_thread: "inboxThread",
  reply_inbox: "replyInbox",
  suggest_inbox_reply: "suggestInboxReply",
  like_inbox_item: "likeInbox",
  set_inbox_status: "setInboxStatus",
};

type Who = Pick<ApiCtx, "access" | "via">;

const may = (access: Access, op: keyof Ops) => RANK[access] >= RANK[OP_ACCESS[op]];

/** A tool this access can't use. A tool missing from TOOL_OP takes full access. */
export const toolAllowed = (access: Access, tool: string) => (Object.hasOwn(TOOL_OP, tool) ? may(access, TOOL_OP[tool]) : access === "full");

const refused = (who: Who, what: string) =>
  new ApiError(403, "forbidden", `This ${who.via === "oauth" ? "app" : "key"} ${what}. ${who.via === "oauth" ? "Connect it again" : "Make a key"} with more access to do this.`);

/** Throws when this key or app can't use the action. */
export function mustAllow(who: Who, op: keyof Ops) {
  const access = who.access ?? "full";
  if (!may(access, op)) throw refused(who, access === "read" ? "can only read" : "can only write drafts");
}

/** The same actions, held to what the key or app may do. */
export function limitOps(ops: Ops, who: Who): Ops {
  const access = who.access ?? "full";
  if (access === "full") return ops;
  const held = Object.fromEntries(
    Object.entries(ops).map(([k, f]) => [
      k,
      async (...a: unknown[]) => {
        mustAllow(who, k as keyof Ops);
        return (f as (...x: unknown[]) => Promise<unknown>)(...a);
      },
    ]),
  ) as unknown as Ops;
  if (access !== "draft") return held;
  const draftOnly = (mode: string | undefined) => {
    if (mode !== undefined && mode !== "draft") throw refused(who, `can only write drafts, so it can't use mode "${mode}"`);
  };
  return {
    ...held,
    async create(f) {
      draftOnly(f.mode);
      return ops.create({ ...f, mode: "draft" });
    },
    async update(id, f) {
      draftOnly(f.mode);
      // Changing a scheduled post would change what goes out.
      if ((await ops.post(id)).status !== "draft") throw refused(who, "can only change drafts, and this post isn't one any more");
      // Said out loud, so a post scheduled a moment ago can't be saved as scheduled.
      return ops.update(id, { ...f, mode: "draft" });
    },
  };
}
