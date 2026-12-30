// Gives every post without a time its own, 2 to 4 a day at random hours, after the last one that has a time.
//
//   node scripts/blog/schedule.mjs                     only the posts without a time
//   node scripts/blog/schedule.mjs --again 2027-01-01  every post again, from this day
//
// Times are UTC, between 12:00 and 23:59 (morning to evening in the US). The site shows a post once its time has passed
// (src/lib/blog.ts). To move one, change its line in content/blog/schedule.json.
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

const DIR = join(resolve(import.meta.dirname, "../.."), "content/blog");
const FILE = join(DIR, "schedule.json");
const [flag, from] = process.argv.slice(2);
if (flag && (flag !== "--again" || !/^\d{4}-\d\d-\d\d$/.test(from ?? ""))) throw new Error("Use --again with a day, like 2027-01-01.");
const times = flag ? {} : JSON.parse(readFileSync(FILE, "utf8"));
const waiting = readdirSync(DIR).filter((f) => f.endsWith(".md")).map((f) => f.slice(0, -3)).filter((s) => !times[s]);
const pick = (n) => Math.floor(Math.random() * n);
for (let i = waiting.length - 1; i > 0; i--) { const j = pick(i + 1); [waiting[i], waiting[j]] = [waiting[j], waiting[i]]; }

const today = new Date().toISOString().slice(0, 10);
const last = Object.values(times).sort().at(-1)?.slice(0, 10) ?? "";
let day = Date.parse(flag ? from : today > last ? today : last) + (flag ? 0 : 86400000);
while (waiting.length) {
  // Never leave a single post for the last day.
  let n = Math.min(2 + pick(3), waiting.length);
  if (waiting.length - n === 1) n += n < 4 ? 1 : -1;
  // One post in each equal part of the 12 hours, so two never go out together.
  const part = 720 / n;
  for (let i = 0; i < n; i++) times[waiting.pop()] = new Date(day + (720 + Math.floor(i * part) + pick(part - 20)) * 60000).toISOString().replace(".000", "");
  day += 86400000;
}
writeFileSync(FILE, JSON.stringify(Object.fromEntries(Object.entries(times).sort((a, b) => a[1].localeCompare(b[1]))), null, 2) + "\n");
console.log(`${Object.keys(times).length} posts, the last on ${Object.values(times).sort().at(-1)}`);
