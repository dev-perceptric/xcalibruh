"use client";

import { useEffect, useRef, useState } from "react";
import { decode, dissolve, globe, onView, run, still, type Field } from "@/lib/pixels";
import type { Sword } from "@/vendor/hairline";
import { PixelField } from "../PixelField";
import { ChatDemo } from "./ChatDemo";
import { Drawn, Icon, PATHS, type IconName } from "./parts";

// The top of the homepage, and the drawing of what happens after you ask. A request leaves the sword, takes one of three routes and lands on the globe, over and over.
// The drawing is one SVG with a wide and a tall layout; the sword and the globe are placed over it.

const ROUTES: [IconName, string, string, string][] = [
  ["send", "Post now", "Live in seconds", "Publishing now"],
  ["clock", "Schedule it", "Any day, any hour", "Slot: Thu 8 AM"],
  ["list", "Thread it", "Every part in order", "Split in 5 parts"],
];
// Each step starts on the moment that causes it: the wave leaves, the card takes the post, the globe receives it, and a
// landed post rests a while before the next one leaves.
const BEATS = [["go", 0], ["card", 900], ["out", 1450], ["land", 2350], ["next", 3850]] as const;
type Beat = (typeof BEATS)[number][0];

const box = (x: number, y: number, w: number, h: number, r: number, k: string) => `<path class="${k}" d="M${x + r} ${y}h${w - 2 * r}l${r} ${r}v${h - 2 * r}l${-r} ${r}h${-(w - 2 * r)}l${-r} ${-r}v${-(h - 2 * r)}z"/>`;
const icon = (n: IconName, x: number, y: number, s: number) => `<svg x="${x}" y="${y}" width="${s}" height="${s}" viewBox="0 0 24 24"><path class="ic" d="${PATHS[n]}"/></svg>`;
const pill = (x: number, y: number, w: number, s: string) => `<rect x="${x}" y="${y}" width="${w}" height="40" rx="20" fill="#fff" stroke="#dcd9d7"/><text x="${x + w / 2}" y="${y + 25}" text-anchor="middle">${s}</text>`;
const card = (x: number, y: number, i: number) => {
  const [n, title, line] = ROUTES[i]!;
  return `<g class="c" data-i="${i}">${box(x, y, 288, 80, 9, "bx")}${box(x + 6, y + 6, 68, 68, 6, "sq")}${icon(n, x + 25, y + 25, 30)}<text class="s" x="${x + 90}" y="${y + 38}">${title}</text><text class="m" x="${x + 90}" y="${y + 60}">${line}</text></g>`;
};
const status = (x: number, y: number, w: number, lines: number[]) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${lines.length * 41 + 10}" fill="#dedcdb"/>${lines
    .map((j, row) => `<g class="st" data-st="${j}"><rect x="${x + 6}" y="${y + 6 + row * 41}" width="${w - 12}" height="39" fill="#f8f8f8"/><rect x="${x + 11}" y="${y + 11 + row * 41}" width="29" height="29" fill="${j ? "#266df0" : "#130f0c"}"/><g stroke="#fff" data-ic="${x + 17},${y + 17 + row * 41}">${icon("check", x + 17, y + 17 + row * 41, 17)}</g><text class="m k" x="${x + 48}" y="${y + 30 + row * 41}"></text></g>`)
    .join("")}`;

type Place = [x: number, y: number, w: number];
function layout(wide: boolean): { size: [number, number]; lines: [string, string][]; nodes: string; sword: Place; world: Place } {
  if (wide) {
    const Y = [104, 228, 352];
    const cy = 228;
    return {
      size: [1168, 420],
      lines: Y.map((y, i) => {
        const s = y > cy ? 10 : -10;
        return [`M222 ${cy}H${i === 1 ? 480 : `434L444 ${cy + s}V${y - s}L454 ${y}H480`}`, `M768 ${y}${i === 1 ? "" : `H796L806 ${y - s}V${cy + s}L816 ${cy}`}H966`];
      }),
      nodes: pill(246, cy - 20, 142, "Your chat") + status(240, 268, 188, [0, 1]) + Y.map((y, i) => card(480, y - 40, i)).join("") + pill(832, cy - 20, 100, "Publish") + pill(998, 330, 128, "Your followers"),
      sword: [-84, -28, 400],
      world: [966, 124, 192],
    };
  }
  const Y = [418, 510, 602];
  return {
    size: [360, 930],
    lines: Y.map((y) => [`M180 236V262M110 282H30L22 290V${y + 4}L30 ${y + 12}H42`, "M180 654V740"]),
    nodes: pill(109, 262, 142, "Your chat") + status(88, 314, 184, [1]) + Y.map((y, i) => card(42, y - 28, i)).join("") + pill(130, 672, 100, "Publish") + pill(116, 880, 128, "Your followers"),
    sword: [6, -10, 348],
    world: [102, 732, 156],
  };
}

export function Hero({ children }: { children: React.ReactNode }) {
  const title = useRef<HTMLHeadingElement>(null);
  useEffect(() => (title.current ? dissolve(title.current, { color: "#fdfcfc", size: 14, time: 620 }) : undefined), []);
  return (
    <section className="hero" id="home" data-field="">
      <PixelField kind="rise" />
      <div className="in px">
        <div className="hh">
          <h1 ref={title}>Post to X without leaving your chat.</h1>
          <div className="late">{children}</div>
        </div>
        <ChatDemo />
      </div>
    </section>
  );
}

/** What happens to a post after it's asked for. */
export function Route() {
  const stage = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const swordBox = useRef<HTMLDivElement>(null);
  const world = useRef<HTMLCanvasElement>(null);
  const sword = useRef<Sword>(null);
  const sky = useRef<Field>(null);

  useEffect(() => {
    const el = svg.current!;
    const area = stage.current!;
    // Kept here, because the refs are already empty when the page is left and the last resize still arrives.
    const stone = swordBox.current!;
    const earth = world.current!;
    const ball = globe(earth);
    const all = <T extends Element>(s: string) => [...el.querySelectorAll<T>(s)];
    let wide: boolean | null = null;
    let act = 0;
    let t = 0;
    let phase: Beat | "" = "";
    let seen = true;
    let dots: SVGRectElement[] = [];
    let legs: SVGPathElement[] = [];
    const typing: ((() => void) | undefined)[] = [];
    const say = (j: number, text: string) => {
      const g = el.querySelector<SVGGElement>(`[data-st="${j}"]`);
      if (!g) return;
      typing[j]?.();
      g.style.opacity = text ? "1" : "0.35";
      const line = g.querySelector("text")!;
      if (text) typing[j] = decode(line, text);
      else line.textContent = "";
    };
    const take = () => {
      el.querySelector(`.c[data-i="${act}"]`)?.classList.add("on");
      say(1, ROUTES[act]![3]);
      const g = el.querySelector<SVGGElement>('[data-st="1"] [data-ic]');
      const [x, y] = g?.dataset.ic?.split(",").map(Number) ?? [];
      if (g) g.innerHTML = icon(ROUTES[act]![0], x!, y!, 17);
    };
    const start = (i: number) => {
      act = i;
      t = 0;
      phase = "";
      for (const w of all<SVGPathElement>(".w")) {
        const on = Number(w.dataset.w) === i;
        w.classList.toggle("on", on);
        if (on) w.parentNode!.append(w);
      }
      legs = all<SVGPathElement>(`.w[data-w="${i}"]`);
      all(".c").forEach((c) => c.classList.remove("on"));
      dots.forEach((d) => (d.style.opacity = "0"));
      say(0, still() ? "Got your post" : "");
      say(1, "");
      if (still()) take();
    };
    const lay = () => {
      if (!area.isConnected) return;
      const now = area.clientWidth > 640;
      if (now === wide) return;
      wide = now;
      const { size, lines, nodes, sword: s, world: g } = layout(now);
      el.setAttribute("viewBox", `0 0 ${size[0]} ${size[1]}`);
      for (const [node, p] of [[stone, s], [earth, g]] as const) Object.assign(node.style, { left: `${(p[0] / size[0]) * 100}%`, top: `${(p[1] / size[1]) * 100}%`, width: `${(p[2] / size[0]) * 100}%` });
      el.innerHTML = `<g>${lines.map((l, i) => `<path class="w" data-w="${i}" d="${l[0]}"/><path class="w" data-w="${i}" d="${l[1]}"/>`).join("")}</g><g class="pk">${'<rect width="6" height="6"/>'.repeat(7)}</g>${nodes}`;
      dots = all<SVGRectElement>(".pk rect");
      start(act);
    };
    const ride = (path: SVGPathElement, p: number) => {
      const n = path.getTotalLength();
      dots.forEach((d, k) => {
        const s = p * n - k * 9;
        d.style.opacity = s > 0 && s < n ? String(1 - k * 0.13) : "0";
        if (s <= 0) return;
        const q = path.getPointAtLength(s);
        d.setAttribute("x", String(Math.round(q.x / 3) * 3 - 3));
        d.setAttribute("y", String(Math.round(q.y / 3) * 3 - 3));
      });
    };
    const enter: Record<Beat, () => void> = {
      go: () => {
        sword.current?.pulse();
        say(0, "Got your post");
      },
      card: take,
      out: () => {},
      land: () => {
        ball.pulse();
        const a = earth.getBoundingClientRect();
        const b = area.closest("[data-field]")!.getBoundingClientRect();
        sky.current?.pulse(a.left - b.left + a.width / 2, a.top - b.top + a.height / 2);
      },
      next: () => start((act + 1) % ROUTES.length),
    };
    const seenSize = new ResizeObserver(lay);
    seenSize.observe(area);
    lay();
    const off = onView(area, (on) => {
      seen = on;
    });
    const stop = still()
      ? () => {}
      : run((_, dt) => {
          if (!seen) return;
          t += dt;
          const beat = BEATS.findLast((b) => t >= b[1])![0];
          if (beat !== phase) {
            phase = beat;
            enter[beat]();
            if (beat === "next") return;
          }
          if (phase === "go") ride(legs[0]!, t / 900);
          else if (phase === "out") ride(legs[1]!, (t - 1450) / 900);
          else dots.forEach((d) => (d.style.opacity = "0"));
        });
    const pick = (e: MouseEvent) => {
      const g = (e.target as Element).closest<SVGGElement>("[data-i]");
      if (g) start(Number(g.dataset.i));
    };
    el.addEventListener("click", pick);
    return () => {
      el.removeEventListener("click", pick);
      seenSize.disconnect();
      off();
      stop();
      typing.forEach((x) => x?.());
      ball.destroy();
    };
  }, []);

  return (
    <div className="route" data-field="">
      <PixelField kind="rise" onReady={(f) => { sky.current = f; }} />
      <div className="in">
        <div className="stage" ref={stage}>
          <svg ref={svg} className="wires" role="img" aria-label="What you ask goes to Xcalibruh, which posts it now, schedules it or splits it into a thread, then publishes it to your X account" />
          <div className="fig sword" ref={swordBox}>
            <Drawn
              draw={(m, el) => {
                const f = m.FIGURES.excalibur(el, { intensity: 0.75 });
                sword.current = f.engine;
                return f;
              }}
              onClick={() => sword.current?.pull()}
            />
          </div>
          <canvas className="globe" ref={world} aria-hidden="true" />
        </div>
      </div>
    </div>
  );
}

/** The address an agent connects to, with a copy button. */
export function CopyLine({ value }: { value: string }) {
  const [copied, setCopied] = useState(false);
  const copy = () =>
    void navigator.clipboard?.writeText(value).then(
      () => {
        setCopied(true);
        setTimeout(() => setCopied(false), 1600);
      },
      () => {
        /* no clipboard here: the address can be selected */
      },
    );
  return (
    <div className="ins">
      <span className="lab">MCP</span>
      <code>{value}</code>
      <button type="button" className="cp" aria-label={copied ? "Copied" : "Copy the MCP address"} onClick={copy}>
        <Icon name={copied ? "check" : "copy"} />
      </button>
    </div>
  );
}
