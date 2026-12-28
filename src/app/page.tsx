import type { Metadata } from "next";
import Link from "next/link";
import { Hairline } from "@/components/Hairline";
import { Hero } from "@/components/home/Hero";
import { Icon } from "@/components/home/parts";
import { Code, Features, Final, Hours, Plans, Retry, Thread, UseCases, type PlanView } from "@/components/home/Sections";
import "@/components/home/home.css";
import { Logo } from "@/components/Logo";
import { ToolLogo } from "@/components/ToolLogo";
import { PixelField } from "@/components/PixelField";
import { TRIAL_DAYS } from "@/lib/billing";
import { PLANS, type PlanId } from "@/lib/plans";

// The homepage, for people who are signed out (src/proxy.ts sends everyone else to their calendar). Plans and prices
// come from plans.ts, the MCP and API addresses from APP_URL. Every claim here is something the app does today.

const TITLE = "Xcalibruh: we handle X so your agent can post";
const ABOUT = "Connect Claude, ChatGPT and any AI agent to your X account. Xcalibruh handles scheduling, threads, media and retries.";
export const metadata: Metadata = { title: TITLE, description: ABOUT, openGraph: { title: TITLE, description: ABOUT, type: "website", siteName: "Xcalibruh" } };
// APP_URL is read when the server runs, not when it's built.
export const dynamic = "force-dynamic";

const many = (n: number | null, one: string, more: string) => (n == null ? `Unlimited ${more}` : `${n} ${n === 1 ? one : more}`);
const ABOUT_PLAN: Partial<Record<PlanId, { line: string; cubes: 1 | 3 | 10; adds: string[] }>> = {
  creator: { line: "Your own accounts.", cubes: 1, adds: ["MCP and API", "Best times from your results"] },
  pro: { line: "A team, with sign-off.", cubes: 3, adds: ["Client approvals", "Reports by link, PDF and email"] },
  agency: { line: "Client work, kept apart.", cubes: 10, adds: ["Your logo on reports", "A credit limit for each brand"] },
};
const plans: PlanView[] = (Object.keys(ABOUT_PLAN) as PlanId[]).map((id) => {
  const p = PLANS[id];
  const a = ABOUT_PLAN[id]!;
  return { id, name: p.name, month: p.price, year: p.yearly, line: a.line, cubes: a.cubes, has: [many(p.channels, "X account", "X accounts"), many(p.postsPerMonth, "post", "posts"), many(p.members, "person", "people"), many(p.brands, "brand", "brands"), ...a.adds] };
});

const WAYS: { figure: "plug" | "patch" | "phone"; title: string; line: string; href: string; go: string }[] = [
  { figure: "plug", title: "MCP server", line: "Paste one address into Claude or Cursor. Your agent gets tools for posts, threads, the queue and results.", href: "#developers", go: "See the setup" },
  { figure: "patch", title: "REST API", line: "Plain JSON over HTTPS, with signed webhooks. Call it from a cron job, a backend or a workflow.", href: "#developers", go: "See a request" },
  { figure: "phone", title: "The calendar", line: "Write, move and approve posts yourself, on a computer or a phone. Your agent’s drafts wait there for you.", href: "/signup", go: "Open an account" },
];

const RATES = [
  ["Create a post", "$0.015"],
  ["Create a post with a link", "$0.200"],
  ["Read a post", "$0.005"],
  ["Read a user", "$0.010"],
  ["Delete a post", "$0.010"],
];

const FAQ = [
  ["What is Xcalibruh?", "It’s the piece between your AI agent and X. Your agent sends text, and we take care of the account connection, scheduling, threads, media, retries and results. You can also write and plan posts yourself."],
  ["Do I need an X developer account?", "No. You sign in with X once and we handle the API side, including what X charges for each call."],
  ["Can my agent post without asking me?", "Only when you tell it to. Through the API and MCP a post is saved as a draft unless the agent asks to schedule or publish it, and you can require approval for a whole brand."],
  ["Is automated posting allowed on X?", "Scheduling and posting your own original content is fine. Spam replies, mass follows and copied posts are not, so Xcalibruh doesn’t offer them."],
  ["What happens if a post fails?", "When X is down or slow we try again by ourselves, with longer waits each time. A thread picks up at the part that failed. If it still doesn’t work, you get an email with the reason in plain words."],
  ["What happens after the trial?", `You pick a plan to keep posting. The ${TRIAL_DAYS} days are free and need no card, and your posts and accounts stay where they are.`],
];

export default function Home() {
  const app = (process.env.APP_URL || "http://localhost:3000").replace(/\/$/, "");
  return (
    <div className="home">
      <header className="top">
        <div className="in px">
          <a className="logo" href="#home" aria-label="Xcalibruh">
            <Logo title="" />
          </a>
          <nav aria-label="Site">
            <a href="#product">Product</a>
            <a href="#usecases">Use cases</a>
            <a href="#developers">Developers</a>
            <a href="#pricing">Pricing</a>
            <a href="#faq">FAQ</a>
          </nav>
          <div className="r">
            <Link className="btn" href="/login">
              Sign in
            </Link>
            <Link className="btn k" href="/signup">
              Get started
            </Link>
          </div>
        </div>
      </header>

      <main>
        <Hero mcp={`${app}/api/mcp`}>
          <p>Xcalibruh connects Claude, ChatGPT and any AI agent to your X account, then handles scheduling, threads, media and retries. You never need an X developer account.</p>
        </Hero>

        <section>
          <div className="in px st3">
            <div>
              <h3>
                <span>01 —</span> Connect
              </h3>
              <p>
                <b>Link your X account</b> once and hand your agent a key. It works through MCP or the REST API.
              </p>
            </div>
            <div>
              <h3>
                <span>02 —</span> Write
              </h3>
              <p>
                <b>Your agent drafts</b> posts, threads and polls in your voice. Approve each one, or let it publish by itself.
              </p>
            </div>
            <div>
              <h3>
                <span>03 —</span> Publish
              </h3>
              <p>
                <b>Xcalibruh picks</b> the slot, uploads the media, keeps threads in order and retries when X has a bad moment.
              </p>
            </div>
          </div>
        </section>

        <section>
          <div className="in px wk">
            <p className="mut">
              <b>Works with the agents</b> and tools you already have open
            </p>
            <ul>
              {(["Claude", "ChatGPT", "Cursor", "VS Code", "n8n", "Any MCP client"] as const).map((x) => (
                <li key={x}>
                  <ToolLogo name={x} />
                  {x}
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section id="product">
          <div className="in px">
            <div className="two">
              <h2>The posting layer behind every agent.</h2>
              <p>Models are good at writing posts. Everything after the writing is plumbing, so we built the plumbing.</p>
            </div>
            <Features />
          </div>
        </section>

        <section className="g">
          <div className="in px alt">
            <Hours />
            <div>
              <h2>Know the best hour for every post.</h2>
              <p>Xcalibruh learns from your own results, not from a generic chart. It finds the hours your posts do best and offers the next good slot.</p>
              <Link className="btn" href="/signup">
                Find your best hours
              </Link>
            </div>
          </div>
        </section>
        <section className="g">
          <div className="in px alt">
            <div>
              <h2>Write once. Thread it properly.</h2>
              <p>Every part shows its own count while you write, and each reply lands under the right post. Add pictures to any part.</p>
              <Link className="btn" href="/signup">
                Write a thread
              </Link>
            </div>
            <Thread />
          </div>
        </section>
        <section className="g">
          <div className="in px alt">
            <Retry />
            <div>
              <h2>When X has a bad moment, we try again.</h2>
              <p>A post waits a minute, then goes again, with longer waits each time. A thread picks up at the part that failed, so the parts already live stay as they are.</p>
              <a className="btn" href="#faq">
                What happens if a post fails
              </a>
            </div>
          </div>
        </section>

        <section id="usecases">
          <div className="in px">
            <UseCases />
          </div>
        </section>

        <section className="g" id="developers">
          <div className="in px dev">
            <div>
              <h2>The hard part of X stays out of your code.</h2>
              <p>One call posts, schedules or threads. Signed webhooks tell you when it’s live. No OAuth app to register, no API credits to top up, no rate limits to track.</p>
              <div className="row">
                <Link className="btn k" href="/signup">
                  Get a key
                </Link>
                <a className="btn" href="#faq">
                  Common questions
                </a>
              </div>
            </div>
            <Code app={app} />
          </div>
        </section>

        <section>
          <div className="in px">
            <div className="two">
              <h2>Three ways in. One queue on the other side.</h2>
              <p>Use whichever fits. Posts from all three land in the same calendar, with the same checks and the same history.</p>
            </div>
            <div className="way">
              {WAYS.map((w) => (
                <div key={w.title}>
                  <div className="fig">
                    <Hairline name={w.figure} walk="loop" />
                  </div>
                  <h3>{w.title}</h3>
                  <p>{w.line}</p>
                  <a className="btn" href={w.href}>
                    {w.go}
                  </a>
                </div>
              ))}
            </div>
            <div className="bar" />
          </div>
        </section>

        <section id="pricing">
          <div className="in px">
            <Plans plans={plans} days={TRIAL_DAYS} />
            <div className="rate">
              <div>
                <h3>What X charges when you build it yourself</h3>
                <p className="mut">X bills developers for every call, and a post with a link costs about 13 times more than one without. Our plans include both.</p>
                <p className="mut sml">Rates from docs.x.com, December 2026.</p>
              </div>
              <dl>
                {RATES.map(([what, cost]) => (
                  <div key={what}>
                    <dt>{what}</dt>
                    <dd>{cost}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </section>

        <section id="faq">
          <div className="in px faq">
            <div>
              <h2>Frequently asked questions</h2>
              <div className="fig">
                <Hairline name="query" walk="loop" />
              </div>
            </div>
            <div>
              {FAQ.map(([q, a], i) => (
                <details key={q} name="faq" open={i === 0}>
                  <summary>
                    {q}
                    <Icon name="down" />
                  </summary>
                  <p>{a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <Final />
      </main>

      <footer className="f">
        <div className="fg">
          <div>
            <a className="logo" href="#home" aria-label="Xcalibruh">
              <Logo title="" />
            </a>
            <p className="mut">The posting layer for X. Not affiliated with X Corp.</p>
          </div>
          <div>
            <h4>Product</h4>
            <a href="#product">Overview</a>
            <a href="#usecases">Use cases</a>
            <a href="#pricing">Pricing</a>
          </div>
          <div>
            <h4>Developers</h4>
            <a href="#developers">MCP server</a>
            <a href="#developers">REST API</a>
          </div>
          <div>
            <h4>Account</h4>
            <Link href="/signup">Create an account</Link>
            <Link href="/login">Sign in</Link>
          </div>
          <div>
            <h4>More</h4>
            <a href="#faq">FAQ</a>
            <Link href="/terms">Terms</Link>
            <Link href="/privacy">Privacy Policy</Link>
          </div>
        </div>
        <div className="fw" data-field="">
          <PixelField kind="word" />
        </div>
      </footer>
    </div>
  );
}
