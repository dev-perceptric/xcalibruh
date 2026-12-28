#!/usr/bin/env node
// Xcalibruh's MCP server over stdio, for apps that start a command instead of taking a link. Each JSON-RPC message
// from the app goes to the hosted server (https://app.xcalibruh.com/api/mcp) with your API key, and the answer comes
// back on stdout. Set XCALIBRUH_API_KEY (Settings, API and MCP).
import { createInterface } from "node:readline";
import { forward } from "./forward.js";

const key = process.env.XCALIBRUH_API_KEY;
const url = `${(process.env.XCALIBRUH_URL || "https://app.xcalibruh.com").replace(/\/+$/, "")}/api/mcp`;
if (!key) {
  console.error("Set XCALIBRUH_API_KEY to an API key from Xcalibruh: Settings, API and MCP.");
  process.exit(1);
}

// Answers go out in the order the messages came in.
let queue = Promise.resolve();
createInterface({ input: process.stdin }).on("line", (line) => {
  if (!line.trim()) return;
  const answer = forward(line, { key, url });
  queue = queue.then(async () => {
    const a = await answer;
    if (a) process.stdout.write(JSON.stringify(a) + "\n");
  });
});
