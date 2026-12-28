"use client";

import { useEffect, useRef, useState } from "react";
import { Chip, Icon, Sample, type IconName } from "./parts";

// A week of the real calendar (CalendarView.tsx) with made-up posts, to try before signing up: open a post, drag it to
// another slot, approve one. Nothing is sent or saved. Without a mouse, open a post and press a free slot.

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const LONG = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const TIMES = ["8 AM", "10 AM", "12 PM", "2 PM", "5 PM"];
/** Now is Wednesday morning: what's before it went out, and a post can't move there. */
const NOW = [2, 1] as const;
const past = (d: number, h: number) => d < NOW[0] || (d === NOW[0] && h < NOW[1]);

type State = "published" | "scheduled" | "review" | "draft";
type Item = { id: number; day: number; hour: number; state: State; text: string };
const STATE: Record<State, { label: string; icon: IconName; tone: "" | "b" | "g"; next?: string }> = {
  published: { label: "Published", icon: "check", tone: "g" },
  scheduled: { label: "Scheduled", icon: "clock", tone: "b" },
  review: { label: "Waiting for a yes", icon: "eye", tone: "", next: "Approve" },
  draft: { label: "Draft", icon: "pen", tone: "", next: "Schedule" },
};
const START: Item[] = [
  { id: 1, day: 0, hour: 0, state: "published", text: "Why we roast on Mondays: the beans rest for 2 days, so your Wednesday cup is the best one." },
  { id: 2, day: 1, hour: 2, state: "published", text: "Your coffee isn’t bad. Your water is.\n\nTry it once with filtered water." },
  { id: 3, day: 2, hour: 1, state: "scheduled", text: "What 1 bag costs us, line by line. Beans, bag, rent, people, and what’s left at the end." },
  { id: 4, day: 3, hour: 0, state: "review", text: "We asked 200 regulars what they drink before 9.\n\nMost of you said the same thing." },
  { id: 5, day: 3, hour: 4, state: "scheduled", text: "The grinder we’d buy again. It’s not the expensive one." },
  { id: 6, day: 4, hour: 3, state: "draft", text: "Friday question: milk first or coffee first? Wrong answers only." },
  { id: 7, day: 6, hour: 0, state: "scheduled", text: "Open this Sunday from 8.\n\nThe first coffee is on us." },
];

export function CalendarDemo() {
  const [items, setItems] = useState(START);
  const [open, setOpen] = useState<number>(4);
  const [drag, setDrag] = useState<{ id: number; x: number; y: number; over: string | null } | null>(null);
  const [said, setSaid] = useState("");
  const from = useRef<{ id: number; x: number; y: number } | null>(null);
  const grid = useRef<HTMLDivElement>(null);
  const moved = useRef(false);
  const cur = items.find((i) => i.id === open)!;
  const free = (d: number, h: number) => !past(d, h) && !items.some((i) => i.day === d && i.hour === h);
  const canMove = (i: Item) => i.state !== "published";

  const move = (id: number, day: number, hour: number) => {
    if (!free(day, hour)) return;
    setItems((all) => all.map((i) => (i.id === id ? { ...i, day, hour } : i)));
    setOpen(id);
    setSaid(`Moved to ${LONG[day]}, ${TIMES[hour]}`);
  };
  const approve = () => {
    setItems((all) => all.map((i) => (i.id === open ? { ...i, state: "scheduled" } : i)));
    setSaid(`Scheduled for ${LONG[cur.day]}, ${TIMES[cur.hour]}`);
  };

  // A mouse or a pen drags. A finger scrolls the page, so there a tap opens the post and a second tap picks the slot.
  const latest = useRef(move);
  useEffect(() => {
    latest.current = move;
  });
  useEffect(() => {
    const slot = (e: PointerEvent) => document.elementsFromPoint(e.clientX, e.clientY).find((x): x is HTMLElement => x instanceof HTMLElement && !!x.dataset.slot && grid.current!.contains(x))?.dataset.slot ?? null;
    const go = (e: PointerEvent) => {
      const f = from.current;
      if (!f) return;
      const x = e.clientX - f.x;
      const y = e.clientY - f.y;
      if (!moved.current && Math.hypot(x, y) < 5) return;
      moved.current = true;
      setDrag({ id: f.id, x, y, over: slot(e) });
    };
    const drop = (e: PointerEvent) => {
      const f = from.current;
      from.current = null;
      setDrag(null);
      if (!f || !moved.current || e.type === "pointercancel") return;
      const [d, h] = (slot(e) ?? "").split("-").map(Number);
      if (d !== undefined && h !== undefined) latest.current(f.id, d, h);
    };
    addEventListener("pointermove", go);
    addEventListener("pointerup", drop);
    addEventListener("pointercancel", drop);
    return () => {
      removeEventListener("pointermove", go);
      removeEventListener("pointerup", drop);
      removeEventListener("pointercancel", drop);
    };
  }, []);

  const s = STATE[cur.state];
  return (
    <div className="cal">
      <div className="cg" ref={grid}>
        <span />
        {DAYS.map((d, i) => (
          <b key={d} className={i === NOW[0] ? "now" : ""}>
            {d}
          </b>
        ))}
        {TIMES.map((time, h) => (
          <div key={time} className="contents">
            <span className="hr">{time}</span>
            {DAYS.map((day, d) => {
              const i = items.find((x) => x.day === d && x.hour === h);
              const key = `${d}-${h}`;
              const target = free(d, h) && canMove(cur);
              return (
                <div key={day} data-slot={key} className={`slot ${past(d, h) ? "past" : ""} ${drag?.over === key && free(d, h) ? "over" : ""}`}>
                  {i ? (
                    <button
                      type="button"
                      className={`pc ${i.state} ${i.id === open ? "sel" : ""} ${drag?.id === i.id ? "drag" : ""}`}
                      style={drag?.id === i.id ? { transform: `translate(${drag.x}px, ${drag.y}px)` } : undefined}
                      aria-pressed={i.id === open}
                      aria-label={`${LONG[d]}, ${time}, ${STATE[i.state].label}: ${i.text}`}
                      onPointerDown={(e) => {
                        moved.current = false;
                        if (e.pointerType !== "touch" && e.button === 0 && canMove(i)) from.current = { id: i.id, x: e.clientX, y: e.clientY };
                      }}
                      onClick={() => {
                        if (!moved.current) setOpen(i.id);
                      }}
                    >
                      <span>
                        {time}
                        {i.state === "scheduled" ? null : <Icon name={STATE[i.state].icon} />}
                      </span>
                      <em>{i.text}</em>
                    </button>
                  ) : target ? (
                    <button type="button" className="free" aria-label={`Move the open post to ${LONG[d]}, ${time}`} onClick={() => move(open, d, h)}>
                      <span>Move here</span>
                    </button>
                  ) : null}
                </div>
              );
            })}
          </div>
        ))}
      </div>
      <div className="cs">
        <Chip icon={s.icon} tone={s.tone}>
          {s.label}
        </Chip>
        <p className="when">
          {LONG[cur.day]}, {TIMES[cur.hour]}
        </p>
        <Sample text={cur.text} />
        {s.next ? (
          <button type="button" className="btn k" onClick={approve}>
            {s.next}
          </button>
        ) : null}
        <p className="mut sml">{canMove(cur) ? "To move it, drag it or press a free slot. It’s a demo, so nothing gets posted." : "This one is already on X, so it stays where it is."}</p>
        <p className="sr-only" role="status">
          {said}
        </p>
      </div>
    </div>
  );
}
