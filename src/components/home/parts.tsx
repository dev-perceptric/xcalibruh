"use client";

import { useEffect, useRef, useState } from "react";
import type * as Figures from "../hairlineFigures";
import { dissolve, onView } from "@/lib/pixels";
import { PixelField } from "../PixelField";

// What the homepage's sections are built from: icons with square ends, chips, sample posts, meters made of blocks, gray
// panels with a field of marks, and figures that need data of their own.

export const PATHS = {
  send: "M4 12l16-8-6 16-3-7z", list: "M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01", key: "M4 8h8v8H4zM12 12h8v4M16 12v3", check: "M5 12.5l4.5 4.5L19 7.5", x: "M6 6l12 12M18 6L6 18",
  clock: "M12 7v5l3 2M8 3h8l5 5v8l-5 5H8l-5-5V8z", down: "M6 9l6 6 6-6", retry: "M19 12v5h-14v-10h12M14 3l4 4-4 4", rss: "M5 19h.01M5 12h3l4 4v3M5 5h6l8 8v6", loop: "M4 12V7h13M14 4l3 3-3 3M20 12v5H7M10 20l-3-3 3-3",
  link: "M10 14l4-4M9 11l-4 4 4 4 4-4M15 13l4-4-4-4-4 4", pen: "M4 20l1-5L16 4l4 4L9 19z", copy: "M8 8h12v12H8zM4 16V4h12", pic: "M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4M15 9h.01", cal: "M4 6h16v14H4zM4 10h16M8 3v4M16 3v4",
  up: "M12 20V5M6 11l6-6 6 6", play: "M8 5l11 7-11 7z", pause: "M9 6v12M15 6v12", eye: "M2 12l5-5h10l5 5-5 5H7zM12 11v2",
} as const;
export type IconName = keyof typeof PATHS;

export function Icon({ name }: { name: IconName }) {
  return (
    <svg className="i" viewBox="0 0 24 24" aria-hidden="true">
      <path d={PATHS[name]} />
    </svg>
  );
}

/** A square with an icon (or a logo) and a mono word. `tone`: b blue, r red, g green; ink without one. */
export function Chip({ icon, tone = "", off = false, children }: { icon: IconName | React.ReactElement; tone?: "" | "b" | "r" | "g"; off?: boolean; children: React.ReactNode }) {
  return (
    <span className={`chip ${tone} ${off ? "off" : ""}`}>
      <i>
        {typeof icon === "string" ? <Icon name={icon} /> : icon}
      </i>
      {children}
    </span>
  );
}

/** A sample post, from a made-up account. */
export function Sample({ text, children }: { text: string; children?: React.ReactNode }) {
  return (
    <div className="tw">
      <header>
        <span className="av" />
        <b>Northwind</b>
        <span className="mut">@northwind_demo</span>
      </header>
      {text.split(/(\b[\w-]+\.(?:com|dev)\/\S*)/).map((s, i) => (i % 2 ? <span key={i} className="text-signal-ink">{s}</span> : s))}
      {children}
    </div>
  );
}

/** A row of blocks with a label: how full a post is. */
export function Blocks({ part, of, children }: { part: number; of: number; children: React.ReactNode }) {
  const on = Math.min(of, Math.ceil(part * of));
  return (
    <div className="bm">
      {Array.from({ length: of }, (_, i) => (
        <i key={i} className={i < on ? "on" : ""} />
      ))}
      <span>{children}</span>
    </div>
  );
}

/** A gray panel. It clears block by block the first time it scrolls into view. */
export function Pan({ className = "", id, role, children }: { className?: string; id?: string; role?: string; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || el.getBoundingClientRect().top < innerHeight) return;
    let clear: (() => void) | undefined;
    const stop = onView(el, (on) => {
      if (!on || clear) return;
      clear = dissolve(el, { color: getComputedStyle(el).backgroundColor });
      stop();
    });
    return () => {
      stop();
      clear?.();
    };
  }, []);
  return (
    <div ref={ref} id={id} role={role} data-field="" className={`pan ${className}`}>
      <PixelField kind="pan" />
      {children}
    </div>
  );
}

/** A figure that needs data, or whose engine the page drives. `draw` makes it once the file with the figures is in. `white` is for the blue. */
export function Drawn<T extends { destroy(): void }>({ draw, onClick, white = false }: { draw: (m: typeof Figures, el: HTMLElement) => T; onClick?: () => void; white?: boolean }) {
  const box = useRef<HTMLDivElement>(null);
  const make = useRef(draw);
  useEffect(() => {
    let figure: T | undefined;
    let live = true;
    import("../hairlineFigures").then(
      (m) => {
        const el = box.current;
        if (!live || !el) return;
        figure = make.current(m, el);
        el.removeAttribute("tabindex");
      },
      () => {
        /* the drawing didn't load: the words beside it still say everything */
      },
    );
    return () => {
      live = false;
      figure?.destroy();
    };
  }, []);
  // A picture beside words that say the same, so screen readers and the Tab key skip it, clicks included.
  return (
    <div aria-hidden="true" onClick={onClick} className={`hl aspect-[5/4] w-full ${white ? "hl-white" : ""}`}>
      <div ref={box} className="size-full" />
    </div>
  );
}

/** Lights the steps of a row one after another when it comes into view. Returns how many are lit; all of them until it
 *  plays, so nothing is hidden without JavaScript. `again` plays it once more. */
export function useSteps(ref: React.RefObject<HTMLElement | null>, times: readonly number[]) {
  const [lit, setLit] = useState(times.length);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const at = useRef(times);
  const play = () => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    timers.current.forEach(clearTimeout);
    setLit(0);
    timers.current = at.current.map((ms, i) => setTimeout(() => setLit(i + 1), ms));
  };
  const first = useRef(play);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let done = false;
    const stop = onView(el, (on) => {
      if (!on || done) return;
      done = true;
      first.current();
    });
    return () => {
      stop();
      timers.current.forEach(clearTimeout);
    };
  }, [ref]);
  return [lit, play] as const;
}
