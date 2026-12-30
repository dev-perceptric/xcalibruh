"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";

export type Card = { slug: string; title: string; description: string; cover: string; date: string; day: string; minutes: number; tools: number };

function PostCard({ p, top = false }: { p: Card; top?: boolean }) {
  return (
    <li className={top ? "bl-first" : ""}>
      <Link href={`/blog/${p.slug}`}>
        <Image src={`/blog/covers/${p.slug}.webp`} alt="" width={1200} height={630} priority={top} sizes={top ? "(max-width: 900px) 100vw, 640px" : "(max-width: 700px) 100vw, 360px"} />
        <div>
          <p className="bl-meta">
            <time dateTime={p.date}>{p.day}</time>
            <span>{p.minutes} min read</span>
          </p>
          <h2>{p.title}</h2>
          <p>{p.description}</p>
          <p className="bl-tag">{p.tools} tools</p>
        </div>
      </Link>
    </li>
  );
}

export const Cards = ({ posts }: { posts: Card[] }) => (
  <ul className="bl-cards">
    {posts.map((p) => (
      <PostCard key={p.slug} p={p} />
    ))}
  </ul>
);

const STEP = 24;

/** The blog's list: a search, the newest post on top, then the rest. */
export function PostList({ posts }: { posts: Card[] }) {
  const [q, setQ] = useState("");
  const [many, setMany] = useState(STEP);
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  const hits = posts.filter((p) => words.every((w) => `${p.title} ${p.description}`.toLowerCase().includes(w)));
  return (
    <>
      <div className="bl-tools">
        <p className="mut" aria-live="polite">
          {hits.length} {hits.length === 1 ? "guide" : "guides"}
        </p>
        <input type="search" aria-label="Search guides" placeholder="Search guides" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      {hits.length ? (
        <ul className="bl-cards">
          {hits.slice(0, many).map((p, i) => (
            <PostCard key={p.slug} p={p} top={!q && i === 0} />
          ))}
        </ul>
      ) : (
        <p className="bl-none">No guides match.</p>
      )}
      {hits.length > many ? (
        <p className="bl-more">
          <button type="button" className="btn" onClick={() => setMany(many + STEP)}>
            Show more guides
          </button>
        </p>
      ) : null}
    </>
  );
}
