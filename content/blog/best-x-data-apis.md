---
title: 12 Best X Data APIs in 2027
description: The 12 best X (Twitter) data APIs compared on price per 1,000 posts, search, followers, history and access, with a clear pick for each kind of project.
keyword: twitter data api
kind: list
pair: xcalibruh, capybaroar
updated: 2026-12-30
cover: The logos of X API, SocialData, GetXAPI, Xpoz and Apify, each on a block
math: 1000 x $0.005 = $5; 50000 x $0.005 = $250; 50000 x $0.0002 = $10; 5000 x $0.010 = $50; 5000 x $0.0002 = $1; 50 x $0.40 = $20; 2000 x $0.001 = $2
---

50,000 posts. That's a modest pile of X data, enough for a student project or a month of mentions for a mid-sized brand. Buy it from X and it's $250. Buy it from one of the services below and it might be $10.

A gap that wide deserves a few questions. Who are these sellers? What's missing for the lower price? And what if one of them disappears? That last one is real. TwitterAPI.io, a third-party X data API, closed for good on December 19, 2026, and its customers were left waiting on refunds for unused credits.

So this list covers 12 ways to get X data through an API, official and otherwise. I took the prices from each site on December 30, 2026.

## What is a Twitter data API?

People still search for "Twitter data API", and it's the same thing as an X data API. You send a request such as "posts that mention this word" or "this person's profile", and you get structured data back that a program can read.

What comes back differs. Some services give you raw posts, one row each. Others have already counted and scored them, so you receive a chart's worth of numbers. The first kind suits builders, the second suits people with a report due.

None of this is about your own schedule. If what you want is to publish, there's a section on that further down.

## What to look for in an X data API

- **The price of 1,000 posts.** Turn every offer into that number. Credits, calls, records and results all hide it.
- **Search or lookup?** A lookup needs a link or a user name. Search finds posts you didn't know about. Not every service has both.
- **Latest or popular.** Some return only top posts. For trend spotting or support that's useless, and for studying good writing it's perfect.
- **Followers.** Lists of followers cost more, or aren't there at all.
- **Is it official?** Only X can promise access to X. With everyone else, ask how they collect data and read X's terms on what you may do with it.
- **How you pay.** One-time credits suit a thesis. A subscription suits a dashboard.

And keep your own copy of whatever you've collected. It's cheap insurance.

## 12 best X data APIs in 2027

All of these say on their own pages that they provide X data:

```tools
xapi | Official data, and your own account
socialdata | The simplest low price
getxapi | The widest unofficial menu
xpoz | Questions asked through an AI app
apify | Search exports with little code
brightdata | Big companies with a list of links
sociavault | One key for 25 platforms
scrapecreators | Popular posts and video transcripts
data365 | Research teams that want a contact person
tweetbinder | Hashtag and event numbers
socialinsider | Benchmarks against competitors
brand24 | Mentions of your brand everywhere
```

### 1. X API

```tool xapi
best: Products that can't afford to lose access
like: Your own posts, mentions and followers cost $0.001 an item
```

Start at the source, even if you don't stay there.

X sells reads one at a time: $0.005 for a post, $0.010 for a user or a follower. A thousand posts are $5. Followers get expensive sooner, with 5,000 of them at $50. The same item read twice in one UTC day is normally charged once, so refreshing a page doesn't double your bill.

The hidden good deal is your own data. With your own app, 2,000 of your mentions or followers cost $2. Nobody needs a middleman for that.

You'll need a developer account and some credits in advance. There's a spending limit you can set, and I'd set it before the first loop you write.

#### Main features

- Posts, users, followers, trends, lists and bookmarks (pay per use)
- Search across posts (pay per use)
- MCP access for AI apps
- Enterprise above 3 million post reads a month

#### Pros

- It's X, so you won't get a goodbye notice from a company in between.
- No monthly fee. An idle project is free.
- One key can also publish, if you're willing to write that code.

#### Cons

- At volume it costs 25 times SocialData's rate per post. A big archive may be out of reach.
- You get data and docs. Charts, alerts and storage are yours to make.

Overall, X's API is the one to trust with something important. For the full sums, see [X API pricing](/blog/x-api-pricing).

```pricing xapi
```

### 2. SocialData

```tool socialdata
best: Builders who want lots of public posts and a bill they can predict
like: Most results cost $0.0002, whatever you ask for
```

If I had to give one name to somebody with a script and a small budget, this would be it.

Posts, profiles, followers and comments are $0.20 per 1,000. That makes our 50,000 posts $10. Those 5,000 followers that cost $50 at X are $1. It covers search, quotes, threads, lists, communities, Spaces, trends and articles as well, so you're unlikely to find a hole.

There's one oddity to plan around. An empty answer is free only three times an hour. After that each costs $0.0002. For a script that asks "anything new?" every few seconds, that's a slow leak.

#### Main features

- Posts, profiles, followers and comments ($0.0002 each)
- Trends ($0.004 a request) and articles ($0.002 a request)
- Checks for who follows, reposted or commented
- MCP server at the same price

#### Pros

- You can work out a budget on a napkin.
- The balance doesn't expire, so a paused project loses nothing.
- It never asks for an X account, which keeps yours out of trouble.

#### Cons

- It isn't official, and you now know what happened to TwitterAPI.io. Don't load more than you'd be fine losing.
- Read-only means the output has to go somewhere else. If the output is posts, that's where Xcalibruh comes in.
- There's no free plan for a long test.

Overall, it's the best starting point for most data projects here. Low price, clear rules, no contract.

```pricing socialdata
```

### 3. GetXAPI

```tool getxapi
best: Projects that need odd corners of X, on pocket money
like: A normal read is one call and returns about 20 posts
```

Calls, not posts, are what you pay for here. At $1 per 1,000 calls and roughly 20 posts in each, a full page is a bargain, even next to SocialData. A page with two posts on it isn't. So the real price depends on how full your results are.

It has 77 endpoints, and they reach into trends, lists, Spaces and followers. It also offers monitoring: pick some accounts, and new posts are sent to your server as they appear. That saves you from asking again and again.

The same key can post, follow and message too. If you only came for data, you can ignore that part.

#### Main features

- Reads for posts, profiles, followers, lists and trends (pay as you go)
- 40,000 calls a month (Pro)
- Monitoring of 6 accounts, from $19 a month
- MCP server

#### Pros

- $10 of credits lasts a long time and never expires.
- Pushed updates beat a script that checks every minute.

#### Cons

- It has no ties to X Corp, so the usual warning about access applies.
- Thread reads use up more than a normal call. If threads are your subject, work that out first.

Overall, GetXAPI wins on range. SocialData is easier to budget for, and I'd compare the two with your own queries.

```pricing getxapi
```

### 4. Xpoz

```tool xpoz
best: People who want answers about X more than files
like: Claude can search X for you in the middle of a conversation
```

"What did people dislike about our new pricing?" You can type that to Claude, and with Xpoz connected it goes and reads.

It works through MCP, a REST API, code libraries or a command line. Four networks are covered: X, Reddit, TikTok and Instagram. An X query takes 2 credits no matter how many rows come back, so broad questions are good value.

Need a file after all? There's a ready-made skill that exports X results to CSV, up to 500,000 rows.

#### Main features

- Posts, profiles, hashtags and mentions, old and new (Free)
- 7,500 credits a month, sentiment and trend detection (Pro)
- Keyword and account tracking (every plan)
- REST API, MCP and command line

#### Pros

- No code is needed to learn something in the first ten minutes.
- One tool sees Reddit beside X, and Reddit is often more honest.

#### Cons

- The 500 free credits come once. After about 250 X queries you pay.
- Pro tracks 3 keywords. Brand24's 7 on Team suit a bigger brand, at a bigger price.

Overall, Xpoz is what I'd give a marketer who asks good questions and has never opened a terminal.

```pricing xpoz
```

### 5. Apify

```tool apify
best: A search export you need once, or every Monday
like: X's advanced search words work as they are
```

Apify rents out scrapers that other people maintain. For X there's Tweet Scraper by API Dojo at $0.40 per 1,000 posts, or $20 for our pile of 50,000.

You can run it by hand, on a timer or by API. Type `from:nasa since:2026-01-01` the way you would on X, and it understands. For a researcher who knows advanced search and doesn't know Python, that's perfect.

#### Main features

- Searches, profiles, lists and links as input
- Timed runs and exports
- $19 of usage a month (Starter)
- API and MCP

#### Pros

- You go from idea to spreadsheet in one sitting.
- Other scrapers in the store cover the rest of the web.

#### Cons

- Its own page says posts may be missing. Don't build a count on it that has to be exact.
- Usage you've prepaid doesn't roll over. For a once-a-year job, SocialData's balance is kinder.

Overall, Apify is for people who'd rather fill in a form than write a client.

```pricing apify
```

### 6. Bright Data

```tool brightdata
best: Companies that need a supplier their lawyers can call
like: You pay for delivered records only
```

Hand Bright Data a list of post links, profile links or user names, and it returns fields like text, date, likes, replies, views, followers and verified status. JSON or CSV, your choice.

$1.50 per 1,000 records puts it between SocialData and X. There's a control panel, monthly spend limits and an MCP connection. It also sells finished X datasets, for when you want a big file and no code at all.

#### Main features

- X posts and profiles by link or user name
- 5,000 records a month (Free)
- 384,000 records, then $1.30 per 1,000 (Scale)
- Ready-made datasets

#### Pros

- The free allowance comes back each month, with no card on file.
- It's a large vendor with other data you may need.

#### Cons

- It wants links or names. To discover posts by keyword, SocialData or Apify is the better tool.
- Going past pay as you go means $499 a month.

Overall, it's solid for enriching lists you already have.

```pricing brightdata
```

### 7. SociaVault

```tool sociavault
best: Apps that read X along with Instagram, TikTok and Reddit
like: Credits are bought once and don't expire
```

Some projects don't care which network a post came from. SociaVault covers more than 25 of them with one key.

Its X endpoints include search, profiles, a user's posts, comments, communities and video transcripts. Most requests are 1 credit. Its pricing guide shows more for comments, analytics and bulk jobs, so look up each endpoint before you estimate.

#### Main features

- 50 credits with no card (Free Trial)
- 6,000 credits for $29, once (Starter Pack)
- X search, comments and communities
- 200,000 credits (Enterprise Pack)

#### Pros

- One integration handles the whole social web.
- There's no subscription to forget about.

#### Cons

- Credit costs differ per request, which makes budgets fuzzy.
- If X is all you need, a dedicated service like SocialData gives you more of it.

Overall, choose it for breadth across networks.

```pricing sociavault
```

### 8. ScrapeCreators

```tool scrapecreators
best: Studying what worked for creators, X among them
like: Transcripts of video posts
```

Here's a limit that could be a feature. Ask ScrapeCreators for a user's posts, and you get up to 100 popular ones, not the newest. Want to learn what somebody's audience loves? Great. Want to know what they said yesterday? Wrong tool.

Its search relies on what Google has indexed, so it's a sample as well. Seven X endpoints in all, plus more than 20 other platforms.

#### Main features

- 100 credits with no card (Free)
- 25,000 credits for $47, once (Freelance)
- X profiles, posts, search and communities
- Transcripts from video posts

#### Pros

- Every pack opens every endpoint.
- Transcripts turn video into text you can search.

#### Cons

- No newest-first feed. SocialData or X's API does that.
- Follower lists and trends aren't on its X page.

Overall, it's good for research into content and wrong for monitoring.

```pricing scrapecreators
```

### 9. Data365

```tool data365
best: Research groups and firms that want a person to talk to
like: A 14-day trial with up to 500,000 credits
```

Data365 sells access the traditional way. You fill in a form, a manager writes back, and you talk about what you need.

Basic is 300 euros a month for one network, so X fits on its own. A post costs 1 credit, a post with comments 5, a search 7 and a profile 9. You ask for something, wait while it's gathered, then pick up the result.

#### Main features

- 1 network and 500,000 credits (Basic)
- 3 networks and 1,000,000 credits (Standard)
- Profiles, posts, comments and search

#### Pros

- The trial is large enough for a proper pilot.
- You talk to a person about your needs before you pay for anything.

#### Cons

- Results aren't instant, so it won't suit a live screen.
- 300 euros is a lot if your need is small. SocialData has no monthly minimum.

Overall, it's for steady, sizeable research with a budget line.

```pricing data365
```

### 10. Tweet Binder

```tool tweetbinder
best: Measuring a hashtag, a campaign or an event
like: The free report covers up to 200 posts
```

Your conference had a hashtag. Now a sponsor wants to know how it did. Tweet Binder, by Audiense, answers that question in a report, and there's an API with X statistics and follower history behind it.

To get PRO you fill in a form and wait for an agent to quote you a year. That slows things down, so begin with the free report and see if its numbers are the ones you'd quote.

#### Main features

- Reports on hashtags, keywords, cashtags and users
- 200 posts from the last 7 days (Free report)
- API and MCP (ask when you request PRO)
- A live wall of posts for events

#### Pros

- You get finished numbers, so there's nothing to process.
- Follower history is hard to rebuild later by yourself.

#### Cons

- You can't sign up and pay on the spot. For data this afternoon, use SocialData.
- The free window is a week, so run it before the event fades.

Overall, it's a specialist, and hashtags are the specialty.

```pricing tweetbinder
```

### 11. Socialinsider

```tool socialinsider
best: Teams that compare themselves with rivals every month
like: Any public X profile can be added
```

Socialinsider sells comparisons. Add your X profile and three competitors, and it shows engagement, replies, reposts and follower growth next to each other. Instagram, TikTok, LinkedIn, Facebook and YouTube work the same way.

The API is an extra $100 a month on top of any plan. With Adapt at $99, you're close to two hundred before the first call.

#### Main features

- 20 accounts and 3 months of history (Adapt)
- 40 accounts and 12 months of history (Predict)
- API access (paid add-on, any plan)
- Reports in CSV, Excel, PDF and PowerPoint

#### Pros

- The analysis is done before the data reaches you.
- The 14-day trial needs no card.

#### Cons

- It follows accounts, not topics. To search X by keyword you'll want Xpoz or Brand24.
- Adapt remembers three months. Year-on-year needs Predict.

Overall, take it if "how are we doing against them?" is the question.

```pricing socialinsider
```

### 12. Brand24

```tool brand24
best: Brands that want X mentions in the same feed as news and Reddit
like: Sentiment and reach are worked out for you
```

Last on the list because it's a listening tool with an API on the side. You enter keywords, and it gathers mentions from X, other networks, news, blogs, podcasts and reviews.

Plans start at $199 a month, billed yearly, and the API is listed as a paid extra on some of them. Ask sales which ones before you plan around it.

#### Main features

- 3 keywords and 2,000 mentions a month (Individual)
- 7 keywords and hourly updates (Team)
- Realtime updates (Pro)
- Sentiment, reach and the people who mention you most

#### Pros

- Colleagues can use the dashboard while your code uses the API.
- News, blogs, podcasts and reviews come along with X.

#### Cons

- Mentions are capped. A brand with a noisy week can burn through 2,000.
- Paying this for raw X posts makes no sense. SocialData does that for small change.

Overall, Brand24 is right when a team needs to read mentions and only sometimes export them.

```pricing brand24
```

## Got the data? Now post something with it

Data on its own doesn't talk to anyone. A lot of the projects behind these APIs end in a post: a weekly chart, a bot that reports a number, a brand that answers what people are saying. That's a separate job with separate tools, and most of the services above can't do it.

![A chat where Claude plans posts for X in Xcalibruh](/blog/xcalibruh/chat.webp "xcalibruh.com | Paste your findings, ask for posts, and check the drafts")

**Xcalibruh** is the one I'd put on the other end for X. Your script pulls the numbers from SocialData, writes the text and calls Xcalibruh's REST API. The post goes on a calendar, gets checked, and is tried again if X returns an error. Threads of up to 25 parts work well for findings that need a few charts. X's posting fees are included, so linking to your full report costs nothing extra, where X would charge $0.200 each time. It's $29 a month for three accounts, with [plans here](/#pricing).

It also shows views and engagement for your own posts, so you may not need to buy that data anywhere.

**[Capybaroar](https://capybaroar.com)** does the same for 14 networks. If your weekly number belongs on LinkedIn, Bluesky and Instagram too, send it once, and its agent writes a version for each. Comments from X come back into one inbox, and you approve posts before they go out.

To be plain about it: neither one is a data API. Xcalibruh and Capybaroar don't search X, export other people's posts or list followers. They're the half that speaks.

## Which X data API should you pick?

1. **Your product breaks without it:** X API. Pay more, sleep better.
2. **You need volume on a budget:** SocialData, with GetXAPI as the one to compare.
3. **You ask questions in Claude:** Xpoz to read. Add Xcalibruh to the same chat and you can turn the answer into a thread.
4. **You need one export:** Apify.
5. **You have a list of links:** Bright Data.
6. **You read many networks:** SociaVault, or ScrapeCreators for popular posts only.
7. **You need a report, not rows:** Tweet Binder, Socialinsider or Brand24.
8. **You're publishing what you find:** any of the above, plus Xcalibruh for X or Capybaroar for everywhere.

Then test with 100 results you can check by eye. Search for something you know the answer to, like your own posts from last month. If three are missing from a list that short, you've learned a lot for a few cents.

```start
title: Turn your numbers into posts
line: Send your findings to Xcalibruh by API or from Claude, and see them on a calendar before they go live. 14 days free, no card.
```

## Frequently asked questions

### Is there a free Twitter data API?

There are free starts. Bright Data gives 5,000 records every month without a card. Xpoz has 500 credits once, ScrapeCreators 100 and SociaVault 50. X's own API has no free plan, though your own data costs only $0.001 an item.

### How much does X charge for data?

$0.005 for each post read and $0.010 for each user or follower. It stops at 3 million post reads a month on pay per use, and bigger needs go to Enterprise.

### What happened to TwitterAPI.io?

It closed on December 19, 2026. Its site now shows only a notice: no signups, top-ups or renewals, and refunds for unused paid credits sent in batches. No reason was given and no replacement was named. If you used it, SocialData and GetXAPI are the closest matches on this list.

### Is it legal to use a third-party X data API?

I can't answer that for your country or your project. These services say they work with public data, but X has its own terms, and privacy law still applies to people's names and posts. Ask a lawyer if you're building a business on it.

### Can I get follower lists through an API?

Yes. X's API charges $0.010 per follower, and SocialData charges $0.0002. GetXAPI reads followers too. ScrapeCreators doesn't list that for X.

### Can I use one API to read X data and post to X?

X's API and GetXAPI do both. Many people split it instead: a cheap reader for the data, then Xcalibruh to publish on X, or Capybaroar if the post goes to several networks. If the reader closes one day, your posting keeps working.
