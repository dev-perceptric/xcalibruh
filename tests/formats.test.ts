// AI formats: reading Claude's threads, polls and slides, and drawing slides into a PDF and JPEGs. Run with: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { jsonOf, parsePoll, parseThread } from "../src/lib/formatRules";

test("JSON is found inside a code fence, and junk is refused", () => {
  assert.deepEqual(jsonOf('```json\n{"posts": ["a"]}\n```'), { posts: ["a"] });
  assert.throws(() => jsonOf("no json here"), /usable answer/);
  assert.throws(() => jsonOf("{not json}"), /usable answer/);
});

test("a thread keeps 2 to 10 posts, each within the limit", () => {
  const t = parseThread({ posts: ["one", "x".repeat(300), "", 5, "three"] }, 280);
  assert.equal(t.length, 3);
  assert.equal([...t[1]].length, 280);
  assert.equal(parseThread({ posts: Array.from({ length: 14 }, (_, i) => `p${i}`) }, 280).length, 10);
  assert.throws(() => parseThread({ posts: ["only one"] }, 280), /fewer than 2/);
});

test("a poll has a question and 2 to 4 options of 25 characters", () => {
  const p = parsePoll({ question: "Which bread?", options: ["Rye", "Sourdough with walnuts and figs, warm", "Brioche", "Spelt", "Extra"] }, 280);
  assert.equal(p.options.length, 4);
  assert.ok(p.options.every((o) => [...o].length <= 25));
  assert.throws(() => parsePoll({ question: "Q", options: ["only"] }, 280), /usable poll/);
});
