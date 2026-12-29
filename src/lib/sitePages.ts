// The pages search engines may list: open signed out, with something to read. Pure, so tests/sitePages.test.ts runs it.
export const SITE_PAGES = ["/", "/privacy", "/terms"] as const;

export const siteUrls = (origin: string) => SITE_PAGES.map((path) => new URL(path, origin).href);
