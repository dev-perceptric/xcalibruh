---
title: 14 Best Ways to Post to X From n8n in 2027
description: Use n8n's own X node or send an HTTP request to a posting API. 14 ways to post to X from n8n, compared on setup, X's fees, limits and price.
keyword: n8n twitter
kind: list
updated: 2026-12-30
cover: The logos of Xcalibruh, Capybaroar, n8n, Postiz and Buffer, each on a block
math: 120 x $0.200 = $24; 120 x $0.015 = $1.80
---

The workflow runs. Every node is green. The last one says X, it's red, and the error is about permissions.

If that's your evening, welcome. n8n does have an X node, and it works, but it brings a developer account, an app, a client ID and a secret with it. There's another way that many n8n users never consider: skip the node and send a normal HTTP request to a tool that already has access to X.

So this is a list of ways and not only of nodes. Fourteen of them, from n8n's own to small APIs, with what you have to set up and who pays X. I read all prices on the tools' websites on December 30, 2026.

## The two ways out of n8n

**The X node.** It's built in. You register your own X app, paste the credentials, and n8n talks straight to X. You pay X's rates and live with its limits.

**The HTTP Request node.** You call somebody's API with a key. That tool holds the X connection, and it might add a schedule, retries or a calendar. A few of these tools also list n8n among their connections, so check for a ready-made node before you write the request by hand.

The first gives you the most control. The second gives you the most sleep.

## What decides between them

**Links.** X charges your app $0.015 for a post and $0.200 for a post with a link. If your workflow shares four links a day, that's 120 a month and $24. Without links it's $1.80. Some APIs below include that cost, some pass it on, and some limit or remove links.

**What the post is.** A line of text is easy anywhere. For threads, polls or video, check the tool and don't assume.

**Time.** n8n can wait until 9am. It can't show your colleague what's planned for 9am.

**The second run.** Workflows get run twice. Yours will too, probably while you're testing. A step where posts sit as drafts or on a calendar has saved many people from an embarrassing double.

**Errors.** With the node, an error is a red box and it's yours. With a good posting tool, the first few problems are handled before you hear of them.

## 14 ways to get a post from n8n to X

```tools
xcalibruh | Posting to X without an X developer app
capybaroar | One step that posts to 14 networks
n8n | Replies, searches, likes and DMs on X
postiz | A scheduler you can host next to n8n
buffer | A free queue at the end of a workflow
zernio | An API that connects to n8n, two accounts free
typefully | Leaving drafts for a writer
publer | API access for a small monthly price
postforme | Simple posts from $10 a month
uploadpost | Sending video files
bundlesocial | Client platforms with many accounts
xapi | X actions the node doesn't have
outstand | Developers who keep their own X app
getxapi | Very cheap calls, with a caveat
```

### 1. Xcalibruh

```tool xcalibruh
best: Workflows that decide what to say and shouldn't worry about how it gets there
like: One HTTP Request node replaces the X app, the wait step and the error branch
shot: /blog/xcalibruh/calendar.webp
alt: An Xcalibruh calendar filled with a week of X posts
caption: What your workflow sent, in a form your team can read
```

Look at a typical X workflow in n8n. There's a trigger, something that writes the text, a wait until morning, the X node, an IF for errors, a retry, a message to Slack. Two of those nodes are your idea. The rest is plumbing.

With Xcalibruh the plumbing is one HTTP Request node. You send the post to its REST API with the time you'd like, and it lands on the calendar. The wait step can go. So can the retry branch, because a failed post is tried again there, and a thread continues from its broken part. If it can't be fixed, you get an email with the cause.

It also closes the loop. Webhooks can call an n8n workflow when a post has gone out or failed, so you can log it, or tell the team.

On X itself you're not limited to a line of text. Threads can have 25 parts, and polls, quotes, video and reply settings are supported. No X app is needed on your side, and X's fees are in the price. Those 120 link posts would add nothing.

And if your workflow is "AI writes five posts from a transcript", have a look at the MCP connection. Claude or ChatGPT can put drafts straight on the calendar, and that workflow can retire.

#### Main features

- REST API and webhooks (Creator)
- Unlimited posts on 3 X accounts, links included (Creator)
- Threads, polls, quotes, GIFs and video (Creator)
- RSS feeds and CSV upload, without a workflow (Creator)
- 5 X accounts and unlimited people (Pro)
- 30 X accounts and a credit limit per brand (Agency)

#### Pros

- You never open X's developer portal.
- Colleagues get a calendar they can change, and your workflow doesn't have to know.
- The cost is the same in a wild month, so a loop gone wrong is only embarrassing.

#### Cons

- It publishes. It doesn't search X, like posts or send DMs, so keep n8n's X node for those.
- It costs $29 a month, which is more than X's own fees if you post plain text now and then.
- LinkedIn and friends aren't covered. Capybaroar takes the same kind of request for those.

Overall, Xcalibruh is the best way to post to X from n8n if you want to set it up once. Your workflow stays short, and short workflows break less.

```pricing xcalibruh
```

### 2. Capybaroar

```tool capybaroar
best: Workflows with an X node, a LinkedIn node, a Facebook node and so on
like: n8n is on its list of apps it works with
```

Count the credentials in your n8n. If five of them are social networks, you know how it goes: one expires, the workflow stops halfway, and now it's on Facebook but not on X.

Capybaroar puts 14 networks behind one connection. Send the post, name the networks, and it deals with each of them. X's charges are included, and X threads, polls and reply settings work.

It pairs well with n8n for another reason. n8n is great at noticing things and Capybaroar's agent is good at wording them. Pass on the facts, then ask the agent, in the app or through ChatGPT or Claude, to write a version for each network. The drafts wait for approval unless you've asked for them to be scheduled.

You also get what no node offers, a shared inbox with the comments from X and six more networks.

#### Main features

- REST API and MCP (Creator)
- 14 networks, unlimited posts, queue and best times (Creator)
- RSS feeds and evergreen posts (Creator)
- Analytics and comment inbox (Creator)
- Client approvals, 5 brands (Pro)

#### Pros

- One credential in n8n instead of a drawer full.
- Adding Threads or Bluesky later doesn't mean a new branch.
- Pictures can be made there, so your workflow doesn't need an image step.

#### Cons

- The number of accounts is the limit, 3 on Creator and 5 on Pro. For many client accounts, look at Agency.
- X DMs aren't supported. n8n's own node sends those.
- It's more than you need for X alone. Xcalibruh is made for that.

Overall, use Capybaroar when "post to X" is only the first line of the request. It keeps a growing workflow small.

```pricing capybaroar
```

### 3. n8n

```tool n8n
best: Anything on X that isn't only posting
like: Post, reply, search, like, repost, DM and lists in one node
```

The built-in way. n8n's X node publishes, answers and deletes posts. It searches and likes, sends DMs, finds users and fills your X Lists. That's more than any posting API here does for you with one node.

The setup is where people get stuck. You need an X developer account, an app, and its client ID and secret in n8n's credentials. X's rate limits apply, and X bills your app by use.

My suggestion is to split it. Use this node to read and react, where nothing else is as handy. Send the posts themselves through Xcalibruh or another tool with a calendar.

#### Main features

- X node with nine kinds of action (every plan)
- Self-hosting (Community Edition, free)
- 2,500 runs a month, hosted (Starter)
- 10,000 runs a month (Pro)

#### Pros

- No third company between you and X.
- For a few plain posts, it's the cheapest route: cents per month, plus your server.

#### Cons

- You own every error, limit and expired credential.
- Polls aren't on the node's list, and a thread means chaining replies yourself.
- There's no calendar, so the plan lives in your head.

Overall, the X node is a must for reading and reacting. For publishing, it's fine until somebody else needs to be involved.

```pricing n8n
```

### 4. Postiz

```tool postiz
best: People who host n8n and wouldn't mind hosting one more thing
like: Open source on both ends
```

Postiz says it connects to n8n, and the two suit each other. n8n decides, Postiz schedules, and both can run on your own machine.

A caution before you spin up the container: self-hosted Postiz needs your own X developer app, so you haven't escaped that part. The cloud version includes X, starting at $29 a month for 5 channels.

#### Main features

- API, webhooks, command line and MCP (Standard)
- 30+ networks with a calendar (Standard)
- Team members and approvals (Team)

#### Pros

- Nothing leaves your server, if that's a rule at work.
- Plugs can repost or comment when a post takes off, so you can delete a workflow.

#### Cons

- Two self-hosted tools mean two sets of updates.
- No polls for X are mentioned. Send those to Xcalibruh.

Overall, Postiz is the scheduler that thinks like n8n does.

```pricing postiz
```

### 5. Buffer

```tool buffer
best: Light workflows on no budget
like: API access on the free plan
```

Buffer lists n8n among its connections and offers its API on every plan, Free included. So your workflow can fill a queue, and Buffer posts from it to X.

The free queue holds 10 posts for each channel. For one post a day that's a comfortable week and a half.

#### Main features

- 3 channels and the API (Free)
- Unlimited posts and threads of up to 25 (Essentials)
- Approvals (Team)

#### Pros

- You can test the entire idea without paying anyone.
- Non-technical people understand it in a minute.

#### Cons

- Your workflow has to deal with a full queue when all 10 places are taken.
- X polls aren't possible.
- Costs climb per channel. Three X accounts are included in Xcalibruh Creator, for comparison.

Overall, Buffer is a great first end point. Many workflows never need more.

```pricing buffer
```

### 6. Zernio

```tool zernio
best: Workflows where X's fees should be visible, not hidden
like: It names n8n as a connection, and two accounts are free
```

Zernio is an API without much around it. It connects to n8n, posts to X with threads and replies, and doesn't ask you for a developer app.

X's own fees are extra, taken from a prepaid balance without a markup. So a text workflow costs almost nothing and a link workflow costs what X charges.

#### Main features

- 2 accounts with all features (Free)
- $6 for each of accounts 3 to 10
- Scheduling and analytics per account

#### Pros

- Near zero cost for one or two quiet accounts.
- You skip X's developer setup.

#### Cons

- Keep an eye on the balance, or let a workflow do it.
- With daily links, a plan that includes X's fees works out calmer.

Overall, Zernio is the closest you'll get to the X node without X's paperwork.

```pricing zernio
```

### 7. Typefully

```tool typefully
best: AI drafts that a person should fix first
like: Your workflow writes, a good editor waits
```

If the text comes from a language model, I'd rather it went to a draft than to the public. Typefully has an API on every plan and is a lovely place to edit.

Threads, polls and auto-plugs are there for X. The free plan has 10 posts a month, and Creator has 1,000 for $99 a year.

#### Main features

- API and MCP (Free)
- X analytics and unlimited media (Creator)
- Comments on drafts and roles (Business)

#### Pros

- The editor makes it pleasant to do the human part.
- Low yearly price for a single writer.

#### Cons

- There's no monthly Creator plan.
- Feeds, CSV files and evergreen posts aren't mentioned, so n8n has to supply all of it. Xcalibruh has them built in.

Overall, choose Typefully when your workflow is a co-writer and not a publisher.

```pricing typefully
```

### 8. Publer

```tool publer
best: A regular scheduler with an API that doesn't cost much
like: Business has the API from $10 a month
```

Publer's API and MCP come with Business, from $10 a month or $8 billed yearly. For that you get a full scheduler with analytics, recycling and best times.

Its pages don't mention n8n, so plan on the HTTP Request node.

#### Main features

- X with polls and 25-post threads (Professional)
- API, MCP and analytics (Business)
- RSS automations (Professional)

#### Pros

- An API, a calendar and analytics together rarely cost this little.
- The 14-day Business trial is long enough to build and test.

#### Cons

- Each X account needs its own post, so loop over them in n8n.
- Daily limits apply. A workflow that posts in bursts should be tested early.

Overall, Publer is a thrifty choice for one brand.

```pricing publer
```

### 9. Post for Me

```tool postforme
best: Small jobs with few links
like: One price for unlimited connected accounts
```

A plain posting API: create, schedule, publish, for nine platforms. In Quick Start mode it uses its own X app, so you don't need one.

That mode has a cap on X. The $10 plan gets 420 X posts a month, only 20 of them with links, under limits that start on January 4, 2027.

#### Main features

- 1,000 posts a month (Pro 1k)
- Quick Start, without your own X app
- White Label, with your X app and no such cap

#### Pros

- Ten dollars gets you from n8n to X with very little setup.
- Accounts are unlimited, since you pay per post.

#### Cons

- Twenty links a month is less than one a day. For a news workflow, look to Xcalibruh.
- Threads aren't mentioned on the pages I read.

Overall, Post for Me is neat for status updates and announcements in plain text.

```pricing postforme
```

### 10. Upload-Post

```tool uploadpost
best: Workflows that produce clips
like: Send a file once, reach up to 22 networks
```

Plenty of n8n workflows end with a video. Upload-Post takes the file and sends it to X, TikTok, YouTube and others in one call.

X is on every plan. Links are removed from X posts, though, unless you add the link option for $19 a month.

#### Main features

- 10 uploads a month, 2 profiles (Free)
- Unlimited uploads (Basic)
- White label (Professional)

#### Pros

- It takes the pain out of uploading media to each network.
- You get a dashboard as well as the API.

#### Cons

- A caption with a link arrives on X without it. Good to know before a launch.
- Ten uploads are gone after a day or two of testing.

Overall, Upload-Post is a specialist. Use it for video, and another end point for articles.

```pricing uploadpost
```

### 11. bundle.social

```tool bundlesocial
best: Agencies running one workflow for a hundred accounts
like: You pay per organization and not per account
```

Pro is $100 a month with unlimited social accounts and 10,000 posts. If n8n runs the marketing for many clients, that math gets good quickly.

X is billed at X's own rates from prepaid credits. When those are empty, X posts fail while the other platforms go on, so add an alert.

#### Main features

- 20 posts a month and API access (Free)
- 10,000 posts, unlimited accounts, analytics (Pro)
- 100,000 posts (Business)

#### Pros

- Client number fifty costs nothing extra.
- A calendar and bulk posting come with the dashboard.

#### Cons

- $100 is steep for a handful of accounts. Capybaroar Agency has 30 for $99, with X's fees inside.
- X threads and polls aren't mentioned.

Overall, bundle.social makes sense above thirty accounts or so.

```pricing bundlesocial
```

### 12. X API

```tool xapi
best: Calling X yourself for things the node leaves out
like: Every feature X offers to developers
```

You can also point the HTTP Request node at X. Same developer app, same bill as the built-in node, but you may use anything in X's documentation, such as polls or trends.

Reading your own posts and followers costs $0.001 per item, so a small analytics workflow is nearly free.

#### Main features

- $0.015 per post, $0.200 with a link
- $0.005 to read a post, $0.010 to read a user
- A spending limit you set yourself

#### Pros

- No middleman and no monthly fee.
- The spending limit is a good seat belt for loops.

#### Cons

- You write the requests, the sign-in and the error handling.
- There's no scheduler. n8n does the timing, or Xcalibruh does it all.

Overall, go direct when you need something special. For plain posts, the built-in node is less work.

```pricing xapi
```

### 13. Outstand

```tool outstand
best: Developers who have an X app and want everything else simplified
like: Unlimited accounts on 12 networks from $19 a month
```

Outstand is an API for posting, replying and reading results on 12 networks. Eight of the others run on its own keys, but X needs yours. You add them once.

There isn't a free trial. The first month is paid before you can call anything.

#### Main features

- 3,000 posts a month, webhooks and MCP (Pay as you go)
- 50,000 posts and several organizations (Business)

#### Pros

- A clean way to add other networks if your X app exists already.
- Replies and analytics are in the same API.

#### Cons

- It doesn't spare you the X developer app, which is why most people look past the node.
- It's no calendar app, so your team won't see a plan.

Overall, Outstand is for builders who've already done the hard part.

```pricing outstand
```

### 14. GetXAPI

```tool getxapi
best: Hobby projects that count fractions of a cent
like: A fifth of a cent to create a post, and no developer account
```

GetXAPI is last because of what it is, a third-party API that isn't connected to X Corp. It's cheap and wide, with 77 endpoints for reading, posting, liking, following and DMs. Those 120 posts would cost about a quarter of a dollar.

Ask yourself how much the account matters. For a brand's main account, I'd use a tool that connects through X's normal sign-in.

#### Main features

- Pay as you go, 10,200 calls for $10
- 40,000 calls a month (Pro)
- Alerts for new posts from chosen accounts (Monitoring)

#### Pros

- It reads and writes, so one key can feed a whole workflow.
- Credits on pay as you go don't expire.

#### Cons

- It's not an official route, and that's a risk you carry.
- No scheduler or dashboard is mentioned. You'd bring both.

Overall, GetXAPI is fun for experiments. Keep the company account on something steadier, like Xcalibruh.

```pricing getxapi
```

## Three small habits that save a workflow

**Send drafts first.** For the first week, let n8n create drafts and publish by hand. You'll catch the empty variable that turns into "New post: undefined".

**Store an ID.** Write down which article or order you've already posted, and check it at the start. It's the simplest cure for doubles.

**Move the clock out of n8n.** Give the post a time and let the posting tool wait. If your server restarts at 8:59, the 9:00 post still goes out.

## Which way should you take?

- **You want posts on X and no X paperwork:** Xcalibruh.
- **X and a row of other networks:** Capybaroar.
- **Search, likes, replies and DMs:** the X node in n8n.
- **Free, light and friendly:** Buffer, or Zernio for quiet accounts.
- **Everything on your own server:** Postiz, with your X app.
- **Files instead of text:** Upload-Post.

Plenty of people use two. The node listens, the API publishes. If you're now wondering whether you need n8n for this, [some n8n alternatives](/blog/n8n-alternatives) skip the canvas, and [posting APIs for X](/blog/best-x-posting-apis) covers the code side.

```start
title: Swap the X node for one request
line: Connect X, create an API key, and send your first post from n8n to a real calendar. 14 days, no card.
```

## Frequently asked questions

### Does n8n have a Twitter or X node?

Yes. It can post, reply, delete, search, like, repost, send DMs, look up users and add people to lists. You need an X developer account and your own app to connect it, and X charges your app for what it does.

### Can I post to X from n8n without a developer account?

Yes, with the HTTP Request node and a posting tool's API. Xcalibruh and Capybaroar include access to X and its fees in their plans. Zernio and Post for Me also work without your own app, with fees or caps on X.

### How do I post a thread to X from n8n?

With the X node, you post the first part and then reply to it, one node or loop at a time, and handle it yourself if part four fails. With Xcalibruh you send a thread of up to 25 parts as one item, and it carries on from the broken part if X hiccups.

### Is there a ready-made Xcalibruh node for n8n?

You use n8n's normal HTTP Request node with Xcalibruh's REST API. For news in the other direction, add a webhook, so n8n hears when a post was published or failed.

### What does it cost to post to X from n8n?

With your own app, X charges $0.200 for a post with a link and $0.015 for one without. n8n is free to host, or from $20 a month billed yearly. A flat plan such as Xcalibruh's $29 covers unlimited posts and X's fees, so links are what tips the balance.

### Can n8n schedule posts for X?

It can start a workflow at a set time, and that works for simple cases. For a plan you can see and move around, send the post to a scheduler with its date and let that tool hold it.
