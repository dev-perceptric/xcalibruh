import type { Metadata } from "next";
import { PostList } from "@/components/blog/PostCards";
import { cardOf } from "@/components/blog/card";
import "@/components/home/home.css";
import "@/components/blog/blog.css";
import { Hairline } from "@/components/Hairline";
import { SiteFoot, SiteTop } from "@/components/home/Frame";
import { PixelField } from "@/components/PixelField";
import { SITE, posts } from "@/lib/blog";

const TITLE = "The Xcalibruh blog: tools and guides for X";
const ABOUT = "The best tools to write, schedule and measure posts on X: what each one does, what it costs and who it suits.";
export const metadata: Metadata = { metadataBase: new URL(SITE), title: TITLE, description: ABOUT, alternates: { canonical: "/blog" }, openGraph: { title: TITLE, description: ABOUT, type: "website", siteName: "Xcalibruh", url: "/blog" } };

// Drawn on each visit, so a post shows up at its own time.
export const dynamic = "force-dynamic";

export default function Blog() {
  return (
    <div className="home bl">
      <SiteTop />
      <main>
        <section data-field="">
          <PixelField kind="rise" />
          <div className="in px bl-head">
            <div>
              <h1>
                The Xcalibruh blog.
                <br />
                Find your X tool.
              </h1>
              <p>The best tools for X: what each one does, what it costs and who it suits.</p>
            </div>
            <Hairline name="drawer" walk="loop" className="bl-fig" />
          </div>
        </section>
        <section>
          <div className="in px bl-list">
            <PostList posts={posts().map(cardOf)} />
          </div>
        </section>
      </main>
      <SiteFoot />
    </div>
  );
}
