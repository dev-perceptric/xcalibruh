# Xcalibruh

Write, schedule and measure posts on X from one calendar. Next.js and Supabase. It posts to X and nothing else.

## Look
- Warm paper, near-black ink, hairlines and one blue (`signal`), all from the tokens in `globals.css`. Blue marks the one thing that's on, live or chosen. Red, amber and green only tell a state.
- Newsreader (`font-serif font-light`) for titles and big numbers, Inter 14px for everything you read or press, IBM Plex Mono for counts, times, keys and state words.
- Screens are flat and split by hairlines, with a small plus (`.plus`) where two cross. Only cards, menus and dialogs have a shadow. Buttons are pills; the one primary action is ink and turns blue on hover. State marks are squares.
- Texture is made of pixels: the 4px dither (`.px-fill`, `Dither.tsx`), fields of plus marks (`PixelField`), meters of 6px blocks (`Meter`), a dashed blue marker for what's selected (`.dash-l`, `.dash-b`).
- Drawings are the blocky line figures in `hairlineFigures.ts`, from our copy of Hairline in `src/vendor/hairline`. One for each empty screen, never as decoration on a busy one.
- Things move in steps, about 16 a second (`src/lib/pixels.ts`), stop when off screen and rest with reduced motion. Nothing you do all day waits for an animation.
- The homepage is `src/app/page.tsx` with `src/components/home`. Its CSS is scoped under `.home`. Prices come from `plans.ts`, and it only says what the app does today.
- In a CSS file, don't give a rule both values and nested rules: the build has dropped the values.
- Use the shared parts in `src/components/ui.tsx`, `Overlay.tsx`, `Select.tsx` and `Dialogs.tsx`. No `<select>`, `window.prompt`, `window.confirm` or `window.alert`.
- A screen has one primary action; its variants sit in the arrow beside it (`SplitButton`). A row shows at most one button, and the rest go in its "..." menu.
- An icon with no word beside it always has a tooltip and a label (`IconButton`).
- A published post shows as it looks on X (`network/NetworkPage.tsx`). Everything on it is real. "Go viral" (`viral.ts`) is the one exception: made up for fun, says so, and stays in that person's browser.

## Words
- People read "X account"; the code, the database and the API say "channel".
- Working screens have labels, buttons and real errors only. Explain once, on a tool's first screen (`ToolIntro`).
- Plain, short and friendly. No hype.

## Posting
- `src/lib/publisher.ts` holds the rules and is pure. `src/lib/runner.ts` runs them on Supabase. `src/lib/providers/x.ts` talks to X, or hands over to `postforme.ts` for an account connected through Post for Me (`extra.pfm`).
- A post must never go out twice. Any change to these files keeps `tests/publisher.test.ts` green and adds a case for what changed.
- Through Post for Me every try carries the same `external_id`, so a retry finds what an earlier try sent. It has no follower counts or replies, and deletes only work when it shows the account's token.
- A known gap with our own X app only: if X accepts a post and the answer is lost, the retry can't tell. X usually refuses the copy as a duplicate, and the post then shows as failed though it's live.
- X charges for each post and each read. Say what a feature adds to that bill before building it. The Inbox is off unless `X_INBOX=1` (`inboxOn.ts`) for this reason.

## API and MCP
- The REST API (`/api/v1`) and the MCP server (`/api/mcp`) run the same actions (`src/lib/api/ops.ts`). Add a feature to both or to neither.
- A key or connected app is read only, drafts only or full access. `src/lib/api/access.ts` holds which action takes which, and both doors go through it. A new action gets its level there.
- Every write goes through `savePost`, so limits, settings, media, plan, brands and approvals are always checked.
- Input is checked in `src/lib/api/input.ts` and the protocol in `src/lib/api/mcp.ts`, both pure.
- Anything the server fetches for people (webhook URLs, feeds, links to upload from) goes through `src/lib/api/fetchSafe.ts` or `src/lib/safefetch.ts`. Never call a person's URL with plain `fetch`.

## Database
- `supabase/migrations/001_init.sql` is the whole starting schema. Changes go in new numbered files. Never edit one that has run on a real server.
- Every table has row level security on. A new table with a `workspace_id` is added to `exportRules.ts`; a test checks.

## Before you push
- `npm run lint`, `npm run typecheck`, `npm test` and `npm run build`. GitHub runs the same.
- The repository may be public: no keys, server addresses or customer data.
