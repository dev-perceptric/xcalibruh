import type { Metadata } from "next";
import Link from "next/link";
import { CookieSettings } from "@/components/CookieConsent";
import { PublicFrame } from "@/components/PublicCard";
import { AUDIT_KEEP_DAYS } from "@/lib/auditLogRules";
import { RETENTION } from "@/lib/retention";
import POLICIES from "../../../compliance/policies.json";

// The privacy policy. It says what the code does today, so a change to what's stored, for how long, or who gets it
// changes this page too: retention.ts (keep times), ops/backup.sh (backups), compliance/subprocessors.json (companies).
// Change the date in compliance/policies.json with it.

export const metadata: Metadata = { title: "Privacy Policy · Xcalibruh", description: "What Xcalibruh collects, why, who helps us run it, and how to delete it.", alternates: { canonical: "/privacy" } };

const MAIL = "support@xcalibruh.com";
const updated = new Date(`${POLICIES.privacy.version}T00:00:00Z`).toLocaleDateString("en-US", { dateStyle: "long", timeZone: "UTC" });

function Out({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a href={href} className="text-ink underline decoration-line-strong underline-offset-4 hover:decoration-signal">
      {children}
    </a>
  );
}

const Mail = () => <Out href={`mailto:${MAIL}`}>{MAIL}</Out>;

/** Rows of a name and what it means, split by hairlines. */
function Rows({ rows }: { rows: [string, React.ReactNode][] }) {
  return (
    <dl className="border-t border-line">
      {rows.map(([k, v]) => (
        <div key={k} className="grid gap-x-6 gap-y-1 border-b border-line py-3 sm:grid-cols-[190px_1fr]">
          <dt className="font-medium text-ink">{k}</dt>
          <dd>{v}</dd>
        </div>
      ))}
    </dl>
  );
}

const SECTIONS: { id: string; title: string; body: React.ReactNode }[] = [
  {
    id: "collect",
    title: "What we collect",
    body: (
      <>
        <Rows
          rows={[
            ["Your account", "Your name, email address and, if you give one, your company. Your password is stored only as a hash, so we can’t read it."],
            ["Google sign-in", "If you sign in with Google, we get your name, email address and profile picture from Google. We never see your Google password."],
            ["Your X account", "Its name, username, picture and account number, so we can show it and post to it."],
            ["What you make", "Posts, threads, schedules, pictures, videos, comments, brand details and chats with the AI agent."],
            ["Results", "Numbers X gives us for your posts, such as views, likes, replies and reposts."],
            ["Security records", "Your IP address and browser type when you sign in, a random ID for each browser you use, and a log of important actions in your workspace."],
            ["Billing", "If you buy a plan, Stripe takes the payment. We get your billing details and plan, never your full card number."],
          ]}
        />
        <p>
          If someone invites you to a workspace, they give us your email address. If you comment on a post through a review link, we keep your comment and the name you typed.
        </p>
      </>
    ),
  },
  {
    id: "use",
    title: "How we use it",
    body: (
      <>
        <ul className="list-disc space-y-1.5 pl-5 marker:text-line-strong">
          <li>To run Xcalibruh: save, schedule and publish your posts, and show their results.</li>
          <li>To keep accounts safe, stop abuse and fix errors.</li>
          <li>To email you about your account, failed posts and billing.</li>
          <li>To send a few getting-started tips. Each one has a link to turn them off.</li>
          <li>To answer you when you write to us.</li>
        </ul>
        <p>We don’t sell your data, and we don’t use it for advertising.</p>
        <p>
          Where the law asks for a legal reason: we use most of it to provide the service you signed up for, some because we have a fair interest in keeping it safe and working, some because the law requires it, and optional cookies only with your consent.
        </p>
      </>
    ),
  },
  {
    id: "google",
    title: "Data from Google",
    body: (
      <>
        <p>We use your name, email address and profile picture from Google only to create your account, sign you in and show people in your workspace who you are. We don’t ask for your Gmail, contacts, calendar or files.</p>
        <p>
          We don’t sell Google data, use it for advertising, use it to train AI, or give it to anyone except the companies that run Xcalibruh for us. Xcalibruh’s use of information received from Google APIs follows the{" "}
          <Out href="https://developers.google.com/terms/api-services-user-data-policy">Google API Services User Data Policy</Out>, including the Limited Use requirements.
        </p>
        <p>
          You can remove Xcalibruh’s access at any time in <Out href="https://myaccount.google.com/connections">your Google Account</Out>.
        </p>
      </>
    ),
  },
  {
    id: "x",
    title: "Data from X",
    body: (
      <>
        <p>
          You connect X through Post for Me, a posting service run by Day Moon Development LLC. It keeps your X sign-in, publishes your posts and sends back their results. We save your account’s ID there, not your X password or your X sign-in keys. Its own{" "}
          <Out href="https://www.postforme.dev/privacy">privacy policy</Out> covers what it keeps.
        </p>
        <p>
          We post only what you, your team or an app you connected tells us to. Posts are public on X unless your X account is private, and X’s own privacy policy covers them there. Deleting something from Xcalibruh doesn’t always delete it from X.
        </p>
        <p>
          When you disconnect an X account, we ask Post for Me to end its access. You can also end it yourself in X, under Settings, Security and account access, Apps and sessions.
        </p>
      </>
    ),
  },
  {
    id: "ai",
    title: "AI features and apps you connect",
    body: (
      <>
        <p>AI features run only when you use them. The text you ask about, with the brand details it needs, goes to Anthropic. Requests for AI pictures and videos go to fal.ai. We don’t train AI models on your data.</p>
        <p>If you connect an outside app or AI assistant, such as Claude or ChatGPT, through our API or MCP server, it can see and do what you allowed. What it does with that data is covered by its own policy. You can remove its access in Settings.</p>
      </>
    ),
  },
  {
    id: "share",
    title: "Who helps us run it",
    body: (
      <>
        <p>We share data only with the companies we need, and only what each one needs:</p>
        <Rows
          rows={[
            ["OVHcloud", "Servers for the app, the database and your files"],
            ["Post for Me", "X sign-in, posting and results"],
            ["Purelymail", "Sending email"],
            ["Stripe", "Payments, if you buy a plan"],
            ["Anthropic", "AI writing and the agent, if you use them"],
            ["fal.ai", "AI pictures and videos, if you use them"],
          ]}
        />
        <p>
          When you pick a password, we check whether it has appeared in a known leak with Have I Been Pwned. Only the first 5 characters of a scrambled version are sent, never your password or email.
        </p>
        <p>We may also share data if the law requires it, or with a new owner if Xcalibruh is ever sold, under the same promises. We’d tell you first where we’re allowed to.</p>
        <p>Some of these companies are in the United States or other countries, so your data may be handled outside the country you live in.</p>
      </>
    ),
  },
  {
    id: "keep",
    title: "How long we keep it",
    body: (
      <>
        <p>We keep your data while your account is open. Some of it goes sooner:</p>
        <Rows
          rows={[
            ["Unfinished X sign-ins", `${RETENTION.oauthStateMs / 3600000} hour`],
            ["Data exports", "24 hours"],
            ["Background jobs and error records", `${RETENTION.jobsDoneDays} days`],
            ["Database backups", "7 days"],
            ["AI agent chats", `${RETENTION.agentChatDays} days after the last message`],
            ["The log of actions in a workspace", `${AUDIT_KEEP_DAYS} days`],
          ]}
        />
        <p>
          Deleted data can stay in backups for up to 7 more days. If you delete your account but a workspace you shared stays open, its log keeps your email address next to what you did until those records reach {AUDIT_KEEP_DAYS} days. We keep invoices and other records for as long as the law asks.
        </p>
      </>
    ),
  },
  {
    id: "rights",
    title: "Your choices and rights",
    body: (
      <>
        <p>In Settings you can change your details, download your data, disconnect X, delete a workspace or delete your account. Deleting your account also deletes workspaces where you’re the only member.</p>
        <p>
          Depending on where you live, you may also have the right to see, correct, move or delete your data, to limit or object to how we use it, and to take back your consent. Email <Mail /> and we’ll answer within 30 days. We may ask you to prove the account is yours. You can also complain to your local data protection authority.
        </p>
      </>
    ),
  },
  {
    id: "cookies",
    title: "Cookies",
    body: (
      <>
        <p>We use cookies that keep you signed in, remember your browser and save your choices. We don’t use advertising cookies. Analytics cookies stay off unless you allow them.</p>
        <p>
          <CookieSettings />
        </p>
      </>
    ),
  },
  {
    id: "safe",
    title: "How we protect it",
    body: (
      <p>
        Data travels over HTTPS. Sign-in keys we store are encrypted, only our own servers can read the database, and each workspace is kept apart from the others. You can add two-factor sign-in in Settings, and we email you when a new device signs in. No service is perfectly safe: if a leak affects you, we’ll tell you as the law requires.
      </p>
    ),
  },
  { id: "children", title: "Children", body: <p>Xcalibruh isn’t for children under 13, or under the age your country sets for using X. If a child has given us data, email us and we’ll delete it.</p> },
  { id: "changes", title: "Changes to this policy", body: <p>If we change this policy, we’ll update the date at the top. If the change is a big one, we’ll email you or show it in the app before it starts.</p> },
  {
    id: "contact",
    title: "Contact",
    body: (
      <p>
        Xcalibruh is run by Perceptric, which is responsible for your data. Write to <Mail />.
      </p>
    ),
  },
];

export default function Privacy() {
  return (
    <PublicFrame>
      <main className="mx-auto w-[calc(100%-32px)] max-w-[1168px] flex-1 border-x border-line px-5 pt-14 pb-[calc(80px+var(--consent-space,0px))] sm:px-8 sm:pt-20">
        <header className="max-w-[720px]">
          <h1 className="font-serif text-[40px] leading-[1.08] font-light text-ink sm:text-[56px]">Privacy Policy</h1>
          <p className="mt-5 text-[17px] leading-relaxed text-muted">What Xcalibruh collects, why, who helps us run it, and how to delete it.</p>
          <p className="mt-4 font-mono text-[13px] text-muted">Updated {updated}</p>
        </header>
        <div className="mt-14 grid gap-12 lg:grid-cols-[220px_minmax(0,720px)]">
          <nav aria-label="On this page" className="hidden lg:block">
            <ol className="sticky top-8 space-y-2 text-[14px] text-muted">
              {SECTIONS.map((s) => (
                <li key={s.id}>
                  <a href={`#${s.id}`} className="hover:text-ink">
                    {s.title}
                  </a>
                </li>
              ))}
            </ol>
          </nav>
          <div className="space-y-12 text-[15px] leading-relaxed text-muted">
            {SECTIONS.map((s) => (
              <section key={s.id} id={s.id} className="scroll-mt-8 space-y-4">
                <h2 className="font-serif text-[26px] leading-tight font-light text-ink">{s.title}</h2>
                {s.body}
              </section>
            ))}
            <p className="border-t border-line pt-6">
              <Link href="/" className="text-ink underline decoration-line-strong underline-offset-4 hover:decoration-signal">
                Back to Xcalibruh
              </Link>
            </p>
          </div>
        </div>
      </main>
    </PublicFrame>
  );
}
