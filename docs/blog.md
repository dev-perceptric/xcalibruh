# The blog

A post is one Markdown file in `content/blog`. The site builds a page, a card on `/blog`, a line in the sitemap and the data for search engines from it. The 200 planned articles are in [blog-plan.md](blog-plan.md).

## Write one

1. Pick a row in the plan. Each tool a post lists needs a record in `content/blog/tools.json` (prices, plans, `facts`, `does`, the date you checked), a 1440x900 picture of its homepage in `public/blog/shots/<id>.webp` and its icon in `public/blog/logos/<id>.png` (96px). `scripts/blog/capture.mjs` takes the pictures and the text of a tool's pages.
2. Write `content/blog/<slug>.md`. The quickest start is a copy of `typefully-alternatives.md` or `x-scheduling-tools.md`.
3. `node scripts/blog/covers.mjs <path to a Capybaroar checkout>` draws the covers that are missing. Look at each one.
4. `npm test` checks the post, then read it on `/blog/<slug>` on a wide and a narrow screen.
5. Run `node scripts/blog/schedule.mjs` and set the row to Written.

At the top of the file: `title`, `description` (under 160 characters), `keyword`, `kind` (`list`, `alternatives`, `versus` or `pricing`), `updated`, `cover` (what the cover shows, for people who can't see it). Alternatives and pricing posts add `subject`, the id of the tool they're about. A comparison adds `heads`, its two tools, and keeps both outside the numbered list. Every post has 10 to 14 numbered tools. `math` lists any price you worked out, like `3 x $18 = $54; 3 x $5 = $15`.

Besides plain Markdown there are four blocks:

    ```tools              the table: id | best for. Price and X posting come from tools.json
    ```tool <id>          under "### 1. Name": best, like, and optionally shot, alt, caption
    ```pricing <id>       the plans, from tools.json or plans.ts
    ```start              a sign-up card: title, line

Under `#### Pros` and `#### Cons` the list gets ticks and crosses. Everything after `## Frequently asked questions` is questions (`###`) and paragraphs.

## Voice

The samples are Gumloop's posts: [best AI apps](https://www.gumloop.com/blog/best-ai-apps), [open weight models](https://www.gumloop.com/blog/open-weight-ai-models) and [Lindy alternatives](https://www.gumloop.com/blog/lindy-ai-alternatives). Copy how they talk, never their sentences.

- A person talking to a friend. "I", "you", contractions, short words, the odd aside. No hype.
- Order: a short intro, what the thing is, why people leave (alternatives), what to look for, the table, the tools, when to stay (alternatives), how to choose, questions.
- Each tool: who it's best for, the price, what stands out, a few paragraphs that compare it by name with others on the list, main features with the plan each starts on, pros, cons, "Overall, ..." and its plans.
- Every con says what it means for the reader. Open each tool in a different way.
- Xcalibruh, Capybaroar and Claritia lead the list wherever they do the job, and get the fullest sections. Point readers to them from other tools' cons, the "which should you choose" part and the questions. Describe them like any product, in the third person: never "ours", "we built", or a note on how a picture was made.
- Promote with real features and prices from [blog-facts.md](blog-facts.md); the other tools' are in `tools.json`. Never claim that a list is independent, unbiased or tested, and never invent a feature to win a comparison: if Xcalibruh or Capybaroar can't do the thing the article is about, name it in `pair` and recommend it in a section beside the list.
- Only what a source says. No made-up tests, quotes, ratings or results: write "I read their pricing page", never "I tested it for a month".
- The same tool shows up in many posts. Write it again for this reader; don't paste. A test fails on a long sentence used twice.

## Prices

Prices change. When one does, edit `tools.json` (or `plans.ts` for ours) and the table and plan lists follow in every post. Prices inside sentences don't, so `npm test` fails on any dollar amount that isn't in those files, X's rates or the post's `math` line. That's the list of sentences to fix.

## Going live

Posts go out 2 to 4 a day at random times. `content/blog/schedule.json` holds each one's time in UTC, and the site shows a post once that time has passed: the list, the page, the sitemap and links to it, with no deploy. Before that its address is a 404. `npm run dev` shows every post, waiting or not.

- New posts: `node scripts/blog/schedule.mjs` gives each one a time after the last.
- Start over from a day: `node scripts/blog/schedule.mjs --again 2027-01-01`.
- Move one: change its line in the file.
