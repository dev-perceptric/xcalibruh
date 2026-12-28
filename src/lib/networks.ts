// What Xcalibruh posts to: X. The shape stays general (one entry, with its limits, settings and what the network lets us
// do), so the composer, the API and the publisher read X's rules from here instead of keeping their own.
export type NetworkId = "x";

/** A setting the composer shows for one network. Values are stored as strings in post_targets.settings. */
export type NetworkField = {
  key: string;
  label: string;
  kind: "text" | "textarea" | "select";
  options?: { value: string; label: string }[];
  required?: boolean;
  placeholder?: string;
  /** Characters allowed, counted beside the label. */
  max?: number;
  /** Default value when the person leaves it alone. */
  initial?: string;
  /** Show only when another setting has this value, or one of these values (a poll length only for polls). */
  when?: { key: string; value: string | string[] };
  /** Rarely changed: the composer keeps it under More options. Never on a required field. */
  more?: boolean;
};

/** Whether a field shows for these settings (its `when` holds, or it has none). */
export function fieldShown(f: Pick<NetworkField, "when" | "initial">, settings: Record<string, string>, fields: NetworkField[] = []): boolean {
  if (!f.when) return true;
  const other = fields.find((x) => x.key === f.when!.key);
  const v = settings[f.when.key] ?? other?.initial ?? "";
  return Array.isArray(f.when.value) ? f.when.value.includes(v) : v === f.when.value;
}

export type Network = {
  id: NetworkId;
  name: string;
  /** Characters allowed in one post. */
  limit: number;
  fields?: NetworkField[];
  /** What the Inbox can do on this network. Missing when it has no Inbox. */
  inbox?: { like?: boolean; hide?: boolean };
  /** Posts a thread: parts after the first go out as replies to the part before. */
  thread?: boolean;
};

/** A channel's character limit: its own when higher (an X account with Premium), else its network's. */
export const limitOf = (c: { network: NetworkId; text_limit?: number | null }) => Math.max(networkOf(c.network).limit, c.text_limit ?? 0);

/** A thread's parts after the first: each its own text and files. */
export type ThreadPart = { text: string; mediaIds: string[] };
/** Parts after the first that one post may have (25 in all). */
export const THREAD_MAX = 24;

export const NETWORKS: Network[] = [
  {
    id: "x",
    name: "X",
    limit: 280,
    inbox: { like: true, hide: true },
    thread: true,
    fields: [
      {
        key: "reply_settings",
        label: "Who can reply",
        kind: "select",
        initial: "everyone",
        options: [
          { value: "everyone", label: "Everyone" },
          { value: "following", label: "People you follow" },
          { value: "mentionedUsers", label: "Only people you mention" },
          { value: "verified", label: "Verified accounts" },
        ],
      },
      { key: "poll", more: true, label: "Poll", kind: "textarea", placeholder: "2 to 4 options, one per line" },
      {
        key: "poll_length",
        more: true,
        label: "Poll length",
        kind: "select",
        initial: "1440",
        options: [
          { value: "60", label: "1 hour" },
          { value: "360", label: "6 hours" },
          { value: "1440", label: "1 day" },
          { value: "4320", label: "3 days" },
          { value: "10080", label: "7 days" },
        ],
      },
      { key: "quote", more: true, label: "Quote a post", kind: "text", placeholder: "Link of the X post to quote" },
      { key: "community", more: true, label: "Community", kind: "text", placeholder: "Link of the X Community to post in" },
      { key: "made_with_ai", more: true, label: "Made with AI", kind: "select", initial: "no", options: [{ value: "no", label: "No" }, { value: "yes", label: "Yes" }] },
      { key: "paid_partnership", more: true, label: "Paid partnership", kind: "select", initial: "no", options: [{ value: "no", label: "No" }, { value: "yes", label: "Yes" }] },
    ],
  },
];

export const networkOf = (id: NetworkId) => NETWORKS.find((n) => n.id === id)!;
export const takesThread = (id: string) => NETWORKS.some((n) => n.id === id && n.thread);
