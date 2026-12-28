import { readJson, route } from "@/lib/api/http";
import { mustAllow } from "@/lib/api/access";
import { bulkBody } from "@/lib/api/input";
import { createPosts } from "@/lib/api/mcp";

export const dynamic = "force-dynamic";

/** Up to 50 posts, each as POST /posts takes it: { posts: [...] }. One result per post, in order. */
export const POST = route(async ({ req, ctx, ops }) => {
  // One clear no, not the same one for each post.
  mustAllow(ctx, "create");
  return { body: await createPosts(ops, bulkBody(await readJson(req))) };
});
