import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Article, Faq } from "@/components/blog/Article";
import { Contents } from "@/components/blog/Contents";
import { Cards } from "@/components/blog/PostCards";
import { cardOf } from "@/components/blog/card";
import "@/components/home/home.css";
import "@/components/blog/blog.css";
import { SiteFoot, SiteTop } from "@/components/home/Frame";
import { PixelField } from "@/components/PixelField";
import { TRIAL_DAYS } from "@/lib/billing";
import { FAQ, SITE, day, partsOf, plain, posts, slugOf, toolOf, type Post } from "@/lib/blog";

type Props = { params: Promise<{ slug: string }> };

// Every post is made when the site is built; any other address is a 404.
export const dynamicParams = false;
export const generateStaticParams = () => posts().map((p) => ({ slug: p.slug }));
const postOf = async (params: Props["params"]) => {
  const { slug } = await params;
  return posts().find((p) => p.slug === slug)!;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await postOf(params);
  const url = `/blog/${p.slug}`;
  const images = [{ url: `/blog/covers/${p.slug}.jpg`, width: 1200, height: 630, alt: p.cover }];
  return {
    metadataBase: new URL(SITE),
    title: `${p.title} · Xcalibruh`,
    description: p.description,
    alternates: { canonical: url },
    openGraph: { title: p.title, description: p.description, type: "article", siteName: "Xcalibruh", url, images, publishedTime: p.published, modifiedTime: p.updated },
    twitter: { card: "summary_large_image", title: p.title, description: p.description, images },
  };
}

/** The post as search engines read it: the article, its list of tools, its questions and where it sits. */
function dataOf(p: Post, faq: ReturnType<typeof partsOf>["faq"]) {
  const url = `${SITE}/blog/${p.slug}`;
  const org = { "@type": "Organization", name: "Xcalibruh", url: SITE };
  return {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "BlogPosting", headline: p.title, description: p.description, image: `${SITE}/blog/covers/${p.slug}.jpg`, datePublished: p.published, dateModified: p.updated, mainEntityOfPage: url, author: org, publisher: org },
      { "@type": "ItemList", itemListElement: p.tools.map((id, i) => ({ "@type": "ListItem", position: i + 1, name: toolOf(id).name })) },
      { "@type": "FAQPage", mainEntity: faq.map(({ q, a }) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a.map((x) => plain(x.tokens)).join(" ") } })) },
      { "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "Blog", item: `${SITE}/blog` }, { "@type": "ListItem", position: 2, name: p.title, item: url }] },
    ],
  };
}

export default async function PostPage({ params }: Props) {
  const p = await postOf(params);
  const { body, faq, headings } = partsOf(p);
  const more = posts().filter((x) => x.slug !== p.slug).sort((a, b) => Number(b.kind === p.kind) - Number(a.kind === p.kind)).slice(0, 3);
  const signup = `/signup?utm_source=blog&utm_medium=${p.slug}`;
  return (
    <div className="home bl">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(dataOf(p, faq)).replace(/</g, "\\u003c") }} />
      <SiteTop />
      <main>
        <section data-field="">
          <PixelField kind="rise" />
          <div className="in px bl-hero">
            <nav aria-label="Breadcrumb" className="bl-crumb">
              <Link href="/blog">Blog</Link> / <span>{p.kind === "list" ? "Best tools" : "Alternatives"}</span>
            </nav>
            <div className="bl-title">
              <h1>{p.title}</h1>
              <div>
                <p className="bl-mono">Updated {day(p.updated)}</p>
                <p className="bl-mono">By the Xcalibruh team, {p.minutes} min read</p>
                <p className="row">
                  Post to X from your chat.
                  <Link className="btn k sm" href={signup}>
                    Start free
                  </Link>
                </p>
              </div>
            </div>
            <Image className="bl-cover" src={`/blog/covers/${p.slug}.webp`} alt={p.cover} width={2400} height={1260} priority sizes="(max-width: 1168px) 100vw, 1104px" />
          </div>
        </section>
        <section>
          <div className="in px bl-page">
            <Contents headings={headings}>
              <div className="bl-side">
                <strong>Post to X from Claude or ChatGPT</strong>
                <p>{TRIAL_DAYS} days free. No card, no X developer account.</p>
                <Link className="btn k" href={signup}>
                  Start free
                </Link>
              </div>
            </Contents>
            <article className="bl-text">
              <Article body={body} slug={p.slug} />
              {faq.length ? (
                <div className="faq bl-faq">
                  <h2 id={slugOf(FAQ)}>{FAQ}</h2>
                  <Faq items={faq} />
                </div>
              ) : null}
            </article>
          </div>
        </section>
        <section className="bl-end" data-field="">
          <PixelField kind="white" />
          <div className="in">
            <h2>Your next post is one message away.</h2>
            <p>Connect X, tell your AI what to say, and see it land on your calendar.</p>
            <Link className="btn w" href={signup}>
              Start free for {TRIAL_DAYS} days
            </Link>
          </div>
        </section>
        {more.length ? (
          <section>
            <div className="in px bl-list">
              <h2>Keep reading</h2>
              <Cards posts={more.map(cardOf)} />
            </div>
          </section>
        ) : null}
      </main>
      <SiteFoot />
    </div>
  );
}
