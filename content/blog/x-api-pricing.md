---
title: X API Pricing in 2027: What Every Post and Read Costs
description: X API pricing in 2027 in plain numbers. What a post, a link, a read and a follower cost, worked examples, ways to pay less, and 11 alternatives.
keyword: x api pricing
kind: pricing
subject: xapi
updated: 2026-12-30
cover: The X API logo beside a drawing about money
math: 30 x $0.015 = $0.45; 30 x $0.200 = $6; 90 x $0.200 = $18; 90 x $0.015 = $1.35; 145 x $0.200 = $29; 300 x $0.200 = $60; 300 x $0.015 = $4.50; 10 x $0.015 = $0.15; 10000 x $0.005 = $50; 100000 x $0.005 = $500; 3000000 x $0.005 = $15000; 5000 x $0.010 = $50; 5000 x $0.001 = $5; 1000 x $0.010 = $10; 500 x $0.005 = $2.50; 15000 x $0.005 = $75; 10000 x $0.0002 = $2; 50 x $0.200 = $10; 12 x $29 = $348
---

One link costs as much as thirteen posts. If you remember a single thing about X API pricing in 2027, make it that one: a plain post is $0.015, and a post with a link is $0.200.

The rest of the price list is short. Reading a post is $0.005. Reading a user, a follower or a DM event is $0.010. Things that belong to you, like your own posts and mentions, are $0.001 each. There's no monthly plan to pick. You buy credits, and your code spends them.

Short price lists can still make surprising bills, so this post works through real examples, shows where the money goes and lists 11 tools that might cost you less. All prices come from the companies' own pages, read on December 30, 2026.

## How much does the X API cost?

```pricing xapi
```

"Pay per use" means just that. An app that does nothing costs nothing. You load credits before you start, and you can set a spending limit so a mistake in your code has a ceiling.

Two rules soften it a bit. The same item read twice within one UTC day is normally charged once. And new payers can earn some free credits after saving a card and buying their first ones, so read the current terms on X's page before you load up.

The other rule is a wall. At 3 million post reads in a month, pay per use ends and Enterprise begins, with a price you have to ask for.

## Which part of the price list will you use?

X has one plan, so the useful way to split it is by job.

**You only publish.** A bot, a release script, a scheduler you wrote yourself. You'll pay $0.015 or $0.200 a post and hardly notice the rest. Count your links and you've counted your bill.

**You track yourself.** Your posts, your mentions, your followers, your likes. At $0.001 an item with your own app, this is the cheapest corner of the API. Five thousand items are $5.

**You read other people.** Research, brand tracking, AI projects. Now each post is $0.005 and each profile $0.010, and volume decides everything. This is where most big bills live.

**You read a huge amount.** Three million posts would be $15,000 in a month before you hit the wall. If you're anywhere near that, talk to X, or look at the data services further down.

## What a post on X costs, link by link

Here's the same month at three speeds:

| Posts in a month | All plain | All with a link |
| --- | --- | --- |
| 30 (one a day) | $0.45 | $6 |
| 90 (three a day) | $1.35 | $18 |
| 300 (ten a day) | $4.50 | $60 |

Look at the two columns and you'll see why tools behave so strangely about links. Some give you 420 X posts a month and only 20 with links. Others count one link as ten credits. They're all reacting to that right-hand column.

Threads follow the same rule. Each part is a post, so ten plain parts are $0.15. Put your link in one of them, and that one costs more than the other nine together.

Deleting has a price too, $0.010 per request. Clearing out a thousand old posts by API is $10.

## Worked examples

**The newsletter writer.** One post a day, each with a link. $6 a month to X. You'd also need something to schedule them, because the docs don't mention a scheduler.

**The online shop.** Ten product posts a day with links, $60 a month. At that point, a scheduler with X's fees included costs half as much, and it comes with the calendar. The line gets crossed at 145 link posts, which is $29.

**The brand watcher.** 500 new mentions of a topic each day by other people. That's $2.50 a day, or $75 for 15,000 posts in a month. Third-party data services would do it for a few dollars.

**The follower study.** You want to know who follows a competitor with 5,000 followers. $50, once. Your own 5,000 followers, read with your own app, are $5.

**The researcher.** 10,000 posts for $50 is fine for most budgets. 100,000 for $500 starts a conversation with somebody in finance.

## The costs that aren't on the price list

X's page can't show you these:

- **Your hours.** Somebody registers the app, stores the keys, and updates the code when something changes.
- **The missing parts.** A queue, retries, a way to continue a broken thread, a screen for colleagues.
- **Mistakes.** A loop that reads the same search every minute is a bill. Set the limit first.

If you like building, those hours are fun. If you bill by the hour, they're the biggest line here.

## How to pay less for the X API

1. **Move links out of posts that don't need them.** It's the largest saving on the whole list.
2. **Save what you read.** Keep results in your own database and ask X only for what's new.
3. **Use your own app for your own data.** It's a tenth of the price of reading a follower the normal way.
4. **Let a tool pay for posting.** Several schedulers include X's fees. Past a few links a day, they win.
5. **Buy bulk reading elsewhere.** Third-party services charge far less per post, with the risk that they aren't official. TwitterAPI.io was one of them until it closed on December 19, 2026.
6. **Set the spending limit on day one.** It's free and it works while you sleep.

## Is the X API worth paying for?

For small jobs, easily. A quiet bot can live on less than a dollar a month, and no scheduler can match that. For anything where you need X's blessing and steady access, it's also the right answer, whatever the price.

It gets hard to defend in two cases: many posts with links, and lots of reading. Both have cheaper routes, and that's what the rest of this page is for.

## 11 alternatives to compare with the X API

The first six are for publishing. The others are mostly for reading, and the table says what each is good for:

```tools
xcalibruh | Posting to X with every fee included
capybaroar | X plus 13 networks at one price
buffer | A small queue for a few dollars
typefully | One writer, one account, one yearly price
postforme | An API with X included up to a cap
bundlesocial | X at cost, for lots of accounts
getxapi | Reads and writes at the lowest rates
socialdata | Reading public posts in volume
zernio | X at cost, inside your product
apify | Exports without building anything
sociavault | One-time credits for many networks
```

### 1. Xcalibruh

```tool xcalibruh
best: Anyone whose X API bill is mostly posts and links
like: The bill reads $29 if you posted ten links or a thousand
shot: /blog/xcalibruh/calendar.webp
alt: A full week of X posts planned in Xcalibruh
caption: A busy week in Xcalibruh costs the same as an empty one
```

Everything in the publishing half of X's price list becomes one flat number here. Plain posts, link posts, ten-part threads: included. $29 a month, or $276 if you pay for the year.

You keep the code. There's a REST API with webhooks, so your release script needs a new address and not a new idea. You lose the developer app, the credits and the queue you were about to write. Posts are checked before they go, tried again if X fails, and laid out on a calendar other people can read.

It also covers part of the reading. Views and engagement for your own posts are shown for 7, 30 or 90 days, compared with the time before, along with the hours that work best for you.

Which side of the line are you on? Under 145 link posts a month, X's raw price is lower than $29. But then add what you'd pay for a scheduler, or for the evening you'd spend building one.

#### Main features

- X's posting fees included, links too (every plan)
- REST API, webhooks and MCP (every plan)
- 3 X accounts and 3 people (Creator)
- 5 X accounts and client approvals (Pro)
- 30 X accounts and white-label reports (Agency)

#### Pros

- You can plan a year's cost in one line, and a viral week won't touch it.
- No X developer account, no keys to guard.
- Claude and ChatGPT can plan and schedule through it, so not every job needs a script.

#### Cons

- It won't read other people's posts or followers. SocialData below is the cheap way to do that.
- X only. Capybaroar has the same idea for 14 networks.
- For ten plain posts a month, the raw API costs cents and this doesn't.

Overall, Xcalibruh is what I'd choose the moment links or teammates enter the picture. It turns a price list into a price.

```pricing xcalibruh
```

### 2. Capybaroar

```tool capybaroar
best: Teams paying X for posts and other tools for everything else
like: X's fees disappear into a plan that covers 13 other networks
```

If X is one line in your social media budget, look at the whole budget.

Capybaroar costs the same $29 to start, and X is included in full: threads, polls, links and all. For that money you also get Instagram, TikTok, LinkedIn, Bluesky and nine more, three people, a shared calendar and one inbox for comments. X's API gives you X.

It'll write for you, too. "Post about Friday's webinar and link the page" becomes one post per network, ready for your yes. With X's raw rates I'd hesitate over that link each time. Here it costs nothing more, so put it where it helps.

Developers get a REST API and MCP, so an existing script can stay.

#### Main features

- 14 networks and unlimited posts (Creator)
- An AI agent, REST API and MCP (Creator)
- Comments from X and others in one inbox (Creator)
- 5 accounts, unlimited people and approvals (Pro)
- 30 accounts (Agency)

#### Pros

- One subscription can replace X credits, a scheduler and an inbox.
- Costs don't jump when a campaign has lots of links.

#### Cons

- Three accounts go fast when each network counts as one. Check if Pro is your real price.
- It can't search X or gather outside data.
- Someone who only uses X gets a sharper tool in Xcalibruh.

Overall, Capybaroar gives you the most for a social media budget. X becomes the part you stop calculating.

```pricing capybaroar
```

### 3. Buffer

```tool buffer
best: One or two accounts on a small budget
like: X is included at $5 a month per channel
```

Twenty-five link posts at X's rate would cost as much as Buffer's Essentials plan for X does in a month, billed yearly. That's an easy sum to win.

Free has the API and ten waiting posts per channel, so you might pay nothing at all.

#### Main features

- 3 channels and the API (Free)
- Unlimited posts and threads (Essentials)
- Unlimited users and approvals (Team)

#### Pros

- It's cheaper than raw X for anybody who shares links often.
- Phone and desktop apps are part of the deal.

#### Cons

- Each channel adds its own fee. At six or more, Capybaroar and Xcalibruh's flat plans deserve a look.
- X polls aren't possible.

Overall, a fine way out of paying per post, for small setups.

```pricing buffer
```

### 4. Typefully

```tool typefully
best: A single writer with an account to look after
like: $99 covers a year of X posting
```

A daily link through X's API is $6 a month. Typefully Creator costs more than that over a year, but it brings an editor, X analytics, AI writing and 1,000 posts a month.

It has an API as well, on every plan.

#### Main features

- 10 posts a month (Free)
- 1,000 posts a month (Creator)
- Several accounts and unlimited users (Business)

#### Pros

- Two or three links a day already make it cheaper than X.
- It's a pleasure to write in, which no API can say.

#### Cons

- You pay for the full year at once.
- A second brand means Business, per set. Xcalibruh has three accounts in its first plan.

Overall, it's a great price for one person.

```pricing typefully
```

### 5. Post for Me

```tool postforme
best: Developers who want X included in an API's price
like: 420 X posts for $10, without your own app
```

Post for Me absorbs X's fee, up to a point. From January 4, 2027, the $10 plan has 420 X posts a month, 20 of them with links.

Twenty is the number to look at. If you need more, you can bring your own X app and pay X as before.

#### Main features

- 1,000 posts over nine networks (Pro 1k)
- Scheduling, media and results (every plan)
- White Label with your own X app

#### Pros

- You get scheduling for less than a lot of raw X bills.
- Accounts are unlimited.

#### Cons

- Link number 21 has nowhere to go that month. Xcalibruh doesn't count them.
- The pages don't mention threads on X.

Overall, it's cheap for plain posts and awkward for links.

```pricing postforme
```

### 6. bundle.social

```tool bundlesocial
best: Companies posting for a long list of clients
like: It shows X's rates openly and adds nothing
```

You won't save on X itself here, since each post costs what X charges. You save on everything else, because $100 a month covers any number of accounts on 15 platforms.

Keep the X balance filled. When it's empty, X posts fail.

#### Main features

- 20 posts a month (Free)
- 10,000 posts and analytics (Pro)
- Dashboard, bulk posting and MCP

#### Pros

- X's costs stay visible, so you can charge them on to clients.
- No X app of your own is part of the setup its pages describe.

#### Cons

- Two costs to track. Capybaroar Agency has one, for up to 30 accounts.
- Links are as dear as at X.

Overall, look at it for scale, not for cheaper posts.

```pricing bundlesocial
```

### 7. GetXAPI

```tool getxapi
best: Side projects that both read and post
like: $1 buys 1,000 calls, and a page of posts is one call
```

GetXAPI covers most of X's menu at a fraction of the cost. It's unofficial, with no tie to X Corp, which is the reason for both the price and the caution.

Try it on a small project. For your main account's posting, stay with something that signs in through X.

#### Main features

- Posts, profiles, followers, lists and trends
- Posting, deleting and DMs
- 40,000 calls (Pro)

#### Pros

- $10 of credit goes a very long way.
- It needs no developer account.

#### Cons

- Access could change with no warning.
- There's nothing to plan posts with. Xcalibruh has the calendar and official sign-in.

Overall, it's the lowest bill here and the highest uncertainty.

```pricing getxapi
```

### 8. SocialData

```tool socialdata
best: Reading a lot of public posts
like: 10,000 posts for about $2, where X asks $50
```

This is the one to compare if your bill is mostly reads. A post, a profile or a follower is $0.0002, with no subscription and no X account.

It only reads. Plenty of people use it for research and something else for publishing.

#### Main features

- Posts, followers, comments and lists
- Trends at $0.004 a request
- MCP at the same rates

#### Pros

- The saving is huge at any volume.
- Your balance doesn't expire.

#### Cons

- It isn't X, so there's no promise about access.
- It can't post. Add Xcalibruh for that half.

Overall, it's the easiest cut you can make to a reading bill. I compare more of these in the [X data API list](/blog/best-x-data-apis).

```pricing socialdata
```

### 9. Zernio

```tool zernio
best: Apps where users connect their X accounts
like: X at cost, and no developer app to run
```

Zernio charges you for accounts and hands you X's fees unchanged. Two accounts are free, so a small project pays X's rates and nothing more, and gets scheduling and an inbox with it.

Compared with the raw API, that's more tool for the same X money.

#### Main features

- 2 accounts with all features (Free)
- Threads, replies and analytics
- $6 an account from the third on

#### Pros

- At two accounts, it's hard to see why you'd build your own.
- It reaches many more networks.

#### Cons

- X's part still grows with links. Xcalibruh's doesn't.
- You prepay, so somebody has to top it up.

Overall, it's the raw API with the missing parts added.

```pricing zernio
```

### 10. Apify

```tool apify
best: One-time exports of search results
like: $0.40 per 1,000 posts and no code needed
```

If you were going to pay X $50 for 10,000 posts and then write a program to fetch them, Apify's Tweet Scraper saves you on both counts.

It comes from an outside developer, and its page warns of gaps.

#### Main features

- Advanced search words as input
- $19 of monthly usage (Starter)
- Exports and timed runs

#### Pros

- You finish with a file and not a codebase.
- Its store has scrapers for other sites.

#### Cons

- The free plan is only a demo for this scraper.
- It collects and doesn't publish, so posts need Xcalibruh or Capybaroar.

Overall, it's good for a single question with a deadline.

```pricing apify
```

### 11. SociaVault

```tool sociavault
best: Reading X and other networks with one key
like: You pay once, and credits wait for you
```

$29 buys 6,000 credits, and most requests take one. That's dearer than SocialData for X alone, but it also reads Instagram, TikTok and over twenty more.

#### Main features

- 50 credits (Free Trial)
- X profiles, posts, comments and search
- 20,000 credits (Growth Pack)

#### Pros

- No subscription, no expiry.
- One format for many networks.

#### Cons

- Some requests take 10 credits or more, so read the guide first.
- No posting. Capybaroar covers that side across 14 networks.

Overall, it's sensible when X is one source of several.

```pricing sociavault
```

## Which one fits your bill?

Open your last invoice, or guess at the next one, and see which line is longest.

- **Links:** Xcalibruh for X, Capybaroar if other networks are involved.
- **Plain posts, not many:** stay with X's API. It's nearly free.
- **Reading strangers' posts:** SocialData, or Apify if you don't code.
- **Reading your own numbers:** X's API with your own app, or the results page inside Xcalibruh.
- **Many customers' accounts:** Zernio, then bundle.social.
- **Your own time:** any tool with a calendar beats a script you have to babysit.

A split setup is often the cheapest of all. Post through a flat-price tool, read through a cheap data service, and keep X's own API for the things only X can do. There's a longer comparison in these [X API alternatives](/blog/x-api-alternatives).

```start
title: Trade the price list for one price
line: Connect X, schedule a week with as many links as you like, and see how it goes. 14 days free, no card.
```

## Frequently asked questions

### Is the X API free?

No. It's pay per use, with no free plan, though new payers can earn some credits. Typical small use is cheap: thirty plain posts in a month come to $0.45.

### How much does it cost to post on X through the API?

$0.015 for a post, and $0.200 if it has a link. A thread is charged for each part.

### Why do posts with links cost more on the X API?

X's price page sets a separate rate for them, and I couldn't find a reason given there. In practice, one link costs about what thirteen plain posts do. Tools such as Xcalibruh and Capybaroar include that fee, so you don't have to ration links.

### How much does it cost to read posts with the X API?

$0.005 for each post, so 10,000 posts are $50. Users and followers are $0.010 each. Your own data, read with your own app, is $0.001 an item.

### Does the X API have a monthly limit?

Pay per use stops at 3 million post reads a month, and above that you need Enterprise. You can also set a spending limit of your own, and you should.

### Is a scheduler cheaper than the X API?

With links, often. 145 link posts cost $29 at X's rates, the same as a month of Xcalibruh Creator, which also has the calendar, the retries and three accounts. For a few plain posts, the API alone is cheaper.
