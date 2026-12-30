import Image from "next/image";
import Link from "next/link";
import type { Token, Tokens } from "marked";
import { Icon } from "../home/parts";
import { fields, plain, posts, slugOf, toolNamed, toolOf, type Tool } from "@/lib/blog";
import { TRIAL_DAYS } from "@/lib/billing";

// Draws a post's Markdown (src/lib/blog.ts reads it). Plain Markdown, plus three blocks: ```tool, ```pricing, ```tools and ```start.

const signup = (slug: string) => `/signup?utm_source=blog&utm_medium=${slug}`;

/** Our own pages open here. A link to a post that isn't live yet is only its words. Other sites open in a new tab, and we don't vouch for them to search engines. */
function A({ href, children }: { href: string; children: React.ReactNode }) {
  if (href.startsWith("/blog/") && !posts().some((p) => `/blog/${p.slug}` === href)) return children;
  if (href.startsWith("/") || href.startsWith("#")) return <Link href={href}>{children}</Link>;
  return (
    <a href={href} target="_blank" rel="nofollow noopener">
      {children}
    </a>
  );
}

/** marked escapes a few characters for HTML. React does that itself, so they go back to what was typed. */
const raw = (s: string) => s.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, "&");
/** The same, with curly quotes, for everything that isn't code. */
const nice = (s: string) => raw(s).replace(/(^|[\s(])"/g, "$1“").replace(/"/g, "”").replace(/'/g, "’");

function Text({ tokens }: { tokens?: Token[] }) {
  return tokens?.map((t, i) => {
    if (t.type === "strong") return <strong key={i}><Text tokens={t.tokens} /></strong>;
    if (t.type === "em") return <em key={i}><Text tokens={t.tokens} /></em>;
    if (t.type === "codespan") return <code key={i}>{raw(t.text)}</code>;
    if (t.type === "link") return <A key={i} href={t.href}><Text tokens={t.tokens} /></A>;
    if (t.type === "text" && "tokens" in t && t.tokens) return <Text key={i} tokens={t.tokens} />;
    if (t.type === "text" || t.type === "escape") return <span key={i}>{nice(t.text)}</span>;
    throw new Error(`The blog can't draw "${t.type}" in a line: ${t.raw}`);
  });
}

export function ToolIcon({ tool, size = 28 }: { tool: Tool; size?: number }) {
  return <Image className="bl-logo" src={tool.id === "xcalibruh" ? "/brand/icon-192.png" : `/blog/logos/${tool.id}.png`} alt="" width={size} height={size} />;
}

/** A picture in a window frame, with the address it's from. */
function Shot({ src, alt, from, children }: { src: string; alt: string; from: string; children: React.ReactNode }) {
  return (
    <figure className="bl-shot">
      <div className="bl-win">
        <div className="bl-bar" aria-hidden="true">
          <i />
          <i />
          <i />
          <span>{from}</span>
        </div>
        <Image src={src} alt={alt} width={1440} height={src.startsWith("/blog/xcalibruh/") ? 648 : 900} sizes="(max-width: 820px) 100vw, 760px" />
      </div>
      <figcaption>{children}</figcaption>
    </figure>
  );
}

const month = (iso: string) => new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-US", { month: "long", year: "numeric", timeZone: "UTC" });

/** The top of a tool's section: its picture, then who it's for, the price and what stands out. */
function ToolTop({ id, text }: { id: string; text: string }) {
  const tool = toolOf(id);
  const f = fields(text);
  const ours = id === "xcalibruh";
  return (
    <>
      {(f.shot || !tool.noShot) && (
        <Shot src={f.shot ?? `/blog/shots/${id}.webp`} alt={f.alt ?? `${tool.name}'s homepage`} from={tool.domain}>
          {f.caption ? nice(f.caption) : `${tool.name}’s homepage, ${month(tool.pictured ?? tool.checked!)}`}
        </Shot>
      )}
      <dl className="bl-facts">
        <div>
          <dt>Best for</dt>
          <dd>{nice(f.best!)}</dd>
        </div>
        <div>
          <dt>Pricing</dt>
          <dd>
            <A href={ours ? "/#pricing" : tool.sources![0]!}>{tool.price}</A>
          </dd>
        </div>
        <div>
          <dt>Stands out</dt>
          <dd>{nice(f.like!)}</dd>
        </div>
      </dl>
    </>
  );
}

/** A tool's plans, from tools.json or our own plans, with the page they came from. */
function Pricing({ id }: { id: string }) {
  const tool = toolOf(id);
  return (
    <>
      <h4>{tool.name} pricing</h4>
      <ul>
        {tool.plans.map((p) => (
          <li key={p}>{p}</li>
        ))}
      </ul>
      <p>
        {tool.sources ? "You can see the details on " : "You can compare the plans on "}
        <A href={tool.sources?.[0] ?? "/#pricing"}>{tool.name}’s pricing page</A>.
      </p>
    </>
  );
}

/** Every tool side by side. A line is "id | best for"; the rest comes from tools.json. */
function ToolTable({ text }: { text: string }) {
  return (
    <div className="bl-scroll" tabIndex={0} role="region" aria-label="All the tools side by side">
      <table>
        <thead>
          <tr>
            <th scope="col">Tool</th>
            <th scope="col">Best for</th>
            <th scope="col">Posting to X</th>
            <th scope="col">Price</th>
          </tr>
        </thead>
        <tbody>
          {text.split("\n").map((l) => {
            const [id, best] = l.split("|").map((x) => x.trim());
            const tool = toolOf(id!);
            return (
              <tr key={id}>
                <th scope="row">
                  <span className="bl-tool">
                    <ToolIcon tool={tool} size={22} />
                    {tool.name}
                  </span>
                </th>
                <td>{best}</td>
                <td>{tool.x}</td>
                <td>{tool.price}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function Start({ text, slug }: { text: string; slug: string }) {
  const f = fields(text);
  return (
    <aside className="bl-start">
      <div>
        <strong>{f.title}</strong>
        <p>{f.line}</p>
      </div>
      <Link className="btn k" href={signup(slug)}>
        Start free for {TRIAL_DAYS} days
      </Link>
    </aside>
  );
}

function Block({ t, slug, list }: { t: Token; slug: string; list: string }) {
  if (t.type === "paragraph") {
    const only = t.tokens?.length === 1 ? t.tokens[0]! : null;
    if (only?.type === "image") return <Shot src={only.href} alt={only.text} from={only.title?.split(" | ")[0] ?? "xcalibruh.com"}>{only.title?.split(" | ")[1] ?? only.text}</Shot>;
    return <p><Text tokens={t.tokens} /></p>;
  }
  if (t.type === "heading") {
    const text = plain(t.tokens);
    if (t.depth === 2) return <h2 id={slugOf(text)}>{text}</h2>;
    if (t.depth === 4) return <h4>{text}</h4>;
    const tool = toolNamed(text.replace(/^\d+\. /, ""));
    return (
      <h3 id={slugOf(text)}>
        {tool ? <ToolIcon tool={tool} size={32} /> : null}
        {text}
      </h3>
    );
  }
  if (t.type === "list") {
    const items = (t as Tokens.List).items.map((it, i) => (
      <li key={i}>
        {list === "pros" ? <Icon name="check" /> : list === "cons" ? <Icon name="x" /> : null}
        <span><Text tokens={it.tokens} /></span>
      </li>
    ));
    return t.ordered ? <ol>{items}</ol> : <ul className={list && `bl-${list}`}>{items}</ul>;
  }
  if (t.type === "table") {
    const { header, rows } = t as Tokens.Table;
    return (
      <div className="bl-scroll" tabIndex={0} role="region" aria-label="Table">
        <table>
          <thead>
            <tr>{header.map((c, i) => <th key={i} scope="col"><Text tokens={c.tokens} /></th>)}</tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={i}>{r.map((c, j) => (j ? <td key={j}><Text tokens={c.tokens} /></td> : <th key={j} scope="row"><Text tokens={c.tokens} /></th>))}</tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }
  if (t.type === "code") {
    const [kind, id] = (t.lang ?? "").split(" ");
    if (kind === "tool") return <ToolTop id={id!} text={t.text} />;
    if (kind === "pricing") return <Pricing id={id!} />;
    if (kind === "tools") return <ToolTable text={t.text} />;
    if (kind === "start") return <Start text={t.text} slug={slug} />;
    return <pre><code>{t.text}</code></pre>;
  }
  throw new Error(`The blog can't draw "${t.type}": ${t.raw.slice(0, 80)}`);
}

export function Article({ body, slug }: { body: Token[]; slug: string }) {
  // "Pros" and "Cons" headings give the list under them its ticks or crosses.
  return body.map((t, i) => {
    const before = body[i - 1];
    const list = t.type === "list" && before?.type === "heading" ? ({ Pros: "pros", Cons: "cons" }[plain(before.tokens)] ?? "") : "";
    return <Block key={i} t={t} slug={slug} list={list} />;
  });
}

export function Faq({ items }: { items: { q: string; a: Tokens.Paragraph[] }[] }) {
  return items.map(({ q, a }) => (
    <details key={q}>
      <summary>
        {q}
        <Icon name="down" />
      </summary>
      {a.map((p, i) => <p key={i}><Text tokens={p.tokens} /></p>)}
    </details>
  ));
}
