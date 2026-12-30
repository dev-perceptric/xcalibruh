// Captures tools' own pages for the blog: the homepage's picture and icon, and the text of the homepage and pricing page to
// read facts and prices from. node scripts/blog/capture.mjs <list.json> <folder for text> <folder for pictures> [ids...]
// The list holds { id, home, pricing } for each tool. Look at every picture before using it.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const sharp = require("sharp");
const [listFile, TEXT, PICS, ...only] = process.argv.slice(2);
mkdirSync(TEXT, { recursive: true });
mkdirSync(PICS, { recursive: true });
const list = JSON.parse(readFileSync(listFile, "utf8")).filter((t) => !only.length || only.includes(t.id));
const ACCEPT = [
  "#onetrust-accept-btn-handler", "#CybotCookiebotDialogBodyLevelButtonLevelOptinAllowAll", "#CybotCookiebotDialogBodyButtonAccept",
  "button[data-testid='cookie-policy-manage-dialog-accept-button']", "[data-cookiebanner='accept_button']", ".cky-btn-accept", "#hs-eu-confirmation-button",
];
const WORDS = /^(accept( all)?( cookies)?|allow( all)?( cookies)?|agree|i agree|got it|ok|okay|accept and continue|allow all cookies|accept all and close)$/i;

async function tidy(page) {
  await page.addStyleTag({ content: ".osano-cm-window,.osano-cm-dialog,#onetrust-consent-sdk,#CybotCookiebotDialog,#usercentrics-root{display:none!important}" }).catch(() => {});
  for (const sel of ACCEPT) {
    const b = page.locator(sel).first();
    if (await b.isVisible().catch(() => false)) { await b.click({ timeout: 2000 }).catch(() => {}); await page.waitForTimeout(500); }
  }
  for (const b of await page.locator("button, a[role=button], [role=button]").all()) {
    const t = ((await b.innerText().catch(() => "")) || "").trim();
    if (WORDS.test(t) && (await b.isVisible().catch(() => false))) { await b.click({ timeout: 2000 }).catch(() => {}); await page.waitForTimeout(500); break; }
  }
  // Whatever still floats over the page (chat bubbles, leftover banners, promo bars stuck to the bottom) goes.
  await page.evaluate(() => {
    const kill = ["#intercom-container", ".intercom-lightweight-app", "#hubspot-messages-iframe-container", "#drift-widget-container", "#launcher", "iframe[title*='chat' i]", "iframe[id*='chat' i]", "#credential_picker_container", "#onetrust-consent-sdk", "#CybotCookiebotDialog", "[id*='cookie' i][class*='banner' i]", "[class*='cookie' i][class*='banner' i]", "#usercentrics-root", ".osano-cm-window", "#truste-consent-track"];
    kill.forEach((s) => document.querySelectorAll(s).forEach((n) => n.remove()));
    for (const n of document.querySelectorAll("body *")) {
      const cs = getComputedStyle(n);
      if (cs.position !== "fixed" && cs.position !== "sticky") continue;
      const r = n.getBoundingClientRect();
      const nav = r.top <= 1 && r.height < 140 && r.width > innerWidth * 0.8;
      // A fixed box that fills the screen is often the whole site; drop it only when it is a cookie wall.
      const big = r.width * r.height > innerWidth * innerHeight * 0.6;
      if (big && !/cookie|consent|privacy/i.test(n.innerText || "")) continue;
      if (!nav && r.width * r.height > 0) n.remove();
    }
    // Cookie notes that sit in the page itself: the smallest box with the words, grown to its own card.
    for (const n of [...document.querySelectorAll("body *")].reverse()) {
      if (!n.isConnected || !/we use cookies|cookie preferences|cookie settings|this website uses cookies/i.test(n.innerText || "")) continue;
      let box = n;
      while (box.parentElement && box.parentElement !== document.body && (box.parentElement.innerText || "").length < 900) box = box.parentElement;
      if ((box.innerText || "").length < 900) box.remove();
    }
    document.documentElement.style.overflow = "auto";
    document.body.style.overflow = "auto";
    scrollTo(0, 0);
  });
  await page.waitForTimeout(400);
}


async function open(ctx, url) {
  const page = await ctx.newPage();
  const res = await page.goto(url, { waitUntil: "domcontentloaded", timeout: 30000 });
  await page.waitForLoadState("networkidle", { timeout: 8000 }).catch(() => {});
  await page.waitForTimeout(1500);
  await page.mouse.wheel(0, 600);
  await page.waitForTimeout(600);
  await tidy(page).catch(() => {});
  return { page, status: res?.status() ?? 0 };
}
const words = (page) => page.evaluate(() => document.body.innerText.replace(/\n{3,}/g, "\n\n").slice(0, 40000));

async function one(browser, t) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: "en-US" });
  const said = [t.id];
  for (const kind of ["home", "pricing"]) {
    if (!t[kind]) continue;
    try {
      const { page, status } = await open(ctx, t[kind]);
      const text = await words(page);
      writeFileSync(join(TEXT, `${t.id}-${kind}.txt`), `${page.url()} (status ${status})\n${await page.title()}\n\n${text}`);
      said.push(kind, status, text.length);
      if (kind === "home") {
        await sharp(await page.screenshot()).webp({ quality: 80 }).toFile(join(PICS, `${t.id}.webp`));
        const icon = await page.evaluate(async () => {
          const links = [...document.querySelectorAll('link[rel*="icon"]')].filter((l) => !/mask/.test(l.rel));
          const size = (l) => (/apple/.test(l.rel) ? 180 : parseInt(l.sizes?.value) || (/svg/.test(l.type + l.href) ? 150 : 20));
          return [...links.sort((a, b) => size(b) - size(a)).map((l) => l.href), new URL("/apple-touch-icon.png", location).href, new URL("/favicon.ico", location).href];
        });
        for (const url of icon) {
          const r = await ctx.request.get(url, { timeout: 8000 }).catch(() => null);
          if (!r?.ok()) continue;
          const buf = await r.body();
          const png = await sharp(buf, { density: 300 }).resize(96, 96, { fit: "contain", background: "#fff0" }).png().toBuffer().catch(() => null);
          if (!png) continue;
          writeFileSync(join(PICS, `${t.id}.png`), png);
          said.push("icon");
          break;
        }
      }
      await page.close();
    } catch (e) {
      said.push(kind, String(e).split("\n")[0].slice(0, 90));
    }
  }
  await ctx.close();
  console.log(...said);
}
const browser = await chromium.launch();
const queue = [...list];
await Promise.all(Array.from({ length: 6 }, async () => { while (queue.length) await Promise.race([one(browser, queue.shift()), new Promise((r) => setTimeout(r, 90000))]).catch((e) => console.log(String(e).slice(0, 100))); }));
await browser.close();
process.exit(0);
