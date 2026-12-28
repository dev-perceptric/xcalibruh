"use client";

import { Fragment, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { dissolve, still, type Field } from "@/lib/pixels";
import type { Sword } from "@/vendor/hairline";
import { Hairline, type FigureName } from "../Hairline";
import { PixelField } from "../PixelField";
import { ToolLogo } from "../ToolLogo";
import { Blocks, Chip, Drawn, Icon, Pan, Sample, useSteps, type IconName } from "./parts";

// The parts of the homepage that answer the pointer or play once: tabs, the hours figure, a retry, the use cases, the
// code samples, the plans and the last button. Everything reads the same without JavaScript.

const FEATURES: { title: string; line: string; show: React.ReactNode }[] = [
  {
    title: "Use the AI you already like",
    line: "Claude today, ChatGPT tomorrow, your own script on Friday. They all post through the same place, and you can switch any of them off.",
    show: (
      <>
        <div className="fig">
          <Hairline name="relay" walk="loop" />
        </div>
        <div className="chips">
          {(["Claude", "ChatGPT", "Cursor", "cron.js"] as const).map((x) => (
            <Chip key={x} icon={<ToolLogo name={x} />}>
              {x}
            </Chip>
          ))}
        </div>
      </>
    ),
  },
  {
    title: "Sound like yourself, not like AI",
    line: "Say once how you write: your tone, the words you use, the words you’d never use. Your AI gets it with every request.",
    show: (
      <>
        <div className="fig" style={{ width: "min(100%, 330px)" }}>
          <Hairline name="riffle" walk="loop" />
        </div>
        <div className="voice">
          <s>We are thrilled to announce an exciting new addition to our coffee lineup!</s>
          <Chip icon="pen" tone="b">
            How you’d say it
          </Chip>
          <Sample text={"New coffee today. It tastes like blueberries.\n\nNo, we didn’t add any."} />
        </div>
      </>
    ),
  },
  {
    title: "No more “your post is too long”",
    line: "Length, pictures, polls and threads are checked before anything goes out. If something’s off, you hear what to fix in plain words.",
    show: (
      <>
        <div className="fig">
          <Hairline name="slow" walk="loop" />
        </div>
        <div className="chips">
          <Chip icon="check">241 of 280 characters</Chip>
          <Chip icon="pic">2 pictures, sizes fine</Chip>
          <Chip icon="list" tone="b">
            Thread in order
          </Chip>
          <Chip icon="check">Poll has 3 options</Chip>
        </div>
      </>
    ),
  },
];

export function Features() {
  const [on, setOn] = useState(0);
  const view = useRef<HTMLDivElement>(null);
  const tabs = useRef<HTMLDivElement>(null);
  const pick = (i: number) => {
    if (i === on) return;
    setOn(i);
    const el = view.current?.querySelector<HTMLElement>(".pan");
    if (el) requestAnimationFrame(() => dissolve(el, { time: 380 }));
  };
  return (
    <div className="tabs">
      <div
        ref={tabs}
        role="tablist"
        aria-label="Product"
        aria-orientation="vertical"
        onKeyDown={(e) => {
          const by = { ArrowDown: 1, ArrowUp: -1 }[e.key];
          if (!by) return;
          e.preventDefault();
          const next = (on + by + FEATURES.length) % FEATURES.length;
          pick(next);
          tabs.current?.querySelectorAll("button")[next]?.focus();
        }}
      >
        {FEATURES.map((f, i) => (
          <button key={f.title} type="button" role="tab" id={`feature-${i}`} aria-controls="feature" aria-selected={i === on} tabIndex={i === on ? 0 : -1} onClick={() => pick(i)}>
            <h3>{f.title}</h3>
            <p>{f.line}</p>
          </button>
        ))}
        <span className="mk" style={{ transform: `translateY(${on * 100}%)` }} />
      </div>
      <div ref={view} role="tabpanel" id="feature" aria-labelledby={`feature-${on}`} className="grid">
        <Pan>
          <Fragment key={on}>{FEATURES[on]!.show}</Fragment>
        </Pan>
      </div>
    </div>
  );
}

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
// Sample results: two good stretches a day, quieter weekends, the best at Thursday 8 AM.
const WEEK = DAYS.map((_, d) =>
  Array.from({ length: 12 }, (_, h) => Math.min(1, Math.max(0.04, (d > 4 ? 0.45 : 1) * (Math.exp(-((h - 1.5) ** 2) / 3) * (0.62 + 0.12 * Math.sin(d * 2)) + Math.exp(-((h - 5.5) ** 2) / 5) * 0.42 + (d === 3 && h === 1 ? 0.45 : 0))))),
);
const hourName = (h: number) => `${(7 + h) % 12 || 12} ${7 + h < 12 ? "AM" : "PM"}`;

export function Hours() {
  const read = useRef<HTMLSpanElement>(null);
  return (
    <Pan className="wide fst">
      <div className="fig">
        <Drawn
          draw={(m, el) =>
            m.hours(el, {
              data: WEEK,
              days: DAYS,
              hourName,
              rate: (v) => `${(v * 9.2 + 0.6).toFixed(1)}%`,
              play: true,
              intensity: 0.9,
              onRead: (t) => {
                if (read.current) read.current.textContent = `${t} engagement`;
              },
            })
          }
        />
      </div>
      <Chip icon="clock" tone="b">
        <span ref={read} aria-hidden="true">
          Thu 8 AM
        </span>
      </Chip>
    </Pan>
  );
}

const PARTS = [
  "We stopped selling our most popular coffee.\n\nSales went up. Here’s why:",
  "People bought it because it was first on the page, not because they liked it. Most of them never came back.",
  "Now the first thing you see is a question: how do you make your coffee? Most people pick in 10 seconds, and stay.",
];
export function Thread() {
  return (
    <Pan className="fst">
      <div className="th">
        {PARTS.map((p) => (
          <Sample key={p} text={p}>
            <Blocks part={[...p].length / 280} of={24}>
              {[...p].length} / 280
            </Blocks>
          </Sample>
        ))}
      </div>
    </Pan>
  );
}

const TRIES: [IconName, string, "" | "r" | "g"][] = [
  ["send", "Part 1 is live", ""],
  ["x", "X is down for part 2", "r"],
  ["clock", "Waiting 1 minute", ""],
  ["retry", "Trying part 2 again", ""],
  ["check", "Thread is live", "g"],
];
const TRY_AT = [250, 900, 1500, 2000, 2700];
export function Retry() {
  const row = useRef<HTMLDivElement>(null);
  const [lit] = useSteps(row, TRY_AT);
  return (
    <Pan className="fst">
      <div className="retry">
        <div className="tl" ref={row}>
          {TRIES.map(([icon, text, tone], i) => (
            <div key={text} className="contents">
              {i ? <u className="on" /> : null}
              <Chip icon={icon} tone={tone} off={i >= lit}>
                {text}
              </Chip>
            </div>
          ))}
        </div>
        <div className="fig">
          <Hairline name="padlock" walk="loop" />
        </div>
      </div>
    </Pan>
  );
}

const USES: { title: string; line: string; figure: FigureName; icon: IconName; tag: string; text: string }[] = [
  { title: "You wrote a blog post. Tell people.", line: "Add your blog’s feed. Every new article becomes a draft, or goes straight into your queue.", figure: "dish", icon: "rss", tag: "New in your feed", text: "New on the blog: why your coffee tastes bitter, and the 10-second fix.\n\nnorthwind.dev/bitter" },
  { title: "Your best post deserves a second round", line: "Most followers missed it the first time. Pick a post that did well and how often it comes back.", figure: "turntable", icon: "loop", tag: "Back every 8 weeks", text: "Your coffee isn’t bad. Your water is.\n\nTry it once with filtered water." },
  { title: "Get a yes without the email chain", line: "Send your client one link. They read the week and approve it or ask for a change. No account needed.", figure: "branches", icon: "check", tag: "Approved", text: "We asked 200 regulars what they drink before 9.\n\nHere’s what they said:" },
  { title: "Already have a spreadsheet? Bring it.", line: "Upload your dates and texts as a CSV. Every row is checked first, then lands on your calendar.", figure: "drawer", icon: "cal", tag: "48 posts scheduled", text: "A good grinder matters more than a good machine.\n\nSpend the money there first." },
];
export function UseCases() {
  const [on, setOn] = useState(0);
  const list = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const items = [...(list.current?.children ?? [])];
    // The one crossing the middle of the screen is the one you're reading.
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && setOn(items.indexOf(e.target))), { rootMargin: "-45% 0px -50% 0px" });
    items.forEach((x) => io.observe(x));
    return () => io.disconnect();
  }, []);
  return (
    <div className="use">
      <div className="stk">
        <h2>For the weeks you have no time to post.</h2>
        <ol>
          {USES.map((u, i) => (
            <li key={u.title} className={i === on ? "on" : ""}>
              <a href={`#use-${i}`}>{u.title}</a>
            </li>
          ))}
        </ol>
      </div>
      <div ref={list}>
        {USES.map((u, i) => (
          <article key={u.title} id={`use-${i}`}>
            <h3>{u.title}</h3>
            <p>{u.line}</p>
            <Pan>
              <div className="fig">
                <Hairline name={u.figure} walk="loop" />
              </div>
              <div className="out">
                <Chip icon={u.icon} tone="b">
                  {u.tag}
                </Chip>
                <Sample text={u.text} />
              </div>
            </Pan>
          </article>
        ))}
      </div>
    </div>
  );
}

const samples = (app: string): [name: string, code: string][] => [
  ["One post", `curl ${app}/api/v1/posts \\\n  -H "Authorization: Bearer $XC_KEY" \\\n  -H "Content-Type: application/json" \\\n  -d '{\n    "channel_ids": ["'$X_ACCOUNT'"],\n    "text": "Exports now take 2 seconds.",\n    "mode": "schedule",\n    "publish_at": "best"\n  }'`],
  ["A thread", `curl ${app}/api/v1/posts \\\n  -H "Authorization: Bearer $XC_KEY" \\\n  -H "Content-Type: application/json" \\\n  -d '{\n    "channel_ids": ["'$X_ACCOUNT'"],\n    "text": "We deleted 60% of our onboarding.",\n    "thread": [\n      { "text": "First to go: the 6-step tour." }\n    ],\n    "mode": "queue"\n  }'`],
  ["Claude Code", `claude mcp add --transport http xcalibruh \\\n  ${app}/api/mcp \\\n  --header "Authorization: Bearer $XC_KEY"\n\n# then just ask\nclaude "Plan next week's posts on X as drafts"`],
  ["Any MCP client", `{\n  "mcpServers": {\n    "xcalibruh": {\n      "url": "${app}/api/mcp",\n      "headers": {\n        "Authorization": "Bearer xcb_..."\n      }\n    }\n  }\n}`],
];
const DONE = ["Request accepted", "Slot picked: Thu 8 AM", "Posted to X", "Webhook delivered"];
const DONE_AT = [300, 700, 1300, 1700];
export function Code({ app }: { app: string }) {
  const [on, setOn] = useState(0);
  const done = useRef<HTMLDivElement>(null);
  const [lit, again] = useSteps(done, DONE_AT);
  const all = samples(app);
  const code = all[on]![1];
  return (
    <div className="ide">
      <div className="lt" role="tablist" aria-label="Ways to connect">
        {all.map(([name], i) => (
          <button
            key={name}
            type="button"
            role="tab"
            aria-selected={i === on}
            onClick={() => {
              setOn(i);
              again();
            }}
          >
            {name}
          </button>
        ))}
      </div>
      <pre tabIndex={0}>
        <span aria-hidden="true">
          {code
            .split("\n")
            .map((_, i) => i + 1)
            .join("\n")}
        </span>
        <code>
          {code.split(/("[^"\n]*")/).map((s, i) =>
            i % 2 ? (
              <span key={i} className="sr">
                {s}
              </span>
            ) : (
              s.split(/\b(curl|claude)\b/).map((w, k) => (k % 2 ? <span key={k} className="kw">{w}</span> : w))
            ),
          )}
        </code>
      </pre>
      <div className="done" ref={done}>
        {DONE.map((t, i) => (
          <span key={t} className={i >= lit ? "off" : ""}>
            <i>
              <Icon name="check" />
            </i>
            {t}
          </span>
        ))}
      </div>
    </div>
  );
}

export type PlanView = { id: string; name: string; month: number; year: number; line: string; cubes: 1 | 3 | 10; has: string[] };
export function Plans({ plans, days }: { plans: PlanView[]; days: number }) {
  const [yearly, setYearly] = useState(false);
  return (
    <>
      <div className="two one">
        <h2>Flat pricing. Unlimited posts.</h2>
        <div className="per" role="radiogroup" aria-label="Billing period">
          {["Monthly", "Yearly, 20% off"].map((t, i) => (
            <button key={t} type="button" role="radio" aria-checked={yearly === !!i} onClick={() => setYearly(!!i)}>
              {t}
            </button>
          ))}
        </div>
      </div>
      <div className="pr">
        {plans.map((p) => (
          <PlanCell key={p.id} p={p} yearly={yearly} days={days} star={p.id === "pro"} />
        ))}
      </div>
    </>
  );
}

function PlanCell({ p, yearly, days, star }: { p: PlanView; yearly: boolean; days: number; star: boolean }) {
  const cubes = useRef<{ hover(on: boolean): void }>(null);
  return (
    <div onPointerEnter={() => cubes.current?.hover(true)} onPointerLeave={() => cubes.current?.hover(false)}>
      <div className="fig" data-n={p.cubes}>
        <Drawn
          draw={(m, el) => {
            const f = m.blocks(el, { count: p.cubes, intensity: 0.75 });
            cubes.current = f.engine;
            return f;
          }}
        />
      </div>
      <h3>{p.name}</h3>
      <div className="n">${yearly ? p.year / 12 : p.month}</div>
      <p className="mut">
        a month{yearly ? `, $${p.year} billed yearly` : ""}. {p.line}
      </p>
      <ul>
        {p.has.map((l) => (
          <li key={l}>
            <Icon name="check" />
            {l}
          </li>
        ))}
      </ul>
      <a className={`btn ${star ? "k" : ""}`} href="/signup">
        Start free for {days} days
      </a>
    </div>
  );
}

/** The last step: the sword comes out of the stone, then sign-up opens. */
export function Final() {
  const router = useRouter();
  const sword = useRef<Sword>(null);
  const sky = useRef<Field>(null);
  const area = useRef<HTMLElement>(null);
  const pull = () => {
    if (still() || !sword.current) return router.push("/signup");
    sword.current.pull(true);
    const a = area.current!.querySelector(".fig")!.getBoundingClientRect();
    const b = area.current!.getBoundingClientRect();
    sky.current?.pulse(a.left - b.left + a.width / 2, a.top - b.top + a.height * 0.7, 1100);
    setTimeout(() => router.push("/signup"), 850);
  };
  return (
    <section ref={area} className="fin" data-field="">
      <PixelField kind="white" onReady={(f) => { sky.current = f; }} />
      <div className="in">
        <div>
          <h2>Your next post is one message away.</h2>
          <p>Connect X, tell your AI what to say, and see it land on your calendar.</p>
          <a
            className="btn w"
            href="/signup"
            onClick={(e) => {
              if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
              e.preventDefault();
              pull();
            }}
          >
            Start free
          </a>
        </div>
        <div className="fig">
          <Drawn
            white
            draw={(m, el) => {
              const f = m.FIGURES.excalibur(el, { intensity: 1 });
              sword.current = f.engine;
              return f;
            }}
            onClick={pull}
          />
        </div>
      </div>
    </section>
  );
}
