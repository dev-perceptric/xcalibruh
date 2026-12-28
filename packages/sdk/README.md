# @xcalibruh/sdk

Xcalibruh's REST API for Node 18+ and the browser. No dependencies.

```bash
npm install @xcalibruh/sdk
```

```js
import { Xcalibruh } from "@xcalibruh/sdk";

const xcal = new Xcalibruh({ apiKey: process.env.XCALIBRUH_API_KEY });
const channels = await xcal.channels();
await xcal.createPost({
  channel_ids: channels.map((c) => c.id),
  text: "We're open late on Fridays now.",
  thread: ["From 7 to 11 PM.", "Bring a friend."],
  mode: "schedule",
  publish_at: "best",
});
```

Get an API key in Xcalibruh: Settings, API and MCP. Every call retries on 429 and 5xx. Errors are `XcalibruhError` with `status`, `code` and `message`. Full reference: https://xcalibruh.com/api
