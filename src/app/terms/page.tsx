import type { Metadata } from "next";
import { LegalPage, Mail, Out, type LegalSection } from "@/components/LegalPage";
import { TRIAL_DAYS } from "@/lib/billing";
import { LOT_MONTHS } from "@/lib/creditRules";

// The terms of service. What they say about trials, plans and credits is what billing.ts, posts.ts and credits.ts do, so
// a change there changes this page too, with the date in compliance/policies.json.

export const metadata: Metadata = { title: "Terms of Service · Xcalibruh", description: "The rules for using Xcalibruh: your account, your posts, plans and payments.", alternates: { canonical: "/terms" } };

const LIST = "list-disc space-y-1.5 pl-5 marker:text-line-strong";

const SECTIONS: LegalSection[] = [
  {
    id: "agreement",
    title: "The agreement",
    body: (
      <>
        <p>These terms are an agreement between you and Perceptric (“we”), which runs Xcalibruh. By creating an account or using Xcalibruh, you agree to them. If you don’t agree, please don’t use it.</p>
        <p>If you use Xcalibruh for a company or a client, you confirm that you’re allowed to agree for them.</p>
      </>
    ),
  },
  {
    id: "account",
    title: "Your account",
    body: (
      <ul className={LIST}>
        <li>You must be at least 13, and old enough to use X where you live. To buy a plan, you must be old enough to make a contract.</li>
        <li>Give us correct details and keep them up to date.</li>
        <li>Keep your password and API keys safe. You’re responsible for what happens in your account, including what people and apps you let in do there.</li>
        <li>
          If you think someone else got in, change your password and write to <Mail /> right away.
        </li>
      </ul>
    ),
  },
  {
    id: "content",
    title: "Your content",
    body: (
      <>
        <p>What you write and upload stays yours. You let us store it, change its format where needed, and send it to X and to the companies that help us run Xcalibruh, only so the service works for you. That ends when you delete the content, except for copies in backups, which go within 7 days, and what’s already on X.</p>
        <p>You must have the right to post everything you put in Xcalibruh. You’re responsible for your posts, including ones an AI or a connected app wrote or published for you.</p>
      </>
    ),
  },
  {
    id: "x",
    title: "X",
    body: (
      <>
        <p>
          Connect only X accounts you own or are allowed to manage. When you use Xcalibruh with X, you must also follow <Out href="https://x.com/en/tos">X’s Terms of Service</Out> and its <Out href="https://help.x.com/en/rules-and-policies/x-automation">automation rules</Out>.
        </p>
        <p>Xcalibruh isn’t part of X Corp. or approved by it. X can change its rules, prices or technology, refuse a post, or limit or suspend an account. We can’t control that, so we can’t promise that every post goes out, or goes out exactly on time. Check posts that really matter.</p>
      </>
    ),
  },
  {
    id: "rules",
    title: "What’s not allowed",
    body: (
      <>
        <p>Don’t use Xcalibruh to:</p>
        <ul className={LIST}>
          <li>break the law, or X’s rules</li>
          <li>send spam, post the same thing from many accounts, or fake likes, follows or trends</li>
          <li>harass or threaten people, or post content that sexualizes children</li>
          <li>pretend to be someone else, or mislead people with scams or fake media</li>
          <li>post things that belong to others without permission</li>
          <li>attack, overload or get around the limits of Xcalibruh, or look at other people’s data</li>
          <li>resell Xcalibruh as your own product without our written OK. Using it for your clients is fine.</li>
        </ul>
      </>
    ),
  },
  {
    id: "ai",
    title: "AI features and connected apps",
    body: (
      <>
        <p>AI can be wrong, and it can write something close to what others have written. Read what it makes before you post it. You decide what gets published.</p>
        <p>If you give an AI agent or another app access, it acts for you, and what it does counts as done by you. You can make posts wait for approval, and you can remove an app’s access in Settings. Other companies’ apps have their own terms.</p>
      </>
    ),
  },
  {
    id: "billing",
    title: "Trial, plans and payments",
    body: (
      <>
        <ul className={LIST}>
          <li>
            <b className="font-medium text-ink">Trial.</b> A new workspace gets {TRIAL_DAYS} days free, with no card. It doesn’t turn into a paid plan by itself. When it ends, you can’t schedule or publish new posts until you pick a plan. Posts you already scheduled can still go out, so remove any you don’t want.
          </li>
          <li>
            <b className="font-medium text-ink">Plans.</b> You pay at the start of each month or year, and the plan renews by itself until you cancel. Stripe handles the payment. Prices are on our homepage, and taxes may be added where the law requires.
          </li>
          <li>
            <b className="font-medium text-ink">Canceling.</b> You can cancel at any time in Settings, under Billing. Your plan then runs until the end of the time you paid for. If you delete the workspace instead, the plan ends right away.
          </li>
          <li>
            <b className="font-medium text-ink">AI credits.</b> Credits you buy last {LOT_MONTHS} months. They can’t be turned back into money or moved to another workspace. If you turn on automatic top-ups, we charge your card when your credits run low, until you turn them off.
          </li>
          <li>
            <b className="font-medium text-ink">Refunds.</b> We don’t refund time or credits you didn’t use, unless the law says we must. If we charged you by mistake, write to us and we’ll put it right.
          </li>
          <li>
            <b className="font-medium text-ink">Failed payments.</b> If a payment fails, Stripe may try again. If it still doesn’t work, your plan may end.
          </li>
          <li>
            <b className="font-medium text-ink">Price changes.</b> We’ll email you at least 30 days before a new price applies to your plan, so you can cancel first.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "ending",
    title: "Ending or pausing an account",
    body: (
      <>
        <p>You can stop at any time and delete your account in Settings. Download your data first if you want to keep it.</p>
        <p>We may limit, pause or close an account that breaks these terms, puts others at risk, or that the law tells us to close. Where we can, we’ll tell you why and give you a chance to fix it first. If you think we got it wrong, write to us.</p>
        <p>If we ever shut Xcalibruh down, we’ll give you at least 30 days’ notice where we can, and refund paid time you couldn’t use.</p>
      </>
    ),
  },
  {
    id: "service",
    title: "The service",
    body: (
      <>
        <p>We work to keep Xcalibruh running well, but we provide it “as is” and “as available”. As far as the law allows, we make no other promises about it, including that it will never stop or have errors, or that your posts will do well. Suggested times and results are estimates.</p>
        <p>We may add, change or remove features. Xcalibruh’s name, design and software belong to us or the people we license them from. If you send us an idea, we may use it without owing you anything.</p>
      </>
    ),
  },
  {
    id: "liability",
    title: "Our responsibility",
    body: (
      <>
        <p>As far as the law allows, we aren’t responsible for lost profits, lost data, lost followers, a limited or suspended X account, or other indirect losses. In total, we’re responsible for no more than what you paid us in the 12 months before the problem.</p>
        <p>If someone makes a claim against us because of what you posted or because you broke these terms, you’ll cover the reasonable costs, as far as the law allows.</p>
        <p>Nothing here takes away rights the law gives you as a consumer, or limits responsibility that the law doesn’t let us limit.</p>
      </>
    ),
  },
  {
    id: "changes",
    title: "Changes to these terms",
    body: <p>If we change these terms, we’ll update the date at the top. If the change is a big one, we’ll email you or show it in the app before it starts. If you keep using Xcalibruh after that, the new terms apply. If you don’t agree, you can cancel and delete your account.</p>,
  },
  {
    id: "other",
    title: "Other things",
    body: (
      <p>
        If one part of these terms turns out not to be valid, the rest still applies. If we don’t act on something right away, we can still act later. You can’t pass your account to someone else without our OK. We may pass this agreement to a company that takes over Xcalibruh. The <Out href="/privacy">Privacy Policy</Out> says how we handle your data.
      </p>
    ),
  },
  {
    id: "contact",
    title: "Contact",
    body: (
      <p>
        Questions or a problem? Write to <Mail /> first, and we’ll try to solve it with you.
      </p>
    ),
  },
];

export default function Terms() {
  return <LegalPage doc="terms" title="Terms of Service" line="The rules for using Xcalibruh: your account, your posts, plans and payments." sections={SECTIONS} />;
}
