// The sign-in emails (scripts/email-templates.mjs → public/email-templates) and the app's sender (src/lib/mailFrom.ts).
// They prove: every email has the links or codes Supabase Auth fills in; the HTML on disk is what the script makes; and the app's emails
// never come from "resend" (SMTP_USER), which Resend refuses.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { EMAILS, render } from "../scripts/email-templates.mjs";
import { DEFAULT_FROM, mailFrom } from "../src/lib/mailFrom";

const file = (name: string) => readFileSync(new URL(`../public/email-templates/${name}.html`, import.meta.url), "utf8");

test("every email has what Supabase Auth fills in, and nothing left over", () => {
  for (const name of Object.keys(EMAILS)) {
    const html = file(name);
    assert.match(html, /wordmark-light@2x\.png/, name);
    if (name === "reauthentication") assert.match(html, /\{\{ \.Token \}\}/, name);
    else assert.match(html, /href="\{\{ \.ConfirmationURL \}\}"/, name);
    if (name === "magic-link") assert.match(html, /\{\{ \.Token \}\}/, name);
    if (name === "email-change") assert.match(html, /\{\{ \.NewEmail \}\}/, name);
    assert.doesNotMatch(html, /undefined|\[object/, name);
    assert.equal(html, render(name), `${name}.html is out of date: run npm run email-templates`);
  }
});

test("the app's emails come from a real address, never from SMTP_USER=resend", () => {
  assert.equal(mailFrom({ SMTP_USER: "resend" }), DEFAULT_FROM);
  assert.equal(mailFrom({}), DEFAULT_FROM);
  assert.equal(mailFrom({ ALERT_FROM: "Xcalibruh <hello@xcalibruh.com>", SMTP_USER: "resend" }), "Xcalibruh <hello@xcalibruh.com>");
  assert.equal(mailFrom({ SMTP_ADMIN_EMAIL: "hello@xcalibruh.com", SMTP_SENDER_NAME: "Xcalibruh" }), "Xcalibruh <hello@xcalibruh.com>");
  assert.equal(mailFrom({ SMTP_ADMIN_EMAIL: "hello@xcalibruh.com" }), "Xcalibruh <hello@xcalibruh.com>");
  assert.equal(mailFrom({ ALERT_FROM: "not an address", SMTP_USER: "ops@xcalibruh.com" }), "ops@xcalibruh.com");
});
