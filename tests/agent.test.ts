// Agent tool tests. They prove: the agent has every action the API and the MCP server have (so a new action can't be
// left out), the media actions appear only when AI media is set up, every tool has a valid object schema, what the
// agent sends to generate_media passes the app's checks, and the chat names each action.
import { test } from "node:test";
import assert from "node:assert/strict";
import { ATTACHED, ATTACH_TOOL, actionLabel, agentTools, attachedNames, makeChoice, isNote, messageNote, systemPrompt } from "../src/lib/agentTools";
import { TOOLS, handleMcp } from "../src/lib/api/mcp";
import { INBOX_TOOLS } from "../src/lib/inboxOn";
import { genRequest } from "../src/lib/genRules";

test("with the Inbox off, its tools and rules are gone from the agent and the MCP server", async () => {
  delete process.env.X_INBOX;
  const names = agentTools(true).map((t) => t.name);
  const mcp = (await handleMcp({ jsonrpc: "2.0", id: 1, method: "tools/list" }, {} as Parameters<typeof handleMcp>[1], "UTC")) as { result: { tools: { name: string }[] } };
  for (const n of INBOX_TOOLS) {
    assert.ok(!names.includes(n), n);
    assert.ok(!mcp.result.tools.some((t) => t.name === n), n);
  }
  assert.doesNotMatch(systemPrompt(true, "UTC"), /inbox/i);
  process.env.X_INBOX = "1";
  assert.match(systemPrompt(true, "UTC"), /reply_inbox/);
});

test("the agent has every API and MCP action, and the media ones only with AI media", () => {
  const all = TOOLS.map((t) => t.name);
  const withAi = agentTools(true).map((t) => t.name);
  const without = agentTools(false).map((t) => t.name);
  assert.deepEqual(withAi.sort(), [...all, ATTACH_TOOL.name].sort());
  assert.deepEqual(without.sort(), all.filter((n) => n !== "generate_media" && n !== "get_generation").sort());
  for (const ai of [true, false]) {
    const names = agentTools(ai).map((t) => t.name);
    assert.equal(new Set(names).size, names.length);
    for (const t of agentTools(ai)) {
      assert.equal((t.input_schema as { type: string }).type, "object", t.name);
      assert.ok(t.description && t.description.length > 20, t.name);
    }
  }
});

test("the instructions ask before deleting and keep drafts by default; media rules only with AI media", () => {
  const p = systemPrompt(true, "America/New_York");
  assert.match(p, /wait for the user to say yes/);
  assert.match(p, /drafts unless the user clearly asks/);
  assert.match(p, /America\/New_York/);
  assert.match(p, /attach_when_done/);
  assert.doesNotMatch(systemPrompt(false, "UTC"), /generate_media/);
});

test("what the agent sends to generate_media passes the app's checks", () => {
  assert.equal(genRequest({ kind: "image", prompt: "A knight reading on a beach at sunset", aspect: "1:1" }).model, "flux-2-pro");
  assert.equal(genRequest({ kind: "video", prompt: "Slow push-in", model: "seedance-2-fast", aspect: "9:16", seconds: 10 }).seconds, 10);
  assert.throws(() => genRequest({ kind: "image", prompt: "x", model: "kling-3-pro" }), /model must be/);
});

test("the chat names each action and stays quiet for reads", () => {
  assert.equal(actionLabel("create_posts", { posts: [{}, {}] }), "Saved 2 posts");
  assert.equal(actionLabel("create_posts", { posts: [{}] }), "Saved 1 post");
  assert.equal(actionLabel("save_posts", { posts: [{}, {}, {}] }), "Saved 3 posts");
  assert.equal(actionLabel("delete_post", { id: "x", everywhere: true }), "Deleted a post everywhere");
  assert.equal(actionLabel("set_webhook", { enabled: false }), "Turned a webhook off");
  for (const read of ["list_channels", "list_posts", "get_post", "list_media", "get_analytics", "next_queue_slot", "get_generation"]) assert.equal(actionLabel(read, {}), null, read);
});

test("the chat box's choice tells the agent what to make, and Auto picks the model", () => {
  assert.equal(makeChoice("video"), "video");
  assert.equal(makeChoice("audio"), "auto");
  assert.equal(makeChoice("gif"), "auto");
  assert.equal(makeChoice(undefined), "auto");
  assert.match(messageNote(true, new Date(), "video"), /picked Video: make a video \(generate_media kind "video"\)/);
  assert.match(systemPrompt(true, "UTC"), /Leave model out so the best model/);
  assert.doesNotMatch(messageNote(true, new Date(), "auto"), /For this message the user picked/);
  assert.doesNotMatch(messageNote(false, new Date(), "video"), /the user picked/);
});

test("what changes with each message stays out of the instructions, so Claude's cache can reuse them", () => {
  const p = systemPrompt(true, "UTC", "Brand kit: plain words");
  assert.match(p, /Brand kit: plain words$/);
  assert.doesNotMatch(p, /\d{4}-\d{2}-\d{2}T|the user picked/);
  const note = messageNote(true, new Date("2026-11-05T12:00:00Z"), "auto");
  assert.match(note, /sent at 2026-11-05T12:00:00\.000Z\.$/);
  assert.ok(isNote(note));
  assert.ok(!isNote("Write 5 posts"));
  assert.equal(attachedNames(note), null);
});

test("files added with + come back as chips with their names", () => {
  assert.deepEqual(attachedNames(`${ATTACHED}storefront.jpg (media id 8f14e45f-ceea-467f-a0e6-2e1b4a1c9a11), logo, final.png (media id 9f14e45f-ceea-467f-a0e6-2e1b4a1c9a11)`), ["storefront.jpg", "logo, final.png"]);
  assert.equal(attachedNames("Write 5 posts"), null);
});
