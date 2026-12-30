---
title: Postiz Pricing in 2027: Every Plan and What X Adds to the Bill
description: What Postiz costs in 2027, cloud and self-hosted, what X charges on top, worked examples for real setups, and 12 alternatives to compare it with.
keyword: postiz pricing
kind: pricing
subject: postiz
updated: 2026-12-30
cover: The Postiz logo beside a drawing about money
math: 100 x $0.015 = $1.50; 100 x $0.200 = $20; 300 x $0.015 = $4.50; 300 x $0.200 = $60; 12 x $29 = $348; 5 x $5 = $25; 3 x $6 = $18; 8 x $6 = $48; 10 x $5 = $50; 10 x $0.200 = $2
---

Postiz costs $29, $39, $49 or $99 a month in the cloud, and nothing at all if you run it on your own server. That second part is why many developers find it in the first place. It's also where the bill gets interesting, because a free scheduler still has to pay X for every post it sends.

So this is the full picture of Postiz pricing: the four cloud plans, the self-hosted version, what X adds in each case, and a few sums with real numbers. After that come 12 other tools at similar prices. I read all the prices on the tools' own sites on December 30, 2026.

## How much does Postiz cost?

```pricing postiz
```

A channel is one connected account. Your X profile is a channel, your LinkedIn page is another, and a second X profile is a third. Postiz's cloud plans differ mostly in how many channels you get and if you can bring other people in.

What they don't differ in is the technical stuff. The API, the command line tool, webhooks, MCP (the link that lets Claude or ChatGPT use a tool), threads, RSS auto-posting, CSV upload and analytics come with all four. So does an unlimited number of posts a month. You won't find the usual trick of hiding the API on the plan you can't afford.

## Which Postiz plan fits you?

**Standard is for one person.** You get 5 channels and no team. If you write everything yourself and post to X, LinkedIn, Bluesky, Threads and one more, you're done here.

**Team is for a second pair of hands.** The step from $29 to $39 buys five more channels, members and approvals. Even with three accounts, you'd need this plan the day somebody else has to log in.

**Pro is the bargain of the four.** It triples Team's channels, from 10 to 30, for $10 more a month. If you're near ten accounts already, I wouldn't spend long on the choice.

**Ultimate is for account collectors.** 100 channels for $99 suits an agency or somebody with a lot of niche pages. Below 30 accounts it buys you room you won't use.

There's a 7-day trial of the cloud version. A week is short, so have your accounts and a few posts ready before you start it.

## What X adds to a Postiz bill

X charges apps for posting. A plain post is $0.015. Put a link in it and it's $0.200, more than thirteen times as much. Who pays that depends on which Postiz you use.

**In the cloud, X is included.** You connect your profile and post. No developer account, no separate invoice.

**On your own server, X bills you.** You need your own X developer app, and each post goes on your tab. Here's what that looks like in a month:

| Posts to X in a month | All plain text | All with a link |
| --- | --- | --- |
| 100 | $1.50 | $20 |
| 300 | $4.50 | $60 |

Plain text is pocket change. Links are where "free" stops being free: at 300 link posts, X alone takes more than Postiz's Pro plan costs. A thread counts per post too, since every part is its own post on X.

## Three worked examples

**You, X and four other networks.** That's 5 channels, so Standard at $29 a month. Pay monthly for a year and it's $348. Sharing a link every day doesn't change that number.

**You and an editor, eight channels.** Standard is out twice over, on channels and on people. Team at $39 covers both.

**A developer with a spare server.** Postiz is $0. Say you publish 100 posts a month to X and 10 of them have links. The links come to $2, and the other 90 cost less than that together. Add your server, plus the evening you'll lose when an update goes sideways. If you enjoy that sort of evening, it's a great deal.

## How to pay less for Postiz

- Count your channels first. Retire the profile you haven't touched since spring, and you may fit a smaller plan.
- Compare Team with Pro before you pick Team. The gap is small and the extra room is big.
- If you self-host, keep links out of posts that don't need them. One link post costs as much as 13 plain ones.
- If you self-host only to save money, add up the hours as well. The $29 plan could be the cheaper one.
- Check the AI limits on the pricing page if you plan to make lots of pictures or clips with it.

## Is Postiz worth it?

For people with many channels, yes. 30 channels for $49 is hard to match, and there's an open-source version to fall back on if you ever leave the cloud. Technical teams get a lot from the first plan too.

It's a weaker deal if you have two or three accounts and want a colleague in there, because Standard has no team at all. And the pages I read don't mention X polls or a phone app, so if either matters, ask before you pay.

## 12 alternatives to compare with Postiz

Here's how the others line up on price and on X:

```tools
capybaroar | Social media run by an agent, with people included
xcalibruh | X from Claude, ChatGPT, code or a calendar
claritia | Posts, emails and forms on a free plan
zernio | A posting API priced per account
buffer | Paying for a few channels only
publer | The smallest paid plan with X
nuelink | Auto-posting from blogs and shops
typefully | Writing threads on a clean page
hypefury | Selling, if you have an X developer app
contentstudio | Finding content and planning it
socialbu | Automations and keyword tracking
recurpost | Libraries of posts that repeat
```

### 1. Capybaroar

```tool capybaroar
best: Anyone who likes Postiz's reach but wants the work done for them
like: Three people and an inbox on the same $29 that buys one seat at Postiz
```

Put Capybaroar's first plan next to Postiz Standard and the price is identical. What you get for it isn't. Postiz gives one person five channels. Capybaroar gives three people three accounts, plus an inbox where comments from X, Instagram, LinkedIn Pages and others arrive together.

The bigger difference is who does the work. Postiz hands you good parts and an API. Capybaroar has an agent that takes a sentence such as "we're closed next week, tell everyone" and writes a version for each network. You read them, say yes, and they're scheduled. Ask from ChatGPT, Claude or Cursor if you'd rather stay there.

It's friendly to builders too, with a REST API and MCP on every plan. X's fees are in the price, and polls, which I couldn't find on Postiz's pages, are there as well.

#### Main features

- 14 networks, with a calendar, queue and unlimited posts (Creator)
- X threads up to 25 posts, polls and reply settings (Creator)
- CSV upload, RSS feeds and evergreen posts (Creator)
- Client approvals and shareable reports (Pro)

#### Pros

- Your first two teammates cost nothing extra.
- You can answer comments where you plan posts, which Postiz's MCP connection can't do for you.
- 14 days to try it without a card, twice as long as Postiz's trial.

#### Cons

- Fewer accounts for the money: 5 on Pro, where Postiz has 30. Agency is the plan for a big collection.
- No self-hosted version, so if owning the server is the point, stay with Postiz.

Overall, Capybaroar is what I'd compare first if you came to Postiz for its networks and not for its source code.

```pricing capybaroar
```

### 2. Xcalibruh

```tool xcalibruh
best: Developers and AI users whose audience is on X
like: An API, webhooks and MCP with X's link fee already paid
shot: /blog/xcalibruh/chat.webp
alt: A chat that asks for a week of posts and gets them from Xcalibruh
caption: Ask in a chat, get a planned week
```

A lot of people look at self-hosting for one job: getting posts from a script or an AI chat onto X without a big bill. Xcalibruh does that job as a normal subscription.

There's a REST API and webhooks, so your cron job or n8n flow can create posts with a web request. There's MCP for Claude, ChatGPT and Cursor, where new posts stay drafts until you ask to schedule them. And links, the expensive part of running your own X app, are inside the $29. Remember the 300 link posts from the table above? Here they'd add nothing.

It also cares about what happens when things break. Posts are checked for length, pictures and threads before they go, a failed one is tried again, and a thread picks up at the part that failed. On your own server, that's you in pajamas reading logs.

#### Main features

- Unlimited posts, threads, polls, quotes and video (Creator)
- REST API, webhooks and MCP (Creator)
- CSV upload, plus RSS items turned into drafts or queued posts (Creator)
- 5 brands, unlimited people and client approvals (Pro)

#### Pros

- No X developer app to register and no second bill from X.
- Three X accounts and three people on the first plan.
- If a post can't go out after all, an email tells you why.

#### Cons

- X is the only network. Capybaroar has the same starting price and covers 13 more.
- It isn't open source and there's no free plan, though the trial runs 14 days with no card.

Overall, choose Xcalibruh when X is the channel that counts and you'd rather write scripts than maintain a scheduler.

```pricing xcalibruh
```

### 3. Claritia

```tool claritia
best: Founders who'd self-host to save money but really need customers
like: The free plan has X, email and forms together
```

If the $0 on Postiz's self-hosted version is what caught your eye, look at this $0 too. Claritia's free plan needs no server. It comes with one social account, a calendar and queue, a comment inbox, 500 emails a month and as many forms as you like.

Tia, the AI agent inside, starts from a goal. Tell her you're opening a beta in March, and she plans the campaign and drafts the posts, the email and the sign-up form. You approve each one. Sign-ups are then counted for each post, a question Postiz's channel plans aren't built around.

Past one account you'd pay $59 a month for Growth, which is more than Postiz Pro. You'd be buying an email and form tool in the same go, so count what those cost you now.

#### Main features

- X, LinkedIn, Instagram and Facebook posts with 100 AI credits (Free)
- Landing pages, forms and email workflows (Free)
- 5 social accounts, unlimited teammates and CRM sync (Growth)

#### Pros

- A free start without touching a terminal.
- Posts and sign-ups are counted together, so you know which post did the selling.

#### Cons

- Four social networks against Postiz's 30 or more. Capybaroar fills in TikTok, YouTube and the rest.
- You can't schedule X posts to it from Claude or ChatGPT. Tia does that inside Claritia, and Xcalibruh does it from your chat.

Overall, Claritia makes sense when posting is one step on the way to a mailing list or a launch.

```pricing claritia
```

### 4. Zernio

```tool zernio
best: Developers who need a posting API inside their own product
like: The first two accounts are free with every feature
```

Zernio, once called Late, is an API first and a dashboard second. It bills per account: two are free, the next eight are $6 each. Five accounts come to $18 a month, and ten come to $48, about what Postiz asks for thirty.

X's fees aren't in there. Zernio passes them on at X's own rates from a balance you fill up in advance. You don't need your own developer app, though, which removes the fiddly half of self-hosting Postiz.

#### Main features

- Posting, analytics and an inbox for every account (Free)
- Threads and replies on X (Free, X's rates extra)
- Works with n8n, Make and Zapier

#### Pros

- Two accounts can stay free for as long as you like.
- The price per account falls to $3 after the tenth.

#### Cons

- Links to X are charged at X's rate, so a link-heavy feed costs more. Xcalibruh and Capybaroar include them.
- It expects someone who can make API calls. A marketer would be happier in Postiz's calendar.

Overall, Zernio suits a product that posts for its users. For your own accounts, a scheduler is less work.

```pricing zernio
```

### 5. Buffer

```tool buffer
best: One person with a handful of channels
like: You pay for the channels you have and no more
```

Buffer sells channels one at a time, at $5 each a month on Essentials with yearly billing. Five channels are $25, a little under Postiz Standard. Ten are $50, and Postiz Team holds ten for $39, so the crossing point is around eight.

The free plan is a real one: 3 channels, X included, with 10 posts waiting on each. The API is on it too.

#### Main features

- 3 channels, a calendar and the AI Assistant (Free)
- Unlimited posts and threads under fair use (Essentials)
- Unlimited users and approvals (Team)

#### Pros

- iPhone, Android and Mac apps, where Postiz's pages list none.
- You can reply to X comments from its inbox on any plan.

#### Cons

- It doesn't make X polls. Capybaroar and Xcalibruh do.
- Approvals double the price of each channel, so a team with many accounts pays a lot.

Overall, Buffer beats Postiz on price for small setups and loses once your list of accounts gets long.

```pricing buffer
```

### 6. Publer

```tool publer
best: Tight budgets that still need X
like: Paid plans that start at $5 a month
```

Next to Postiz's $29, Publer's starting price looks like a typing error. It isn't, but it's the price at the bottom of a slider that climbs with accounts and members. Set the slider to your own numbers before you celebrate.

Professional has X, threads and RSS automations. The API and MCP, free of extra charge on every Postiz plan, wait for Business here.

#### Main features

- X with polls and threads up to 25 posts (Professional)
- Analytics, best times and recycling (Business)
- iPhone and Android apps

#### Pros

- One or two accounts cost very little.
- Every tenth account is free.

#### Cons

- The free plan leaves out X, so testing it there means a trial.
- If you run several X accounts, you'll repeat yourself: each post can go to only one of them.

Overall, Publer is the cheap way in for non-developers. If you came for the API, compare its Business price with Postiz Standard.

```pricing publer
```

### 7. Nuelink

```tool nuelink
best: Blogs, shops and podcasts that want posts made from new items
like: Ten channels on the first plan
```

Nuelink watches your blog, store or podcast and posts when something new appears. For $24 a month you get 10 channels, double Postiz Standard and five dollars less. Yearly billing takes it to $16.

Look hard at X before you commit. Posting there runs on daily credits: one for a plain post, ten for a post with a link. On Standard, X gets 10 posts with links a month at most, and a blog feed is all links.

#### Main features

- Feeds from blogs, shops and podcasts (Standard)
- API and MCP (Standard)
- Threads and automatic retweets on X (Standard)

#### Pros

- More channels per dollar than Postiz at the low end.
- Yearly billing cuts a third off.

#### Cons

- A post is skipped when your X credits run out. Capybaroar and Xcalibruh take RSS feeds too, with X's link fee included.
- One member on Standard, and approvals are still marked as coming soon.

Overall, Nuelink is good value for Pinterest or Facebook feeds, less so for sending articles to X.

```pricing nuelink
```

### 8. Typefully

```tool typefully
best: Solo writers who care about the editor
like: A year for $99
```

Compare a year with a year. Postiz Standard paid monthly comes to $348, while Typefully Creator is $99 for one person's set of accounts. If you write threads and post to X, LinkedIn and Bluesky, that's a big difference.

You do lose reach. Typefully covers six networks and has no Instagram or TikTok, and I found no RSS or CSV upload on its pages.

#### Main features

- 10 posts a month with polls, the API and MCP (Free)
- 1,000 posts a month, X analytics and AI writing (Creator)
- Unlimited users and draft comments (Business)

#### Pros

- API access on the free plan, handy for a quick script.
- Up to 20 photos or videos in one X post.

#### Cons

- Creator is sold by the year only, so there's no cheap month to try.
- Each extra set of accounts is charged on Business. With three X accounts, Xcalibruh's flat price is easier.

Overall, Typefully wins for one writer. Postiz wins for one person with accounts all over the place.

```pricing typefully
```

### 9. Hypefury

```tool hypefury
best: Creators with something to sell on X
like: Autoplug and auto DMs from $6 a month
```

Hypefury has something in common with self-hosted Postiz: you bring your own X developer app and X bills you. The difference is that Hypefury runs the server.

At $6 a month for X alone, it's a cheap base. Postiz's plugs can comment on a post that does well, and Hypefury adds automatic DMs on X and Instagram to that.

#### Main features

- Autoplug, auto DMs and evergreen posts (Flexible)
- All 7 platforms and MCP (Creator)
- Keyword watching with Sonar (Pro)

#### Pros

- You can pay for a single platform.
- The trial is 7 days without a card.

#### Cons

- Setting up a developer app is a chore. In Xcalibruh you connect X and that's the end of it.
- CSV upload doesn't work for X, so a month of posts goes in by hand. Xcalibruh takes up to 500 rows at once.

Overall, Hypefury is for sellers who are fine with a small extra bill from X.

```pricing hypefury
```

### 10. ContentStudio

```tool contentstudio
best: Marketers who post links from many sources to networks besides X
like: Content ideas and planning in one place
```

ContentStudio starts at $29 a month, just like Postiz, and both give you 5 accounts for one user.

X is the weak spot. The help pages give Standard 45 X credits a month, enough for 3 posts with links. Another 300 posts cost $10 a month.

#### Main features

- 5 accounts and X threads (Standard)
- Inbox, approvals and RSS posting (Advanced)
- Client approvals (Agency Unlimited)

#### Pros

- There's an API-only plan at $19 a month, if you only want to post from code.
- 30 days to get your money back.

#### Cons

- Every part of a thread uses a credit, so a daily poster runs out. Postiz's cloud has unlimited posts.
- RSS posting starts on Advanced, at more than twice the price.

Overall, take ContentStudio for its research side, and only if X is a small part of your week.

```pricing contentstudio
```

### 11. SocialBu

```tool socialbu
best: Small teams that watch keywords as well as post
like: Eight accounts on the $29 plan
```

At the same $29, SocialBu gives you 8 accounts to Postiz's 5. It also tracks X posts by keyword, which Postiz's pages don't list.

The trade is a limit of 750 posts a month on Starter. Spread over eight accounts, that's around three a day for each, so most small brands will be fine.

#### Main features

- X posts, threads and one listening stream (Starter)
- Posting from RSS feeds
- Inbox for X replies and workspaces (Growth)

#### Pros

- More accounts than Postiz for the same money.
- You can import threads from a CSV file.

#### Cons

- Replying to people on X takes the $79 Growth plan. Capybaroar has its inbox on the $29 one.
- The free plan is 10 posts for life and has no X.

Overall, SocialBu fits if keyword tracking is worth more to you than an open API and unlimited posts.

```pricing socialbu
```

### 12. RecurPost

```tool recurpost
best: Freelancers with posts worth repeating
like: Two accounts for $9 a month
```

RecurPost is built on libraries: fill one with tips, set a schedule, and it keeps going around. Postiz can repeat posts too, but here it's the main event.

$9 gets you 2 accounts and $25 gets you 5, slightly below Postiz Standard. Posts with links to X are extra at $0.20 each, paid from a wallet you top up.

#### Main features

- Recurring libraries on 10 networks (Starter)
- 5 accounts and the Chrome extension (Personal)
- Approvals and white-label reports (Agency)

#### Pros

- A cheap start for somebody with two profiles.
- The 14-day trial doesn't want your card.

#### Cons

- The X wallet is prepaid, and its smallest top-up costs more than a month of Starter. Xcalibruh has evergreen posts with links included.
- Approvals arrive at $79, twice what Postiz Team costs.

Overall, RecurPost is a fair choice for repeating tips without links, on a small number of accounts.

```pricing recurpost
```

## Which one should you pick?

Start with your accounts, then your patience for servers.

- **Ten or more accounts, all over the internet:** Postiz Pro. It's the best price here for that.
- **You love running your own software:** Postiz, self-hosted, with an eye on link posts.
- **Several networks, a small team, and you'd like help writing:** Capybaroar.
- **X first, from an AI chat or your own code:** Xcalibruh.
- **A launch with emails and a sign-up page:** Claritia, starting free.
- **One to five channels and simple needs:** Buffer or Publer.

If two tools tie, look at which one your colleague could use without calling you. That's often worth more than five dollars. There's a longer look at each in these [Postiz alternatives](/blog/postiz-alternatives), and a separate post on [X API pricing](/blog/x-api-pricing) if you're leaning towards your own server.

```start
title: Skip the server, keep the API
line: Connect X, call the API or ask Claude for a draft, and leave X's fees to Xcalibruh. 14 days, no card.
```

## Frequently asked questions

### Is Postiz free?

Yes, if you host it. The code is open source, and you supply the server and an X developer app. For the cloud you pay from $29 a month once the 7-day trial is over.

### Does Postiz charge extra for X?

Not in the cloud, where X is included on every plan. Host it yourself and X bills your developer app, at $0.015 per plain post or $0.200 when there's a link.

### How many X accounts can I add to Postiz?

Each X account takes one channel, so the plan's channel count is your ceiling: 5 on Standard, 10 on Team, 30 on Pro and 100 on Ultimate. Your other networks use up the same channels.

### Which Postiz plan do I need for a team?

Team, at $39 a month, is the first one with members and approvals. If you only have three accounts and three people, Capybaroar and Xcalibruh include that many seats on their $29 plans.

### Is self-hosting Postiz cheaper than the cloud?

For plain posts, usually, if you already have a server and don't count your time. For links it depends on volume. At X's rate, 300 link posts in a month cost $60, and that's before the server.

### What's the best Postiz alternative for posting from Claude or ChatGPT?

For X alone, Xcalibruh: ask in your chat and the drafts show up on your calendar. For many networks at once, Capybaroar works the same way and writes a version for each. Postiz connects to both apps too, so you may already be set.
