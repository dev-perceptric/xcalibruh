// The sitemap's pages. They prove: every address is on the public address, every page exists, and each one opens signed out.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { SITE_PAGES, siteUrls } from "../src/lib/sitePages";

const SRC = join(import.meta.dirname, "../src");

test("every address is on the public address", () => {
  assert.deepEqual(siteUrls("https://xcalibruh.com"), ["https://xcalibruh.com/", "https://xcalibruh.com/blog", "https://xcalibruh.com/privacy", "https://xcalibruh.com/terms"]);
  assert.equal(siteUrls("https://xcalibruh.com", ["a-post"]).at(-1), "https://xcalibruh.com/blog/a-post");
});

test("every page exists and opens signed out", () => {
  const proxy = readFileSync(join(SRC, "proxy.ts"), "utf8");
  for (const path of SITE_PAGES) {
    assert.ok(existsSync(join(SRC, "app", path, "page.tsx")), path);
    assert.ok(proxy.includes(`path === "${path}"`) || proxy.includes(`"${path}",`), path);
  }
});
