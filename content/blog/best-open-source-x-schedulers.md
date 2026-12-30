---
title: 11 Best Open Source X Schedulers in 2027
description: Open source X schedulers compared on licenses, self-hosting, threads and X's posting fees, plus automation builders and a few open helpers.
keyword: open source twitter scheduler
kind: list
pair: xcalibruh, capybaroar
updated: 2026-12-30
cover: The logos of Postiz, TryPost, OpenPost, OpenQuok and Mixpost, each on a block
math: 60 x $0.015 = $0.90; 60 x $0.200 = $12
---

Free code, paid posts. That's the deal with nearly every open source Twitter scheduler, and it's better to hear it before you rent a server than after.

You can download the software, read every line and run it for as long as you like. X still wants its fee each time an app publishes something. And on your own server, the app that X bills is often yours.

If you're fine with that, there are good options. Five tools here are full schedulers with open code. Two are automation builders that can post to X, one brings back the old TweetDeck, and the last three are open source helpers that don't schedule anything. I'll say which is which as we go. I checked every price on December 30, 2026, on the site of the tool itself.

## Open source, self-hosted, free: three different things

These words get used as if they mean the same, and they don't.

**Open source** means you can read the code, and its license says what else you're allowed to do. Postiz, OpenPost and OpenQuok use AGPL-3.0. XDeck uses MIT, which asks less of you. If you plan to change the code and offer it to customers, read the license first.

**Self-hosted** means it runs on a machine you look after. Updates, backups and the odd broken Sunday are yours too.

**Free** only covers the software. You may still pay for a server, and X charges apps for posting. At its listed rates, 60 plain posts come to $0.90. Put a link in each of the 60 and it's $12. That won't ruin anyone, but it's a strange bill to discover by accident. There's more in this guide to [what the X API costs](/blog/x-api-pricing).

## What to check before you install anything

- **Does X work on the version you want?** Mixpost posts to X when you host it yourself, but not on its own cloud. It's the detail most likely to spoil your afternoon.
- **Whose X developer app is it?** If the tool needs yours, you'll register with X, copy keys and pay X directly.
- **Threads and polls.** TryPost lists both. Postiz has threads, but its pages don't mention polls.
- **A hosted version for later.** Servers are fun until you go on vacation. Four of the five schedulers have a paid cloud that posts to X.
- **Signs of life.** Look at the date of the last release and how the maintainers answer bug reports.

## The 11 tools at a glance

```tools
postiz | The widest choice of networks, hosted or your own
trypost | X threads and polls with unlimited accounts
openpost | Running a full social tool with Docker
openquok | Letting AI agents draft and you review
mixpost | Paying once and hosting it yourself
n8n | Building a posting workflow from scratch
activepieces | A small free flow that sends a post
oldtweetdeck | Scheduling inside the old TweetDeck columns
xdeck | Reading X in columns on a Mac
cyd | Backing up and clearing out an X account
raindrop | Saving links you want to post about later
```

## If you'd rather not run a server

Plenty of people search for open source because they want control, a fair price and no nonsense about limits. You can get a lot of that without the server. Xcalibruh and Capybaroar aren't open source and can't be self-hosted, so they aren't numbered here. They're what I'd look at once "I'll host it myself" starts to sound like a second job.

Xcalibruh is for X only. You sign in with X, so there's no developer app to register, and X's fees are part of the price, links too. Posts aren't capped on any plan. If you like to build, you still can: there's a REST API, webhooks and an MCP connection for Claude, ChatGPT and Cursor, and n8n can reach it with a web request. When X has a hiccup, it retries the post for you and picks a broken thread up at the missing part. On your own server, that's code you'd have to trust or write.

![Asking an AI app for posts that land on the Xcalibruh calendar](/blog/xcalibruh/chat.webp "xcalibruh.com | No server, no keys, and the posts still come from your own AI app")

Capybaroar is the one for more networks. It posts to 14 of them, including Mastodon, Bluesky and Nostr, which open source people tend to care about. It also has an API and MCP, plus an inbox for comments.

What you give up is the code. You can't read it or keep a copy running. What you get is somebody else on call. Both have a 14-day trial with no card: [Xcalibruh's plans](/#pricing) start at $29 a month, and so do the ones at [Capybaroar](https://capybaroar.com).

## The tools, starting with real schedulers

### 1. Postiz

```tool postiz
best: People who want one open source tool for X and nearly everything else
like: The API, command line tool and MCP come with every plan
```

Ask for an open source social scheduler and Postiz is probably the first name you'll hear. It covers more than 30 networks, and the feature list reads like that of a paid product, because it's one of those too.

For X, it does threads, lets you choose who can reply, posts into a Community and can even publish an article. Plugs are the nice extra: set a number of likes, and Postiz adds a comment or a repost once a post gets there. TryPost has the better story on polls, which Postiz's pages don't mention.

You choose how to run it. The self-hosted copy is free under AGPL-3.0, with your server and your X developer app, so X bills you. The cloud version starts at $29 a month with X included. That makes it easy to begin on the cloud and move home later, or the other way around.

#### Main features

- Unlimited posts a month, threads, a calendar and analytics (every cloud plan)
- RSS auto-posting, repeated posts and CSV upload (every cloud plan)
- Team members and approvals, with 10 channels (Team)
- Connections to Zapier, Make and n8n

#### Pros

- You aren't stuck with one way of running it, which is the whole point of open code.
- Developers can script it from day one, since the API isn't saved for a bigger plan.
- Ultimate holds 100 channels for $99 a month, handy if you look after many accounts.

#### Cons

- Self-hosting means registering an X app and paying X yourself. Xcalibruh skips both, if X is all you need.
- Standard is for one person, so the first colleague moves you to the $39 plan.
- The cloud trial lasts 7 days, which is short if you want to compare it with your own install.

Overall, Postiz is where I'd start. It has the most room to grow, and you can change your mind about hosting. If you've already tried it and it wasn't for you, there's a list of [Postiz alternatives](/blog/postiz-alternatives) too.

```pricing postiz
```

### 2. TryPost

```tool trypost
best: X users who want threads, polls and proper numbers from open source
like: Both plans allow unlimited accounts, members and posts
```

Look at the X part of TryPost and you'll see somebody thought about how X works. You can schedule a poll. A thread can have up to 24 replies after the first post, each with up to four photos or a video. The analytics count bookmarks, quotes and link clicks, as well as the usual likes.

The pricing is refreshing as well. $19 a month gets you one workspace, and inside it you can add as many accounts and people as you want. Postiz counts channels. OpenQuok counts channels and posts. TryPost counts neither.

One thing to look into first: its plans page sells the hosted version, and the facts I have don't spell out how self-hosting works. If running your own copy is the reason you're here, read the repository's setup guide and license before you get attached.

#### Main features

- Posts, polls and threads for X (both plans)
- An evergreen queue, recurring posts and approvals (both plans)
- An API, and posting from Claude or ChatGPT through MCP (both plans)
- 2,500 AI credits a month for each workspace

#### Pros

- Your bill stays the same when you add a teammate or a sixth account.
- It's the scheduler on this list that lists X polls, so you don't need X's website for them.
- Every feature is on the first plan, which saves you from reading a comparison chart.

#### Cons

- There's no free plan, and the pages don't mention a trial. Capybaroar gives you 14 days without a card to try a similar set.
- A second workspace means the $99 plan, a big step for someone with two brands.
- You won't find an X inbox on its pages, so replies happen on X.

Overall, TryPost is the best match here for someone whose main network is X. Just settle the hosting question first.

```pricing trypost
```

### 3. OpenPost

```tool openpost
best: Self-hosters who want everything in one box
like: Hosted and self-hosted are both real options, with 18 networks
```

OpenPost keeps the choice short. Run it yourself with Docker and pay nothing for the software, or pay from $29 a month and let them do it. Every hosted plan has every feature, so the only thing you're choosing is size.

Inside there's more than a calendar. You get analytics, an inbox, image and video editors, an API and access for ChatGPT and Claude. For X, it handles single posts, ordered threads and long posts if your account has X Premium. A post can carry four images or one video.

Read its X page slowly, though. It says your X API plan and limits still apply. The self-hosted version needs your own network apps anyway. For the hosted one, I'd ask support exactly who pays X before you put in a card.

#### Main features

- 1 workspace, 1 user and 10 social accounts (Solo)
- 3 workspaces with 5 people each (Team)
- Inbox, analytics, RSS and automation (every hosted plan)
- Free to run on your own server under AGPL-3.0

#### Pros

- You don't lose features by starting on the smallest plan.
- Docker is a familiar way to install it, so many developers will have it running without learning a new setup.
- An inbox is included, which is more than TryPost's pages offer for X.

#### Cons

- The line about X's API plan leaves a question over the final cost. With Xcalibruh, X's fees are in the price, so there's no question to ask.
- The hosted trial needs a card, so set a reminder before day 14.
- Solo is one user only. A pair of founders would need Team at $59 a month.

Overall, OpenPost suits someone who'd like a whole social media desk on their own machine. Get the X cost in writing and you're set.

```pricing openpost
```

### 4. OpenQuok

```tool openquok
best: People who want AI agents to draft while a human decides
like: You can review drafts on a board as well as a calendar
```

In OpenQuok the agent goes first. It drafts, the drafts line up on a calendar or a board, and you're the editor who says yes, no or "please stop using the word journey".

That's a different rhythm from Mixpost, where you write and the tool waits. If you already work with agents, it'll feel natural. If you like to write each post yourself, you'd be paying for a helper you keep sending home.

On X it schedules posts, threads and long articles, and it can set who may reply. A second profile of yours can repost after something goes live. You can host it with Docker Compose for free, or use the paid version from $29 a month. It also helps submit your product to directories, which is an odd but useful bonus for launches.

#### Main features

- 15 channels and 500 posts a month in 1 workspace (Solo)
- 45 channels, 3 workspaces and 9 people (Team)
- API, analytics and a browser extension (every hosted plan)
- Self-hosting under AGPL-3.0

#### Pros

- Nothing has to go out unseen, because the review step is built into how it works.
- Solo has 15 channels at the price where Postiz gives you 5.
- Unlimited people start at $69 a month, on Ultimate.

#### Cons

- Solo stops at 500 posts a month. That's plenty for one account and tight for ten.
- Its pages don't mention a DM inbox or listening, so you'd answer people elsewhere. Capybaroar has a comment inbox that covers X.
- The hosted trial is a week, and agents take a little time to brief well.

Overall, pick OpenQuok when you want AI to do the first pass and still want the code. For hand-written threads, Postiz or TryPost feels closer.

```pricing openquok
```

### 5. Mixpost

```tool mixpost
best: Self-hosters who would rather pay once than every month
like: The free Lite version already posts to X
```

Mixpost is the odd one out in a good way. Its best plan for X isn't a subscription.

Lite is free and open source, and it posts to X, Facebook Pages and Mastodon. If you need threads, a queue, approvals or the inbox, Pro costs $299 once, with a year of updates. For an agency that already runs servers, that can look very good next to a monthly bill.

Now the part people miss. Mixpost Cloud doesn't support X at all. So a hosted Mixpost is out, whatever plan you pick, and you'll connect X with your own developer keys. It's a proper self-hosting tool or nothing, at least for this job.

#### Main features

- X, Facebook Pages and Mastodon (Lite, free)
- Threads, queue, approvals, inbox and templates (Pro)
- Unlimited users and accounts (Pro)
- The right to sell it as your own service (Enterprise)

#### Pros

- One payment covers unlimited accounts, so growth doesn't raise the price.
- Lite lets you test your server and X keys before spending anything.
- Agencies can turn it into their own product with the Enterprise license.

#### Cons

- No X on the cloud means no easy way out if hosting gets old. Xcalibruh or Capybaroar would be a fresh start in a browser.
- Threads need Pro, so thread writers face $299 before the first one.
- Backups are your job. A lost database takes your queue with it.

Overall, Mixpost makes sense if you're sure about self-hosting. If you're only curious, stay on Lite until you know.

```pricing mixpost
```

### 6. n8n

```tool n8n
best: Builders who want X as one step in a bigger workflow
like: The X node can post, reply, search, like, repost and send a DM
```

There's no post calendar in n8n's pages. What you get is a canvas, boxes, and the freedom to connect them however you like.

So why is it on a scheduler list? Because a lot of people don't need a calendar. They need "when a row in this sheet is approved, post it". In n8n you'd build that as a workflow, timing included, and it can touch more than 500 other apps on the way.

You can host the Community Edition for free. For X, you make a developer account and your own app, then paste its client ID and secret into n8n. Compared with Postiz, you do more building and get fewer limits on what you build. If you're already sold, read more about [n8n and X](/blog/best-n8n-nodes-for-x).

#### Main features

- Self-hosting with the Community Edition (free)
- 2,500 workflow runs a month, hosted by n8n (Starter)
- Every integration, with unlimited users and workflows (all plans)

#### Pros

- Your posting can react to real events in your other tools, which a calendar can't.
- Paying by run and not by person is kind to teams.
- The hosted trial needs no card.

#### Cons

- You're building the scheduler yourself, and that includes what happens when X says no. One option is to let n8n send posts to Xcalibruh's API, which has retries built in.
- Its pages don't mention X analytics, so you'd look elsewhere to learn what worked.

Overall, n8n is great when the post is the last step of a process. If you want to see next Tuesday on a calendar, it's the wrong shape.

```pricing n8n
```

### 7. Activepieces

```tool activepieces
best: A simple open source flow that sends a post
like: The X step works on the free plan
```

Activepieces is a gentler cousin of n8n: open source, in the cloud or on your servers, with more than 770 integrations.

Its X step is still called Twitter, which I find oddly comforting. It has two actions, create a tweet and create a reply. There are no X triggers, so a flow can't begin with a new mention. Threads aren't mentioned on the step's page either.

For "new blog post goes up, X hears about it", two actions may be all you need. You'll bring your own X developer app with paid access.

#### Main features

- 1,000 credits a month and up to 5 users (Free)
- 10,000 credits a month (Plus)
- The X step on every plan

#### Pros

- You can try it in the cloud without a card, a server or a time limit.
- Five people fit on the free plan, so a small team can share its flows.

#### Cons

- Two actions is a short list. n8n's X node also searches, deletes and sends DMs.
- No post calendar shows up in what I read, so planning a month by eye needs another tool, such as Capybaroar.

Overall, choose Activepieces for one or two small jobs. For anything with threads, go up the list.

```pricing activepieces
```

### 8. OldTweetDeck

```tool oldtweetdeck
best: People who miss TweetDeck and don't mind a manual install
like: Scheduled posts sit in a column next to your mentions
```

Some software is missed so much that somebody brings it back. OldTweetDeck is a free browser extension that restores the old TweetDeck, columns and all, with its code on GitHub.

You get columns for your timeline, mentions, searches, bookmarks and scheduled posts. No server and no developer app come into it. You download a zip, switch on developer mode in Chrome, Edge, Opera or Brave, and load the folder.

Do read the release notes before you use it on an account you love. An earlier one mentions account bans, and says it's at your own risk if you don't have X Premium.

#### Main features

- Columns for home, mentions, searches and bookmarks
- A column for scheduled posts
- Open code, with version 4.4.1 released on October 29, 2026

#### Pros

- It costs nothing, and there's no server to look after.
- You can watch a search and plan a post on the same screen.

#### Cons

- The account warning is serious. For a business account, I'd use a tool that connects through X's sign-in, like Xcalibruh.
- Safari isn't supported, and Firefox needs a special edition to keep it installed.

Overall, OldTweetDeck is a lovely throwback for a personal account. I wouldn't hang a company's posting plan on it.

```pricing oldtweetdeck
```

### 9. XDeck

```tool xdeck
best: Mac users who want open source columns for reading X
like: Every X List can have a column of its own
```

From here on, we're with the helpers. XDeck doesn't mention scheduling. It's a free Mac app that shows several columns of X side by side, and you post by hand through the X pages inside it.

I kept it because reading and planning go together. Put your niche's List in one column and your own profile in another, and you'll know what to write next. Compared with OldTweetDeck, it's an app and not an extension, and it shows X's own pages.

#### Main features

- Columns for Following, notifications, profiles or any X address
- Hidden ads, and videos that don't start by themselves
- Your own CSS and JavaScript

#### Pros

- The MIT license is short and relaxed, so you can tinker freely.
- Installing it with Homebrew takes one command.

#### Cons

- You can't plan ahead with it. Pair it with a real scheduler such as TryPost, or Xcalibruh in a browser tab.
- Its page doesn't mention Windows, so a mixed team can't share the habit.

Overall, get XDeck for watching X, and let another tool do the posting.

```pricing xdeck
```

### 10. Cyd

```tool cyd
best: Saving a copy of your X account, then clearing old posts
like: It runs on your computer and doesn't use X's API
```

Cyd doesn't post anything. It does the opposite: it backs up what you have on X, then deletes what you don't want anymore.

It belongs here for one reason. If you care enough about ownership to self-host a scheduler, you'll probably want your past posts on your own disk too. The free plan saves a searchable copy of your posts, likes, bookmarks and DMs. Then you can start your new schedule on a clean page.

#### Main features

- Backups for unlimited X accounts (Free)
- Deleting all your posts (Free)
- Keeping some posts and deleting the rest (Premium)

#### Pros

- Your archive stays with you and not on Cyd's servers.
- Backing up costs nothing, even with several accounts.

#### Cons

- It has no scheduling or analytics, so it's a one-day tool. You'd still need one of the first five, or Xcalibruh, for the days after.
- Picking which posts to keep needs Premium. On Free, delete means delete all of them.

Overall, run Cyd before you begin, take the backup, and carry on with your scheduler.

```pricing cyd
```

### 11. Raindrop.io

```tool raindrop
best: Collecting links and ideas before they become posts
like: Bookmarks and devices are unlimited on the free plan
```

Every scheduler has the same weakness: an empty queue. Raindrop.io helps with that end of the job.

It's a bookmark manager for links of every kind, with collections, tags and highlights. Save things while you read, and open the folder when it's time to write. It can share new bookmarks to your X timeline through IFTTT, but I wouldn't call that a schedule. It's more like thinking out loud.

#### Main features

- Unlimited bookmarks and collections (Free)
- Full-text search, saved pages and MCP (Pro)
- Apps for Mac, Windows, iPhone and Android

#### Pros

- You'll have something to write about on a slow week.
- Pro is $3 a month, which is less than most things you'd pair it with.

#### Cons

- Sharing to X depends on IFTTT, a second service that can break or change. An RSS feed into Xcalibruh gives you drafts to edit first.
- Its pages don't describe a direct import of your X bookmarks.

Overall, Raindrop.io is a good drawer for ideas. Just don't expect it to publish them on time.

```pricing raindrop
```

## Which one should you choose?

- **You want one tool that can live anywhere:** Postiz
- **X comes first, with polls and long threads:** TryPost
- **You like Docker and want an inbox too:** OpenPost
- **Agents write and you approve:** OpenQuok
- **You hate subscriptions:** Mixpost, on your own server
- **Posting is one step in a workflow:** n8n, or Activepieces if it's a small one
- **You want X handled, without keys or a server:** Xcalibruh
- **You want the same for lots of networks:** Capybaroar

A cheap way to decide: write down who fixes it when a post fails on a Saturday. If your answer is "me, happily", self-host. If you had to think about it, a hosted tool is worth the money.

```start
title: Skip the server
line: Sign in with X, plan your first week, and leave the keys, fees and retries to Xcalibruh.
```

## Frequently asked questions

### What is the best open source Twitter scheduler?

Postiz is the best starting point for most needs, since you can use it hosted or on your own server and it covers more than 30 networks. For someone who mainly uses X, TryPost is very close, with polls, long threads and detailed X numbers.

### Is there a completely free way to schedule posts on X with open source?

The software can be free: Postiz, OpenPost, OpenQuok and Mixpost Lite all have a version you can host for nothing. You'd still need a server, and X charges for posts that go through a developer app. OldTweetDeck avoids both, but its own notes include a warning about account bans.

### Do I need an X developer account to self-host a scheduler?

For Postiz, Mixpost, n8n and Activepieces, yes, and OpenPost asks you to bring your own network apps. Check OpenQuok's setup guide for its rules. If you'd rather avoid that step, Xcalibruh connects with a normal X sign-in, and you can compare it with other [schedulers that skip the developer account](/blog/best-x-schedulers-without-a-developer-account).

### Are Xcalibruh and Capybaroar open source?

No. Both are hosted products that run in your browser. They do have a REST API and MCP, so you can connect your own scripts and AI apps. Choose them when you want the work done, and choose Postiz or OpenPost when you want the code.

### Can I use n8n as a Twitter scheduler?

You can, if you're happy to build it. n8n's X node publishes posts through your own X app, and you design the rest of the workflow. You won't get a post calendar to look at. You can also let n8n handle the logic and pass the finished post to a scheduler with an API.

### Which license should I look for?

AGPL-3.0 and MIT are the two you'll meet on this list. For using a scheduler inside your own company, either is usually comfortable. If you want to change the code and offer it to other people as a service, read the full text or ask a lawyer, because AGPL has rules about sharing your changes.
