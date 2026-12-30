import type { MetadataRoute } from "next";
import { headers } from "next/headers";
import { publicOrigin } from "@/lib/publicUrl";
import { posts } from "@/lib/blog";
import { siteUrls } from "@/lib/sitePages";

// /sitemap.xml. Reading the headers makes it run on each request, so it has the server's own address and not the build's.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  return siteUrls(publicOrigin(await headers()), posts().map((p) => p.slug)).map((url) => ({ url }));
}
