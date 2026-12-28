---
name: repurpose-into-posts
description: Turn an article, blog post, newsletter, transcript, video script or notes into X (Twitter) posts and threads and save them as Xcalibruh drafts. Use when someone shares a link or text and asks for X posts, tweets or a thread from it.
---

# Repurpose content into X posts

Uses the Xcalibruh MCP server.

## Steps

1. **Read the source.** Use the text the person pasted, or fetch the link they shared. Pull out the main point, two to four supporting points, any numbers or quotes, and the link to send people to.
2. **Check the accounts.** Call `list_channels` for ids and each `character_limit`.
3. **Write the versions**, keeping only facts from the source:
   - One tight post with the single strongest point.
   - A thread: a first post that makes people want the rest, one point per post, and the link in the last post.
   - Two or three short posts, each on one supporting point, for later days.
4. **Save as drafts.** Call `create_posts`, with `thread` for the thread's next posts. Use `next_queue_slot` for `publish_at` unless the person gave times.
5. **Hand back.** Show each version and say they're drafts in the Xcalibruh calendar.

## Rules

- Quote numbers and claims exactly as the source has them. Don't add new facts.
- Credit people the source quotes.
- Leave drafts as drafts unless asked to schedule.
