import { day, type Post } from "@/lib/blog";
import type { Card } from "./PostCards";

/** What a card shows of a post. */
export const cardOf = (p: Post): Card => ({ slug: p.slug, title: p.title, description: p.description, cover: p.cover, date: p.published, day: day(p.published), minutes: p.minutes, tools: p.tools.length });
