# Xcalibruh

Write, schedule and measure posts on X from one calendar. Next.js and Supabase. It posts to X and nothing else.

## Look
- Inter 13px, a 4px grid, plain grays for text. A light gray shell (`shell`) holds the sidebar, and the page is one white raised panel with a header bar (`Page`).
- Corners grow with the size of the thing: 6px tags, 8px inputs, 12px cards and menus, 16px dialogs. Buttons, chips and switches are pills. Raised things have a ring shadow, not a border.
- The one primary action is a dark gray pill (`brand`) with white text. Yellow (`signal`) is the one accent, always a fill with ink on it: never yellow text or icons.
- Use the shared parts in `src/components/ui.tsx`, `Overlay.tsx`, `Select.tsx` and `Dialogs.tsx`. No `<select>`, `window.prompt`, `window.confirm` or `window.alert`.
- A screen has one primary action; its variants sit in the arrow beside it (`SplitButton`). A row shows at most one button, and the rest go in its "..." menu.
- An icon with no word beside it always has a tooltip and a label (`IconButton`).
- A published post shows as it looks on X (`network/NetworkPage.tsx`). Everything on it is real. "Go viral" (`viral.ts`) is the one exception: made up for fun, says so, and stays in that person's browser.
- A new look is planned. Keep components on the tokens in `globals.css`, so it's a change of tokens and shared parts.

## Words
- People read "X account"; the code, the database and the API say "channel".
- Working screens have labels, buttons and real errors only. Explain once, on a tool's first screen (`ToolIntro`).
- Plain, short and friendly. No hype.

## Posting
- `src/lib/publisher.ts` holds the rules and is pure. `src/lib/runner.ts` runs them on Supabase. `src/lib/providers/x.ts` talks to X.
- A post must never go out twice. Any change to these files keeps `tests/publisher.test.ts` green and adds a case for what changed.
- A known gap: if X accepts a post and the answer is lost, the retry can't tell. X usually refuses the copy as a duplicate, and the post then shows as failed though it's live.
- X charges for each post and each read. Say what a feature adds to that bill before building it. The Inbox is off unless `X_INBOX=1` (`inboxOn.ts`) for this reason.

## API and MCP
- The REST API (`/api/v1`) and the MCP server (`/api/mcp`) run the same actions (`src/lib/api/ops.ts`). Add a feature to both or to neither.
- Every write goes through `savePost`, so limits, settings, media, plan, brands and approvals are always checked.
- Input is checked in `src/lib/api/input.ts` and the protocol in `src/lib/api/mcp.ts`, both pure.
- Anything the server fetches for people (webhook URLs, feeds, links to upload from) goes through `src/lib/api/fetchSafe.ts` or `src/lib/safefetch.ts`. Never call a person's URL with plain `fetch`.

## Database
- `supabase/migrations/001_init.sql` is the whole starting schema. Changes go in new numbered files. Never edit one that has run on a real server.
- Every table has row level security on. A new table with a `workspace_id` is added to `exportRules.ts`; a test checks.

## Before you push
- `npm run lint`, `npm run typecheck`, `npm test` and `npm run build`. GitHub runs the same.
- The repository may be public: no keys, server addresses or customer data.
