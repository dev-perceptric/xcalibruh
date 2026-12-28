/** The Inbox is off unless X_INBOX=1: X charges for every reply and mention read. Off, it has no page, API answers or agent tools.
 *  Post for Me can't read replies, so it's also off with it. */
export const inboxOn = () => process.env.X_INBOX === "1" && !process.env.POSTFORME_API_KEY?.trim();

export const INBOX_TOOLS = ["list_inbox", "get_inbox_thread", "reply_inbox", "suggest_inbox_reply", "like_inbox_item", "set_inbox_status"];
