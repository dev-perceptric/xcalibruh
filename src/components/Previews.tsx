"use client";

// Realistic previews of a post on X, on a phone or in a desktop browser. These copy X's own look on purpose (rounded corners, their icons and spacing), so they sit inside a device frame and nowhere else.
import { useRef, useState } from "react";
import { partSettings } from "@/lib/thread";
import { Bookmark, ChevronDown, Heart, MessageCircle, Play, Repeat2, Send } from "lucide-react";
import { Photo } from "./ui";
import { NetworkLogo } from "./NetworkLogo";
import { networkOf } from "@/lib/networks";
import type { Channel } from "@/lib/channels";

export type PreviewMedia = { id: string; mime: string; thumb: string | null; alt: string | null; name?: string };
/** `thread`: a thread's posts after the first, shown under it as replies. */
/** A post that went out: when, and its numbers as last checked. Without it the preview shows a post going out now. */
export type Live = { at: string; views: number | null; likes: number | null; comments: number | null; shares: number | null };
export type PreviewProps = { channel: Channel; text: string; media: PreviewMedia[]; settings: Record<string, string>; thread?: { text: string; media: PreviewMedia[] }[]; live?: Live; };

/** "1m", "5h", "3d", or the date once it's a week old; "now" for a post going out now. */
function short(live?: Live) {
  if (!live) return "1m";
  const min = Math.max(1, Math.round((Date.now() - new Date(live.at).getTime()) / 60000));
  if (min < 60) return `${min}m`;
  if (min < 1440) return `${Math.round(min / 60)}h`;
  if (min < 10080) return `${Math.round(min / 1440)}d`;
  return new Date(live.at).toLocaleDateString("en-US", { month: "short", day: "numeric" });
}
const count = (n: number | null | undefined) => (n ?? 0).toLocaleString("en-US");

/** The post, then its thread's later posts as replies. */
function WithThread(p: PreviewProps) {
  const rest = partSettings(p.settings);
  return (
    <>
      <XPost {...p} />
      {(p.thread ?? []).map((t, i) => (
        <div key={i} className="border-t border-neutral-200">
          <XPost channel={p.channel} text={t.text} media={t.media} settings={rest} />
        </div>
      ))}
    </>
  );
}

const handle = (c: Channel) => c.username || c.name.toLowerCase().replace(/[^a-z0-9_.]+/g, "");
const isVideo = (m: PreviewMedia) => m.mime.startsWith("video/");

function Face({ c, size = 36 }: { c: Channel; size?: number }) {
  return (
    <span className="shrink-0 overflow-hidden rounded-full">
      <Photo src={c.avatar} label={c.name} size={size} />
    </span>
  );
}

/**
 * One picture or video. With `fit`, it keeps its own shape like the network does, held between the network's
 * tallest and widest shapes (width / height); until it loads it shows as a square.
 */
function Visual({ m, className = "", fit }: { m: PreviewMedia; className?: string; fit?: [number, number] }) {
  const [ratio, setRatio] = useState<number | null>(null);
  const measured = (w: number, h: number) => fit && w > 0 && h > 0 && setRatio(Math.min(fit[1], Math.max(fit[0], w / h)));
  const style = fit ? { aspectRatio: String(ratio ?? 1) } : undefined;
  return isVideo(m) ? (
    <PreviewVideo m={m} className={className} style={style} onSize={measured} />
  ) : (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={m.thumb ?? ""} alt={m.alt ?? ""} style={style} onLoad={(e) => measured(e.currentTarget.naturalWidth, e.currentTarget.naturalHeight)} className={`bg-neutral-100 object-cover ${className}`} />
  );
}

/** A video in a preview: click to play it with sound, click again to pause. */
function PreviewVideo({ m, className, style, onSize }: { m: PreviewMedia; className: string; style?: React.CSSProperties; onSize: (w: number, h: number) => void }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const toggle = () => {
    const v = ref.current;
    if (!v) return;
    if (v.paused) {
      v.muted = false;
      void v.play().catch(() => {
        v.muted = true;
        void v.play().catch(() => {});
      });
    } else v.pause();
  };
  return (
    <button type="button" onClick={toggle} aria-label={playing ? "Pause video" : "Play video"} className={`relative block bg-black ${className}`} style={style}>
      <video
        ref={ref}
        src={m.thumb ?? undefined}
        className="size-full object-cover"
        playsInline
        loop
        preload="metadata"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onLoadedMetadata={(e) => onSize(e.currentTarget.videoWidth, e.currentTarget.videoHeight)}
      />
      {!playing ? (
        <span className="absolute inset-0 flex items-center justify-center">
          <span className="flex size-12 items-center justify-center rounded-full bg-black/50 text-white">
            <Play size={22} fill="currentColor" />
          </span>
        </span>
      ) : null}
    </button>
  );
}

/** One picture shows between 4:5 (tall) and 1.91:1 (wide), like in a feed. */
const FEED: [number, number] = [0.8, 1.91];

function Grid({ media, rounded = "" }: { media: PreviewMedia[]; rounded?: string }) {
  if (!media.length) return null;
  if (media.length === 1) return <Visual m={media[0]} fit={FEED} className={`max-h-[520px] w-full ${rounded}`} />;
  return (
    <div className={`grid grid-cols-2 gap-0.5 overflow-hidden ${rounded}`}>
      {media.slice(0, 4).map((m, i) => (
        <div key={m.id} className="relative">
          <Visual m={m} className="aspect-square w-full" />
          {i === 3 && media.length > 4 ? <span className="absolute inset-0 flex items-center justify-center bg-black/50 text-[20px] font-semibold text-white">+{media.length - 4}</span> : null}
        </div>
      ))}
    </div>
  );
}

function Clamp({ text, lines, more = "more", className = "", empty = false }: { text: string; lines: number; more?: string; className?: string; /** A post that went out without text: nothing stands in for it. */ empty?: boolean }) {
  const long = text.split("\n").length > lines || text.length > lines * 60;
  return (
    <p className={`break-words whitespace-pre-wrap ${className}`}>
      <span className={long ? `line-clamp-${lines}` : ""} style={long ? { display: "-webkit-box", WebkitLineClamp: lines, WebkitBoxOrient: "vertical", overflow: "hidden" } : undefined}>
        {text || (empty ? null : <span className="opacity-40">Your text shows here</span>)}
      </span>
      {long ? <span className="opacity-60">… {more}</span> : null}
    </p>
  );
}

function XPost({ channel: c, text, media, settings, live }: PreviewProps) {
  const poll = (settings.poll ?? "").split(/\r?\n/).map((o) => o.trim()).filter(Boolean).slice(0, 4);
  return (
    <div className="flex gap-3 bg-white px-4 py-3 text-[15px] text-[#0f1419]">
      <Face c={c} size={40} />
      <div className="min-w-0 flex-1">
        <p className="flex items-center gap-1 truncate">
          <span className="font-bold">{c.name}</span> <span className="text-[#536471]">@{handle(c)} · {short(live)}</span>
        </p>
        <Clamp text={text} lines={12} className="mt-0.5 leading-snug" empty={!!live} />
        {media.length ? <div className="mt-3 overflow-hidden rounded-2xl border border-[#cfd9de]">{<Grid media={media} />}</div> : null}
        {poll.length ? (
          <div className="mt-3 flex flex-col gap-2">
            {poll.map((o, i) => (
              <span key={i} className="rounded-full border border-[#1d9bf0] px-4 py-1.5 text-center text-[15px] font-bold text-[#1d9bf0]">
                {o}
              </span>
            ))}
          </div>
        ) : null}
        <div className="mt-3 flex justify-between pr-6 text-[13px] text-[#536471]">
          <span className="flex items-center gap-1">
            <MessageCircle size={18} /> {live?.comments ? count(live.comments) : null}
          </span>
          <span className="flex items-center gap-1">
            <Repeat2 size={18} /> {live?.shares ? count(live.shares) : null}
          </span>
          <span className="flex items-center gap-1">
            <Heart size={18} /> {live?.likes ? count(live.likes) : null}
          </span>
          <span className="flex items-center gap-1">
            <BarIcon /> {count(live?.views)}
          </span>
          <Bookmark size={18} />
        </div>
      </div>
    </div>
  );
}

const BarIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M6 20V10M12 20V4M18 20v-7" />
  </svg>
);

/* ---------- Devices ---------- */

const STATUS_ICONS = (
  <span className="flex items-center gap-1">
    <svg width="17" height="11" viewBox="0 0 17 11" fill="currentColor">
      <rect x="0" y="7" width="3" height="4" rx="1" />
      <rect x="4.5" y="5" width="3" height="6" rx="1" />
      <rect x="9" y="2.5" width="3" height="8.5" rx="1" />
      <rect x="13.5" y="0" width="3" height="11" rx="1" />
    </svg>
    <svg width="15" height="11" viewBox="0 0 15 11" fill="currentColor">
      <path d="M7.5 2.2c2.1 0 4 .8 5.5 2.1l1.1-1.1A9.4 9.4 0 0 0 7.5.6 9.4 9.4 0 0 0 .9 3.2L2 4.3a7.9 7.9 0 0 1 5.5-2.1Zm0 3.1c1.2 0 2.3.4 3.2 1.2l1.1-1.1a6.3 6.3 0 0 0-8.6 0l1.1 1.1c.9-.8 2-1.2 3.2-1.2Zm0 3.1c-.4 0-.8.2-1.1.4l1.1 1.2 1.1-1.2c-.3-.2-.7-.4-1.1-.4Z" />
    </svg>
    <svg width="25" height="12" viewBox="0 0 25 12" fill="none">
      <rect x="0.5" y="0.5" width="21" height="11" rx="3.5" stroke="currentColor" opacity=".4" />
      <rect x="2" y="2" width="15" height="8" rx="2" fill="currentColor" />
      <path d="M23 4v4c.8-.3 1.3-1.1 1.3-2S23.8 4.3 23 4Z" fill="currentColor" opacity=".4" />
    </svg>
  </span>
);

function AppBar({ network }: { network: Channel["network"] }) {
  return (
    <div className="flex h-11 items-center justify-between border-b border-black/5 bg-white px-4 text-black">
      <span className="flex items-center gap-2 text-[16px] font-semibold">
        <NetworkLogo id={network} size={20} />
        {networkOf(network).name}
      </span>
      <span className="flex items-center gap-4">
        <Heart size={20} />
        <Send size={19} />
      </span>
    </div>
  );
}

/** An iPhone: rounded body, side buttons, Dynamic Island, status bar and home indicator. */
export function Phone(p: PreviewProps) {
  return (
    <div className="relative mx-auto w-[320px]">
      <span className="absolute top-[108px] -left-[3px] h-8 w-[3px] rounded-l bg-neutral-700" />
      <span className="absolute top-[160px] -left-[3px] h-14 w-[3px] rounded-l bg-neutral-700" />
      <span className="absolute top-[224px] -left-[3px] h-14 w-[3px] rounded-l bg-neutral-700" />
      <span className="absolute top-[180px] -right-[3px] h-20 w-[3px] rounded-r bg-neutral-700" />
      <div className="rounded-[54px] bg-neutral-900 p-[11px] ring-1 ring-neutral-600">
        <div className={`relative h-[660px] overflow-hidden rounded-[44px] bg-white text-black`}>
          <div className={`absolute inset-x-0 top-0 z-20 flex h-12 items-center justify-between px-7 pt-1 text-[15px] font-semibold text-black`}>
            <span className="tabular-nums">9:41</span>
            {STATUS_ICONS}
          </div>
          <div className="absolute top-[11px] left-1/2 z-30 h-[32px] w-[110px] -translate-x-1/2 rounded-full bg-black" />
          <div className={`absolute inset-0 overflow-y-auto pt-12`}>
                <AppBar network={p.channel.network} />
                <WithThread {...p} />
                <div className="h-2 bg-neutral-100" />
                <div className="space-y-3 p-4 opacity-40">
                  <div className="h-3 w-2/3 rounded bg-neutral-200" />
                  <div className="h-3 w-1/2 rounded bg-neutral-200" />
                  <div className="h-40 rounded bg-neutral-100" />
                </div>
          </div>
          <div className={`absolute bottom-2 left-1/2 z-30 h-[5px] w-[120px] -translate-x-1/2 rounded-full bg-black`} />
        </div>
      </div>
    </div>
  );
}

/** A desktop browser window with the network's feed column. */
export function Desktop(p: PreviewProps) {
  return (
    <div className="overflow-hidden rounded-xl border border-neutral-300 bg-white">
      <div className="flex h-10 items-center gap-3 border-b border-neutral-200 bg-neutral-100 px-3">
        <span className="flex gap-1.5">
          <span className="size-3 rounded-full bg-[#ff5f57]" />
          <span className="size-3 rounded-full bg-[#febc2e]" />
          <span className="size-3 rounded-full bg-[#28c840]" />
        </span>
        <span className="flex h-6 flex-1 items-center gap-1.5 rounded-md bg-white px-2 text-[11px] text-neutral-500">
          <NetworkLogo id={p.channel.network} size={11} />
          x.com/home
        </span>
        <ChevronDown size={14} className="text-neutral-400" />
      </div>
      <div className="flex justify-center bg-[#f3f2ef] px-6 py-6">
        <div className={`w-full overflow-hidden rounded-lg border border-neutral-200 bg-white max-w-[520px]`}>
          <WithThread {...p} />
        </div>
      </div>
    </div>
  );
}
