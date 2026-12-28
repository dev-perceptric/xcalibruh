import type { Metadata } from "next";
import Link from "next/link";
import { Hairline } from "@/components/Hairline";
import { CalendarDemo } from "@/components/home/CalendarDemo";
import { CopyLine, Hero, Route } from "@/components/home/Hero";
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

const TITLE = "Xcalibruh: post to X from Claude and ChatGPT";
const ABOUT = "Tell Claude or ChatGPT what to post. Xcalibruh puts it on your calendar and sends it to X on time. No X developer account.";
export const metadata: Metadata = { title: TITLE, description: ABOUT, openGraph: { title: TITLE, description: ABOUT, type: "website", siteName: "Xcalibruh" } };
// APP_URL is read when the server runs, not when it's built.
export const dynamic = "force-dynamic";

const many = (n: number | null, one: string, more: string) => (n == null ? `Unlimited ${more}` : `${n} ${n === 1 ? one : more}`);
const ABOUT_PLAN: Partial<Record<PlanId, { line: string; cubes: 1 | 3 | 10; adds: string[] }>> = {
  creator: { line: "For you and your own accounts.", cubes: 1, adds: ["MCP and API", "Best times from your results"] },
  pro: { line: "For a team that checks before it posts.", cubes: 3, adds: ["Client approvals", "Reports by link, PDF and email"] },
  agency: { line: "For client work, each one kept apart.", cubes: 10, adds: ["Your logo on reports", "A credit limit for each brand"] },
};
const plans: PlanView[] = (Object.keys(ABOUT_PLAN) as PlanId[]).map((id) => {
  const p = PLANS[id];
  const a = ABOUT_PLAN[id]!;
  return { id, name: p.name, month: p.price, year: p.yearly, line: a.line, cubes: a.cubes, has: [many(p.channels, "X account", "X accounts"), many(p.postsPerMonth, "post", "posts"), many(p.members, "person", "people"), many(p.brands, "brand", "brands"), ...a.adds] };
});

const WAYS: { figure: "plug" | "patch" | "phone"; title: string; line: string; href: string; go: string }[] = [
  { figure: "plug", title: "From your chat", line: "Ask Claude, ChatGPT or Cursor. They can write posts and threads, fill your queue and read your results.", href: "#how", go: "See how to connect" },
  { figure: "patch", title: "From your code", line: "One request makes a post. Call the API from a script, your backend or an n8n workflow.", href: "#developers", go: "See a request" },
  { figure: "phone", title: "By hand", line: "Write, move and approve posts yourself, on a computer or a phone. What your AI drafted waits there for you.", href: "#product", go: "Try the calendar" },
];

const RATES = [
  ["Create a post", "$0.015"],
  ["Create a post with a link", "$0.200"],
  ["Read a post", "$0.005"],
  ["Read a user", "$0.010"],
  ["Delete a post", "$0.010"],
];

const FAQ = [
  ["What is Xcalibruh?", "It lets Claude, ChatGPT and other AI apps post to your X account, and gives you one calendar to see, change and approve it all. You can also write and plan posts yourself."],
  ["How do I connect Claude or ChatGPT?", "Add a custom connector in the app’s settings, paste the Xcalibruh link and sign in. After that, just ask. Custom connectors aren’t on every ChatGPT and Claude plan, so check yours first."],
  ["Do I need an X developer account?", "No. You sign in with X once, like in any other app. We handle the technical side, including what X charges for each post."],
  ["Can my AI post without asking me?", "Only if you ask it to post or schedule. Otherwise a post is saved as a draft and waits for you. On Pro and Agency you can also require a yes before your team’s posts go out."],
  ["Is automated posting allowed on X?", "Scheduling and posting your own original content is fine. Spam replies, mass follows and copied posts are not, so Xcalibruh doesn’t offer them."],
  ["What happens if a post fails?", "When X is down or slow we try again by ourselves. A thread picks up at the part that failed. If it still doesn’t work, you get an email that says why in plain words."],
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
            <a href="#how">How it works</a>
            <a href="#product">Calendar</a>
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
              Start free
            </Link>
          </div>
        </div>
      </header>

      <main>
        <Hero>
          <p>Tell Claude or ChatGPT what you want to say. Xcalibruh puts it on your calendar and sends it to X on time, so you can get back to work.</p>
          <div className="row">
            <Link className="btn k" href="/signup">
              Start free for {TRIAL_DAYS} days
            </Link>
            <a className="btn" href="#how">
              See how to connect
            </a>
          </div>
          <p className="mut sml">No card needed. No X developer account.</p>
        </Hero>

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

        <section id="how">
          <div className="in px">
            <div className="two">
              <h2>Set it up once. It takes a few minutes.</h2>
              <div>
                <p>This is the link your AI needs:</p>
                <CopyLine value={`${app}/api/mcp`} />
              </div>
            </div>
            <div className="st3">
              <div>
                <h3>
                  <span>1.</span> Connect X
                </h3>
                <p>
                  <b>Make an account and sign in with X.</b> It works like signing in to any other app.
                </p>
              </div>
              <div>
                <h3>
                  <span>2.</span> Add the link to your AI
                </h3>
                <p>
                  <b>In Claude or ChatGPT, add a custom connector,</b> paste the link above and sign in.
                </p>
              </div>
              <div>
                <h3>
                  <span>3.</span> Just ask
                </h3>
                <p>
                  <b>“Post this tomorrow at 9.”</b> It lands on your calendar and goes out on time, even with your laptop closed.
                </p>
              </div>
            </div>
          </div>
          <Route />
        </section>

        <section id="product" className="g">
          <div className="in px">
            <div className="two">
              <h2>See your whole week before anyone else does.</h2>
              <p>Whatever you or your AI plan shows up here. Move a post, fix a word, or hold it back until you’re sure. Go on, try it.</p>
            </div>
            <CalendarDemo />
          </div>
        </section>

        <section>
          <div className="in px">
            <div className="two">
              <h2>You bring the idea. We do the fiddly part.</h2>
              <p>You know what you want to say. It’s the logging in, trimming, scheduling and checking that eats your morning.</p>
            </div>
            <Features />
          </div>
        </section>

        <section className="g">
          <div className="in px alt">
            <Hours />
            <div>
              <h2>Stop guessing when to post.</h2>
              <p>“Tuesday at 9” is somebody else’s best time. Xcalibruh looks at how your own posts did, finds your good hours and offers the next free one.</p>
              <Link className="btn" href="/signup">
                Find your best hours
              </Link>
            </div>
          </div>
        </section>
        <section className="g">
          <div className="in px alt">
            <div>
              <h2>Too much for one post? Make it a thread.</h2>
              <p>Each part counts its own characters while you write, and they go out in the right order. Add pictures wherever you like.</p>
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
              <h2>X is down? Go have lunch.</h2>
              <p>We wait a minute and try again, then a bit longer each time. A thread carries on from the part that failed, so nothing goes out twice.</p>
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
              <h2>Building something? One call posts to X.</h2>
              <p>Post, schedule or thread with one request, and get a webhook when it’s live. You don’t register an X app, buy API credits or count rate limits.</p>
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
              <h2>Chat, code or click. It’s all one calendar.</h2>
              <p>Use whichever fits the day. Every post gets the same checks and lands in the same place.</p>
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
                <p className="mut">X bills developers for every single call. A post with a link costs about 13 times more than one without. Our plans include both.</p>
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
            <p className="mut">Post to X from your chat. Not affiliated with X Corp.</p>
          </div>
          <div>
            <h4>Product</h4>
            <a href="#how">How it works</a>
            <a href="#product">Calendar</a>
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
