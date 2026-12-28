// The access levels by name, and when a key has ended: the half the browser uses too (access.ts has what each may do).

/** read: looks, changes nothing. draft: also writes drafts and adds files; nothing goes out. full: everything the person can do. */
export type Access = "read" | "draft" | "full";
export const ACCESS: { value: Access; label: string; line: string }[] = [
  { value: "read", label: "Read only", line: "Sees posts, X accounts, files and results. Changes nothing." },
  { value: "draft", label: "Drafts only", line: "Also writes drafts and adds files. A person schedules them." },
  { value: "full", label: "Full access", line: "Also schedules, posts and deletes, and uses AI credits." },
];
export const isAccess = (v: unknown): v is Access => ACCESS.some((a) => a.value === v);
export const accessLabel = (a: Access) => ACCESS.find((x) => x.value === a)!.label;
/** What a saved row says. Anything unknown gets the least. */
export const savedAccess = (v: unknown): Access => (isAccess(v) ? v : "read");

/** A key's end date has passed. A date that can't be read counts as passed. */
export const keyEnded = (expiresAt: string | null, now = Date.now()) => expiresAt !== null && !(new Date(expiresAt).getTime() > now);
