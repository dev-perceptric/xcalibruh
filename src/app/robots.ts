import type { MetadataRoute } from "next";
import { headers } from "next/headers";
import { publicUrl } from "@/lib/publicUrl";

// /robots.txt. Everything may be read, as before; this tells search engines where the sitemap is.
export default async function robots(): Promise<MetadataRoute.Robots> {
  return { rules: { userAgent: "*", allow: "/" }, sitemap: publicUrl("/sitemap.xml", await headers()).href };
}
