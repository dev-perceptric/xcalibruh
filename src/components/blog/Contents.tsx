"use client";

import { useEffect, useState } from "react";
import type { Heading } from "@/lib/blog";

/** The list of a post's sections. The one being read is marked. On a phone it folds away. */
export function Contents({ headings, children }: { headings: Heading[]; children?: React.ReactNode }) {
  const [on, setOn] = useState("");
  useEffect(() => {
    const els = headings.map((h) => document.getElementById(h.id)).filter((e) => e !== null);
    let frame = 0;
    const read = () => {
      frame = 0;
      setOn(els.findLast((e) => e.getBoundingClientRect().top < 140)?.id ?? "");
    };
    const later = () => {
      frame ||= requestAnimationFrame(read);
    };
    later();
    addEventListener("scroll", later, { passive: true });
    return () => {
      removeEventListener("scroll", later);
      cancelAnimationFrame(frame);
    };
  }, [headings]);
  const list = (
    <nav aria-label="On this page">
      <ol>
        {headings.map((h) => (
          <li key={h.id} className={h.sub ? "sub" : ""}>
            <a href={`#${h.id}`} aria-current={on === h.id ? "true" : undefined}>
              {h.text}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
  return (
    <aside className="bl-toc">
      <div className="bl-stick">
        <p className="bl-lab">On this page</p>
        {list}
        {children}
      </div>
      <details className="bl-fold">
        <summary>On this page</summary>
        {list}
      </details>
    </aside>
  );
}
