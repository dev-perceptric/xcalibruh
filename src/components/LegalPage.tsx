import Link from "next/link";
import { PublicFrame } from "./PublicCard";
import POLICIES from "../../compliance/policies.json";

// The frame of the privacy policy and the terms: a title with the date from compliance/policies.json, a list of the
// sections on a wide screen, and the sections.

export type LegalSection = { id: string; title: string; body: React.ReactNode };

export const SUPPORT = "support@xcalibruh.com";

export function Out({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a href={href} className="text-ink underline decoration-line-strong underline-offset-4 hover:decoration-signal">
      {children}
    </a>
  );
}

export const Mail = () => <Out href={`mailto:${SUPPORT}`}>{SUPPORT}</Out>;

/** Rows of a name and what it means, split by hairlines. */
export function Rows({ rows }: { rows: [string, React.ReactNode][] }) {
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

export function LegalPage({ doc, title, line, sections }: { doc: "terms" | "privacy"; title: string; line: string; sections: LegalSection[] }) {
  const updated = new Date(`${POLICIES[doc].version}T00:00:00Z`).toLocaleDateString("en-US", { dateStyle: "long", timeZone: "UTC" });
  return (
    <PublicFrame>
      <main className="mx-auto w-[calc(100%-32px)] max-w-[1168px] flex-1 border-x border-line px-5 pt-14 pb-[calc(80px+var(--consent-space,0px))] sm:px-8 sm:pt-20">
        <header className="max-w-[720px]">
          <h1 className="font-serif text-[40px] leading-[1.08] font-light text-ink sm:text-[56px]">{title}</h1>
          <p className="mt-5 text-[17px] leading-relaxed text-muted">{line}</p>
          <p className="mt-4 font-mono text-[13px] text-muted">Updated {updated}</p>
        </header>
        <div className="mt-14 grid gap-12 lg:grid-cols-[220px_minmax(0,720px)]">
          <nav aria-label="On this page" className="hidden lg:block">
            <ol className="sticky top-8 space-y-2 text-[14px] text-muted">
              {sections.map((s) => (
                <li key={s.id}>
                  <a href={`#${s.id}`} className="hover:text-ink">
                    {s.title}
                  </a>
                </li>
              ))}
            </ol>
          </nav>
          <div className="space-y-12 text-[15px] leading-relaxed text-muted">
            {sections.map((s) => (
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
