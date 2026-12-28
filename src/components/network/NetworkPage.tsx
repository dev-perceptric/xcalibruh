"use client";

// A post that went out, on a copy of X's own page: the menu, the post, its buttons and the replies, laid out
// like X does on a computer and on a phone. What's on it is real (the text, files, numbers, comments and
// time); what the app doesn't know (followers, trends, other people's posts) is left out, never made up.
import { ArrowLeft, Bell, Bookmark, ChevronDown, Ellipsis, Heart, House, MessageCircle, Newspaper, Phone as PhoneIcon, Repeat2, Search, Upload, UserRound } from "lucide-react";
import { NetworkLogo } from "../NetworkLogo";
import { Decor, Me, Rich, SYSTEM, Shots, Talk, Write, big, brief, clock, day, handleOf, plural, seen, type PageProps } from "./parts";

/** X's Grok mark: a ring with a slash through it. */
const Grok = ({ size = 24 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <path d="M17.2 7.2A7 7 0 0 0 6.6 16.3M19 12a7 7 0 0 1-10.2 6.2M3 21 21 3" />
  </svg>
);
type Item = [React.ComponentType<{ size?: number }>, string];

const ACCENT = "#1d9bf0";
const NAV: Item[] = [[House, "Home"], [Search, "Explore"], [Bell, "Notifications"], [MessageCircle, "Chat"], [PhoneIcon, "Calls"], [Grok, "Grok"], [Bookmark, "History"], [Newspaper, "Articles"], [UserRound, "Profile"], [Ellipsis, "More"]];

export function NetworkPage(p: PageProps) {
  const c = p.channel;
  const views = seen(p.n);
  const poll = (p.settings.poll ?? "").split(/\r?\n/).map((o) => o.trim()).filter(Boolean);
  const count = (n: number | null | undefined) => (n ? <span className="text-[13px]">{big(n)}</span> : null);
  const name = (
    <span className="flex min-w-0 flex-col text-[15px] leading-5">
      <span className="truncate font-bold">{c.name}</span>
      <span className="truncate text-[#536471]">@{handleOf(c)}</span>
    </span>
  );
  return (
    <div className="flex h-full justify-center overflow-y-auto bg-white text-[#0f1419]" style={{ fontFamily: `TwitterChirp, ${SYSTEM}` }}>
      <Decor className="sticky top-0 hidden h-full w-[275px] shrink-0 flex-col items-start px-2 py-1 @4xl:flex">
        <span className="p-3">
          <NetworkLogo id={c.network} size={28} />
        </span>
        {NAV.map(([Icon, label]) => (
          <span key={label} className="flex items-center gap-5 px-3 py-[clamp(4px,1dvh,11px)] text-[20px] leading-6">
            <Icon size={26} />
            {label}
          </span>
        ))}
        <span className="mt-3 flex h-[52px] w-[234px] shrink-0 items-center justify-center rounded-full text-[17px] font-bold bg-[#0f1419] text-white">
          Post
        </span>
        <span className="mt-auto flex w-[250px] items-center gap-3 p-3">
          <Me c={c} size={40} />
          {name}
          <Ellipsis size={18} className="ml-auto shrink-0" />
        </span>
      </Decor>

      <main className="h-fit min-h-full w-full max-w-[600px] shrink-0 border-x border-[#eff3f4] @max-4xl:shrink @max-4xl:border-0">
        <Decor className="flex h-[53px] items-center gap-8 px-4 text-[20px] font-bold">
          <ArrowLeft size={20} />
          Post
        </Decor>
        <article className="px-4 pt-1">
          <header className="flex items-center gap-3">
            <Me c={c} size={40} />
            {name}
            <Decor className="ml-auto flex items-center gap-4 text-[#536471]">
              <Grok size={20} />
              <Ellipsis size={18} />
            </Decor>
          </header>
          {p.text ? (
            <p className="mt-3 text-[17px] leading-6 wrap-break-word whitespace-pre-wrap">
              <Rich text={p.text} color={ACCENT} />
            </p>
          ) : null}
          {p.files.length || p.gone || p.loading ? (
            <div className="mt-3 overflow-hidden rounded-2xl border border-[#cfd9de]">
              <Shots p={p} className="bg-black/3" />
            </div>
          ) : null}
          {poll.length ? (
            <ul className="mt-3 flex flex-col gap-2">
              {poll.map((o) => (
                <li key={o} className="rounded-sm bg-[#eff3f4] px-3 py-1.5 text-[15px]">
                  {o}
                </li>
              ))}
            </ul>
          ) : null}
          {p.at ? (
            <p className="mt-4 text-[15px] text-[#536471]">
              {clock(p.at)} · {day(p.at)}
              {views != null ? (
                <>
                  {" · "}
                  <span className="font-bold text-[#0f1419]">{big(views)}</span> {views === 1 ? "View" : "Views"}
                </>
              ) : null}
            </p>
          ) : null}
          <div className="mt-4 flex h-12 items-center justify-between border-t border-[#eff3f4] px-1 text-[#536471] [&>span]:flex [&>span]:items-center [&>span]:gap-1.5">
            <span aria-label={plural(p.n?.comments ?? 0, "reply", "replies")}>
              <MessageCircle size={22} /> {count(p.n?.comments)}
            </span>
            <span aria-label={plural(p.n?.shares ?? 0, "repost")}>
              <Repeat2 size={22} /> {count(p.n?.shares)}
            </span>
            <span aria-label={plural(p.n?.likes ?? 0, "like")}>
              <Heart size={22} /> {count(p.n?.likes)}
            </span>
            <span aria-label={plural(p.n?.saves ?? 0, "bookmark")}>
              <Bookmark size={22} /> {count(p.n?.saves)}
            </span>
            <span aria-hidden>
              <Upload size={22} />
            </span>
          </div>
                      <Decor className="flex h-9 items-center justify-between text-[15px] font-semibold text-[#536471]">
              <span className="flex items-center gap-1">
                Relevant <ChevronDown size={16} />
              </span>
              <span>View quotes ›</span>
            </Decor>
        </article>
        <Write p={p} className="flex items-center gap-3 border-y border-[#eff3f4] px-4 py-3 text-[20px] text-[#536471]">
          <Me c={c} size={40} />
          <span className="flex-1 truncate">Post your reply</span>
          <span className="flex h-9 items-center rounded-full px-4 text-[15px] font-bold bg-[#0f1419] text-white opacity-50">
            Reply
          </span>
        </Write>
        <div className="px-4 pb-16">
          {p.parts.map((part, i) => (
            <div key={i} className="flex gap-3 pt-3">
              <div className="flex flex-col items-center">
                <Me c={c} size={40} />
                {i < p.parts.length - 1 ? <span className="mt-1 w-0.5 flex-1 bg-[#cfd9de]" /> : null}
              </div>
              <div className="min-w-0 flex-1 pb-3 text-[15px] leading-5">
                <p className="truncate">
                  <span className="font-bold">{c.name}</span>{" "}
                  <span className="text-[#536471]">
                    @{handleOf(c)}
                    {p.at ? ` · ${brief(p.at)}` : ""}
                  </span>
                </p>
                <p className="wrap-break-word whitespace-pre-wrap">
                  <Rich text={part.text} color={ACCENT} />
                </p>
                {part.files.length ? (
                  <div className="mt-3 overflow-hidden rounded-2xl border border-[#cfd9de]">
                    <Shots p={p} files={part.files} />
                  </div>
                ) : null}
                <Decor className="mt-3 flex max-w-[425px] justify-between text-[#536471]">
                  <MessageCircle size={18} />
                  <Repeat2 size={18} />
                  <Heart size={18} />
                  <Bookmark size={18} />
                  <Upload size={18} />
                </Decor>
              </div>
            </div>
          ))}
          <Talk p={p} color={ACCENT} />
        </div>
      </main>

      <Decor className="sticky top-0 hidden h-fit w-[350px] shrink-0 pt-1 pl-7 @6xl:block">
        <span className="flex h-11 items-center gap-2 rounded-full border border-[#cfd9de] px-4 text-[15px] text-[#536471]">
          <Search size={18} /> Search
        </span>
                  <div className="mt-4 rounded-2xl border border-[#eff3f4] p-4">
            <p className="text-[20px] font-extrabold">Relevant people</p>
            <span className="mt-3 flex items-center gap-3">
              <Me c={c} size={40} />
              {name}
            </span>
          </div>
        <p className="mt-4 px-4 text-[13px] leading-5 text-[#536471]">Terms · Privacy · Cookies · Accessibility · Ads info · More</p>
      </Decor>
    </div>
  );
}
