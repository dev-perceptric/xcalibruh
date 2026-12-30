// The pages search engines may list: open signed out, with something to read. Pure, so tests/sitePages.test.ts runs it.
export const SITE_PAGES = ["/", "/blog", "/privacy", "/terms"] as const;

/** `posts`: the slugs of the blog's posts. */
export const siteUrls = (origin: string, posts: string[] = []) => [...SITE_PAGES, ...posts.map((s) => `/blog/${s}`)].map((path) => new URL(path, origin).href);
