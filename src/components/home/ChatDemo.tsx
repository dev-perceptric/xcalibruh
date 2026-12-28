"use client";

import { useEffect, useRef, useState } from "react";
import { onView, run, still } from "@/lib/pixels";
import { ToolLogo } from "../ToolLogo";
import { Chip, Icon, Sample, type IconName } from "./parts";

// The demo at the top of the homepage: someone asks Claude or ChatGPT, and the post lands in Xcalibruh beside it. Every
// ask is one the MCP server takes today (src/lib/api/mcp.ts). The page opens on a finished chat, so it reads at once and
// without JavaScript; then the others play, one round, until someone picks one or pauses it.

const APPS = ["Claude", "ChatGPT"] as const;
type App = (typeof APPS)[number];

type Ask = { name: string; ask: string; calls: string[]; answer: string; where: string; land: number; show: (lit: number) => React.ReactNode };
const POST = "Open this Sunday from 8.\n\nThe first coffee is on us.";
const WEEK: [day: string, time: string, text: string][] = [
  ["Mon", "8:00 AM", "Why we roast on Mondays"],
  ["Tue", "12:30 PM", "Your coffee isn’t bad. Your water is."],
  ["Wed", "8:00 AM", "What 1 bag costs us, line by line"],
  ["Thu", "5:00 PM", "The grinder we’d buy again"],
  ["Fri", "9:00 AM", "Weekend hours, and a small surprise"],
];
const TOP: [text: string, likes: number][] = [
  ["Your coffee isn’t bad. Your water is.", 412],
  ["What 1 bag costs us, line by line", 138],
  ["New beans are in", 41],
];
const off = (on: boolean) => (on ? "" : "off");

const ASKS: Ask[] = [
  {
    name: "Post something",
    ask: "Post on X tomorrow at 9: we’re open this Sunday from 8, and the first coffee is on us.",
    calls: ["Create posts"],
    answer: "Done. It goes out tomorrow at 9:00 AM. Tell me if you want to change a word.",
    where: "Your post",
    land: 3,
    show: (lit) => (
      <>
        <div className={off(lit > 0)}>
          <Sample text={POST} />
        </div>
        <div className="steps">
          {(
            [
              ["check", `${[...POST].length} of 280 characters`, ""],
              ["clock", "Tomorrow, 9:00 AM", "b"],
              ["send", "Goes out by itself", ""],
            ] as [IconName, string, "" | "b"][]
          ).map(([icon, text, tone], i) => (
            <Chip key={text} icon={icon} tone={tone} off={lit <= i}>
              {text}
            </Chip>
          ))}
        </div>
      </>
    ),
  },
  {
    name: "Fill my week",
    ask: "Here are my notes from this week. Turn them into 5 posts for X and spread them over next week.",
    calls: ["Get analytics", "Create posts"],
    answer: "Next week is full: 5 posts, Monday to Friday, at the hours your posts do best. Move or change any of them in your calendar.",
    where: "Your next week",
    land: 5,
    show: (lit) => (
      <ul className="wks">
        {WEEK.map(([day, time, text], i) => (
          <li key={day} className={off(lit > i)}>
            <b>{day}</b>
            <span>
              <i>{time}</i>
              {text}
            </span>
          </li>
        ))}
      </ul>
    ),
  },
  {
    name: "Repeat what worked",
    ask: "Which post did best this month? Write another one like it and save it as a draft.",
    calls: ["Get analytics", "Create posts"],
    answer: "Your water tip, by a lot: 3 times the next one. I wrote a new tip in the same style and saved it as a draft for you to check.",
    where: "Your best posts",
    land: 4,
    show: (lit) => (
      <>
        <ul className="top3">
          {TOP.map(([text, n], i) => (
            <li key={text} className={off(lit > i)}>
              <span>{text}</span>
              <i>
                <u style={{ width: `${(n / TOP[0]![1]) * 100}%` }} />
              </i>
              <em>{n}</em>
            </li>
          ))}
        </ul>
        <div className={`new ${off(lit > 3)}`}>
          <Chip icon="pen" tone="b">
            New draft
          </Chip>
          <Sample text={"Your grinder isn’t broken. It’s dirty.\n\nBrush it out once a week."} />
        </div>
      </>
    ),
  },
];

// When each part of a chat happens, in milliseconds. The ask is typed first, whatever its length.
const TYPED = 1700;
const SENT = TYPED + 350;
const CALL = 700;
const LAND = 260;
const REST = 5200;
const callAt = (i: number) => SENT + 500 + i * CALL;
const landAt = (a: Ask) => callAt(a.calls.length);
const answerAt = (a: Ask) => landAt(a) + a.land * LAND + 200;
const ENDED = 1e9;

export function ChatDemo() {
  const [app, setApp] = useState<App>("Claude");
  const [on, setOn] = useState(0);
  const [t, setT] = useState(ENDED);
  const [playing, setPlaying] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const seen = useRef(false);
  const clock = useRef(0);
  // How many more chats play by themselves. Picking one yourself ends the round.
  const more = useRef(ASKS.length);
  const at = useRef(0);

  useEffect(() => {
    const stop = onView(box.current!, (v) => {
      seen.current = v;
    });
    // Time to read the finished chat before the next one starts.
    const wait = still() ? undefined : setTimeout(() => {
      clock.current = answerAt(ASKS[0]!) + 1500;
      setPlaying(true);
    }, 1500);
    return () => {
      stop();
      clearTimeout(wait);
    };
  }, []);

  useEffect(() => {
    if (!playing) return;
    return run((_, dt) => {
      if (!seen.current) return;
      clock.current += dt;
      const end = answerAt(ASKS[at.current]!);
      if (clock.current > end + REST) {
        if (more.current <= 0) {
          setPlaying(false);
          return;
        }
        more.current--;
        at.current = (at.current + 1) % ASKS.length;
        clock.current = 0;
        setOn(at.current);
      }
      // Nothing changes while a finished chat rests, so nothing is drawn.
      setT(clock.current > end ? ENDED : clock.current);
    });
  }, [playing]);

  const play = (i: number) => {
    at.current = i;
    more.current = 0;
    setOn(i);
    if (still()) return setT(ENDED);
    clock.current = 0;
    setT(0);
    setPlaying(true);
  };
  const toggle = () => {
    if (playing) return setPlaying(false);
    if (t === ENDED) return play(on);
    setPlaying(true);
  };

  const a = ASKS[on]!;
  const typing = t < SENT;
  const chars = [...a.ask];
  const typed = typing ? chars.slice(0, Math.ceil((Math.min(t, TYPED) / TYPED) * chars.length)).join("") : "";
  const lit = Math.max(0, Math.min(a.land, Math.floor((t - landAt(a)) / LAND) + 1));
  return (
    <div className="demo" ref={box}>
      <div className="dbar">
        <div className="per" role="group" aria-label="App">
          {APPS.map((x) => (
            <button key={x} type="button" aria-pressed={x === app} onClick={() => setApp(x)}>
              <ToolLogo name={x} />
              {x}
            </button>
          ))}
        </div>
        <div className="asks" role="group" aria-label="What to ask">
          {ASKS.map((x, i) => (
            <button key={x.name} type="button" aria-pressed={i === on} onClick={() => play(i)}>
              {x.name}
            </button>
          ))}
        </div>
        <button type="button" className="cp" aria-label={playing ? "Pause the demo" : "Play the demo"} title={playing ? "Pause" : "Play"} onClick={toggle}>
          <Icon name={playing ? "pause" : "play"} />
        </button>
      </div>
      <div className="dwin">
        <div className={`chat ${app === "Claude" ? "cl" : ""}`}>
          <div className="msgs">
            <p className={`me ${off(!typing)}`}>{a.ask}</p>
            <div className="ai">
              <span className={`face ${off(t >= SENT + 200)}`}>
                <ToolLogo name={app} />
              </span>
              <div>
                {a.calls.map((c, i) => (
                  <div key={c} className={`call ${off(t >= callAt(i))}`}>
                    <Icon name={t >= callAt(i + 1) ? "check" : "clock"} />
                    <b>Xcalibruh</b>
                    {c}
                  </div>
                ))}
                <p className={off(t >= answerAt(a))}>{a.answer}</p>
              </div>
            </div>
          </div>
          <div className="box" aria-hidden="true">
            {typing ? (
              <span>
                {typed}
                <i />
              </span>
            ) : (
              <span className="mut">Message {app}</span>
            )}
            <b className={typed ? "on" : ""}>
              <Icon name="up" />
            </b>
          </div>
        </div>
        <div className="lands">
          <div className="lh">
            <span>{a.where}</span>
            <span className="mut">in Xcalibruh</span>
          </div>
          <div className="lb">{a.show(lit)}</div>
        </div>
      </div>
    </div>
  );
}
