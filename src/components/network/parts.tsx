"use client";

// The pieces X's page (NetworkPage.tsx) is made of: text with its links, files, numbers, times and replies. These copy
// X's own look on purpose, so their colors are X's, not the app's.
import { useState, useTransition } from "react";
import { Bookmark, FileX, Heart, MessageCircle, Repeat2, Upload } from "lucide-react";
import { Loader } from "../Loader";
import { Photo } from "../ui";
import { fmtParts } from "@/lib/format";
import { networkOf } from "@/lib/networks";
import { conversations } from "@/lib/publishedRules";
import { isKnight } from "@/lib/viral";
import { announceInboxCount } from "@/lib/inboxCount";
import type { Channel } from "@/lib/channels";
import type { TargetResult } from "@/lib/posts";
import type { NetworkComment, PublishedFile } from "@/lib/published";
import { like, reply } from "@/app/(app)/inbox/actions";

export type PageProps = {
  channel: Channel;
  text: string;
  settings: Record<string, string>;
  files: PublishedFile[];
  /** The post had files that left the library. */
  gone: boolean;
  loading: boolean;
  /** A thread's posts after the first. */
  parts: { text: string; files: PublishedFile[] }[];
  url: string | null;
  at: string | null;
  n: TargetResult["metrics"];
  comments: NetworkComment[];
  /** Replies and likes can be sent from here. */
  canTalk: boolean;
  onReload: () => void;
};

export const SYSTEM = '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif';

/** "588.1K", like the networks write big numbers. */
export const big = (n: number | null | undefined) => new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 }).format(n ?? 0);
export const whole = (n: number | null | undefined) => (n ?? 0).toLocaleString("en-US");
export const plural = (n: number, one: string, many = `${one}s`) => `${whole(n)} ${n === 1 ? one : many}`;
export const seen = (n: PageProps["n"]) => n?.views ?? n?.impressions ?? n?.reach ?? null;
export const handleOf = (c: Channel) => (c.username || c.name.toLowerCase().replace(/[^a-z0-9_.]+/g, "")).replace(/^@/, "");

export const clock = (at: string) => fmtParts(at, { hour: "numeric", minute: "2-digit" });
export const day = (at: string, month: "short" | "long" = "short") => fmtParts(at, { month, day: "numeric", year: "numeric" });
const minutes = (at: string) => Math.max(1, Math.round((Date.now() - new Date(at).getTime()) / 60000));
/** "5m", "3h", "2d", "4w". */
export function brief(at: string) {
  const m = minutes(at);
  return m < 60 ? `${m}m` : m < 1440 ? `${Math.round(m / 60)}h` : m < 10080 ? `${Math.round(m / 1440)}d` : `${Math.round(m / 10080)}w`;
}
/** "3 hours ago". */
export function since(at: string) {
  const m = minutes(at);
  const [n, u] = m < 60 ? [m, "minute"] : m < 1440 ? [Math.round(m / 60), "hour"] : m < 43200 ? [Math.round(m / 1440), "day"] : m < 525600 ? [Math.round(m / 43200), "month"] : [Math.round(m / 525600), "year"];
  return `${n} ${u}${n === 1 ? "" : "s"} ago`;
}

/** The network's own buttons and menus around the post: there to look at, so they take no clicks and stay out of the
 *  way of screen readers and the keyboard. */
export const Decor = ({ children, className = "contents" }: { children: React.ReactNode; className?: string }) => (
  <div aria-hidden className={`pointer-events-none select-none ${className}`}>
    {children}
  </div>
);

export const Me = ({ c, size }: { c: Channel; size: number }) => <Photo src={c.avatar} label={c.name} size={size} />;

/** Text with its links, tags and mentions in the network's color. */
export function Rich({ text, color, times = false }: { text: string; color: string; times?: boolean }) {
  const find = times ? /(https?:\/\/\S+|[#@][\p{L}\p{N}_.]+|\b\d{1,2}:\d{2}(?::\d{2})?\b)/gu : /(https?:\/\/\S+|[#@][\p{L}\p{N}_.]+)/gu;
  return text.split(find).map((s, i) =>
    i % 2 ? (
      <span key={i} style={{ color }}>
        {s}
      </span>
    ) : (
      s
    ),
  );
}

/** Text cut at `lines`, with the network's own word to open it. */
export function Cut({ text, lines, more, color, times, className = "", moreClass = "" }: { text: string; lines: number; more: string; color: string; times?: boolean; className?: string; moreClass?: string }) {
  const [open, setOpen] = useState(false);
  if (!text) return null;
  const long = text.split("\n").length > lines || text.length > lines * 75;
  return (
    <div className={className}>
      <p className="wrap-break-word whitespace-pre-wrap" style={long && !open ? { display: "-webkit-box", WebkitLineClamp: lines, WebkitBoxOrient: "vertical", overflow: "hidden" } : undefined}>
        <Rich text={text} color={color} times={times} />
      </p>
      {long && !open ? (
        <button type="button" onClick={() => setOpen(true)} className={moreClass}>
          {more}
        </button>
      ) : null}
    </div>
  );
}

/* ---------- Files ---------- */

const isVideo = (f: PublishedFile) => f.mime.startsWith("video/");
/** One file as it is, filling its box without cutting it. */
export function File({ f, fit = "object-contain", className = "" }: { f: PublishedFile; fit?: string; className?: string }) {
  return isVideo(f) ? (
    <video src={f.thumb ?? undefined} poster={(f.tile !== f.thumb ? f.tile : null) ?? undefined} controls playsInline preload="metadata" aria-label={f.alt ?? "Video"} className={`${fit} ${className}`} />
  ) : (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={f.thumb ?? ""} alt={f.alt ?? ""} className={`${fit} ${className}`} />
  );
}

export function Missing({ loading }: { loading: boolean }) {
  return (
    <div className={`flex min-h-60 w-full flex-1 flex-col items-center justify-center gap-3 text-[13px] bg-[#f3f3f3] text-[#555]`}>
      {loading ? (
        <Loader />
      ) : (
        <>
          <FileX size={28} />
          This file is no longer in your library
        </>
      )}
    </div>
  );
}

/** Files in a feed post: one in its own shape, several as a grid of up to four. */
export function Shots({ p, files = p.files, className = "" }: { p: PageProps; files?: PublishedFile[]; className?: string }) {
  if (!files.length) return (p.gone || p.loading) && files === p.files ? <Missing loading={p.loading} /> : null;
  if (files.length === 1) return <File f={files[0]} fit="object-contain" className={`max-h-[600px] w-full ${className}`} />;
  return (
    <div className={`grid grid-cols-2 gap-0.5 overflow-hidden ${className}`}>
      {files.slice(0, 4).map((f, i) => (
        <div key={f.id} className={`relative ${files.length === 3 && i === 0 ? "row-span-2" : ""}`}>
          <File f={f} fit="object-cover" className={files.length === 3 && i === 0 ? "size-full" : "aspect-square size-full"} />
          {i === 3 && files.length > 4 ? <span className="absolute inset-0 flex items-center justify-center bg-black/50 text-[28px] font-semibold text-white">+{files.length - 4}</span> : null}
        </div>
      ))}
    </div>
  );
}

/* ---------- Comments ---------- */

/** What people wrote under the post, drawn like the network draws it. Reply (and like, where the network allows it)
 *  really work: they go out on the network, like from the Inbox. */
export function Talk({ p, color }: { p: PageProps; color: string }) {
  const net = networkOf(p.channel.network);
  const [to, setTo] = useState<string | null>(null);
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const [busy, start] = useTransition();
  const [likes, setLikes] = useState<Record<string, boolean>>({});
  const total = p.n?.comments ?? 0;

  const send = (id: string) => {
    const body = text.trim();
    if (!body || busy || [...body].length > net.limit) return;
    start(async () => {
      setError("");
      const r = await reply(id, body);
      if (r.error) return setError(r.error);
      announceInboxCount(r.open);
      setText("");
      setTo(null);
      p.onReload();
    });
  };
  const toggle = async (c: NetworkComment) => {
    const on = !(likes[c.id] ?? c.liked);
    setLikes((l) => ({ ...l, [c.id]: on }));
    const r = await like(c.id, on);
    if (r.error) {
      setLikes((l) => ({ ...l, [c.id]: !on }));
      setError(r.error);
    }
  };

  // The network counts more than the Inbox has read (or this network's comments can't be read): send people there.
  const rest =
    total > p.comments.filter((c) => !c.mine).length && !p.comments.length && p.url ? (
      <a href={p.url} target="_blank" rel="noreferrer" className="block py-3 text-[14px] font-medium" style={{ color }}>
        View {total === 1 ? "1 comment" : `all ${whole(total)} comments`} on {net.name}
      </a>
    ) : null;

  return (
    <>
      {error ? (
        <p role="alert" className="py-2 text-[13px] text-[#c00]">
          {error}
        </p>
      ) : null}
      {rest}
      {conversations(p.comments).map((t) => {
        const last = [...t].reverse().find((c) => !c.mine && !isKnight(c.id));
        return (
          <div key={t[0].threadId} className="border-b border-[#eff3f4] py-3">
            {t.map((c, i) => {
              const on = likes[c.id] ?? c.liked;
              const canLike = p.canTalk && !c.mine && !isKnight(c.id) && !!net.inbox?.like;
              const canReply = p.canTalk && c.id === last?.id;
              const open = () => {
                setTo(to === c.id ? null : c.id);
                setText("");
                setError("");
              };
              const isLast = i === t.length - 1;
              return <Said key={c.id} c={c} me={p.channel} joined={!isLast} liked={on} onLike={canLike ? () => void toggle(c) : undefined} onReply={canReply ? open : undefined} replying={to === c.id} color={color} />;
            })}
            {last && to === last.id ? (
              <form
                className={`mt-2 flex items-end gap-2 pl-[52px]`}
                onSubmit={(e) => {
                  e.preventDefault();
                  send(last.id);
                }}
              >
                <textarea
                  autoFocus
                  rows={2}
                  aria-label={`Reply to ${last.name}`}
                  placeholder={`Reply to ${last.name}`}
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  onKeyDown={(e) => {
                    if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
                      e.preventDefault();
                      send(last.id);
                    }
                  }}
                  className="min-w-0 flex-1 resize-none rounded-xl border border-black/15 bg-white px-3 py-2 text-[14px] outline-none focus:border-black/40"
                />
                <button type="submit" disabled={!text.trim() || busy || [...text].length > net.limit} className="flex h-9 items-center rounded-full px-4 text-[14px] font-semibold text-white transition-transform active:scale-[0.97] disabled:opacity-40" style={{ background: color }}>
                  {busy ? <Loader /> : "Reply"}
                </button>
              </form>
            ) : null}
          </div>
        );
      })}
    </>
  );
}

type SaidProps = { c: NetworkComment; me: Channel; joined: boolean; liked: boolean; onLike?: () => void; onReply?: () => void; replying: boolean; color: string };

function Said({ c, me, joined, liked, onLike, onReply, replying, color }: SaidProps) {
  const face = (size: number) => <Photo src={c.avatar ?? (c.mine ? me.avatar : null)} label={c.name} size={size} />;
  const at = c.handle ?? (c.mine ? handleOf(me) : null);
  const heart = (size: number) =>
    onLike ? (
      <button type="button" aria-label={liked ? "Unlike" : "Like"} aria-pressed={liked} onClick={onLike} className={liked ? "text-[#f91880]" : ""}>
        <Heart size={size} fill={liked ? "currentColor" : "none"} />
      </button>
    ) : (
      <span aria-hidden>
        <Heart size={size} />
      </span>
    );
  const body = c.text || "No text";

  return (
      <div className="flex gap-3">
        <div className="flex flex-col items-center">
          {face(40)}
          {joined ? <span className="mt-1 w-0.5 flex-1 bg-[#cfd9de]" /> : null}
        </div>
        <div className={`min-w-0 flex-1 ${joined ? "pb-3" : ""}`}>
          <p className="flex items-center gap-1 text-[15px] leading-5">
            <span className={`truncate font-bold`}>{c.name}</span>
            <span className="min-w-0 truncate text-[#536471]">
              {at ? `@${at} · ` : ""}
              {brief(c.at)}
            </span>
          </p>
          <p className="text-[15px] leading-5 wrap-break-word whitespace-pre-wrap">
            <Rich text={body} color={color} />
          </p>
          <div className={`mt-2 flex items-center text-[#536471] max-w-[425px] justify-between`}>
            {onReply ? (
              <button type="button" aria-label="Reply" aria-expanded={replying} onClick={onReply} className="hover:text-black">
                <MessageCircle size={18} />
              </button>
            ) : (
              <MessageCircle size={18} aria-hidden />
            )}
            <Repeat2 size={18} aria-hidden />
            {heart(18)}
            <Bookmark size={18} aria-hidden />
            <Upload size={18} aria-hidden />
          </div>
        </div>
      </div>
    );

}

/** "Post your reply": the networks don't let apps open a new comment everywhere, so this goes to the post itself. */
export function Write({ p, children, className = "" }: { p: PageProps; children: React.ReactNode; className?: string }) {
  return p.url ? (
    <a href={p.url} target="_blank" rel="noreferrer" title={`Write it on ${networkOf(p.channel.network).name}`} className={className}>
      {children}
    </a>
  ) : (
    <div aria-hidden className={className}>
      {children}
    </div>
  );
}
