import Link from "next/link";
import { Logo } from "../Logo";
import { PixelField } from "../PixelField";

// The header and footer of the public pages: the homepage and the blog. On the homepage the links jump down the page;
// from anywhere else they open the homepage at that spot.

const NAV = [
  ["how", "How it works"],
  ["product", "Calendar"],
  ["usecases", "Use cases"],
  ["developers", "Developers"],
  ["pricing", "Pricing"],
] as const;

export function SiteTop({ home = false }: { home?: boolean }) {
  const at = home ? "#" : "/#";
  return (
    <header className="top">
      <div className="in px">
        <a className="logo" href={home ? "#home" : "/"} aria-label="Xcalibruh">
          <Logo title="" />
        </a>
        <nav aria-label="Site">
          {NAV.map(([id, label]) => (
            <a key={id} href={at + id}>
              {label}
            </a>
          ))}
          <Link href="/blog">Blog</Link>
          {home ? <a href="#faq">FAQ</a> : null}
        </nav>
        <div className="r">
          <Link className="btn" href="/login">
            Sign in
          </Link>
          <Link className="btn k" href="/signup">
            Start free
          </Link>
        </div>
      </div>
    </header>
  );
}

export function SiteFoot({ home = false }: { home?: boolean }) {
  const at = home ? "#" : "/#";
  return (
    <footer className="f">
      <div className="fg">
        <div>
          <a className="logo" href={home ? "#home" : "/"} aria-label="Xcalibruh">
            <Logo title="" />
          </a>
          <p className="mut">Post to X from your chat. Not affiliated with X Corp.</p>
        </div>
        <div>
          <h4>Product</h4>
          <a href={`${at}how`}>How it works</a>
          <a href={`${at}product`}>Calendar</a>
          <a href={`${at}usecases`}>Use cases</a>
          <a href={`${at}pricing`}>Pricing</a>
        </div>
        <div>
          <h4>Developers</h4>
          <a href={`${at}developers`}>MCP server</a>
          <a href={`${at}developers`}>REST API</a>
        </div>
        <div>
          <h4>Account</h4>
          <Link href="/signup">Create an account</Link>
          <Link href="/login">Sign in</Link>
        </div>
        <div>
          <h4>More</h4>
          <Link href="/blog">Blog</Link>
          <a href={`${at}faq`}>FAQ</a>
          <Link href="/terms">Terms</Link>
          <Link href="/privacy">Privacy Policy</Link>
        </div>
      </div>
      <div className="fw" data-field="">
        <PixelField kind="word" />
      </div>
    </footer>
  );
}
