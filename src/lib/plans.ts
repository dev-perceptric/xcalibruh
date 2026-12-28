// The plans: what each one costs and includes. Pure, so the server (billing.ts), the locked-feature rules (perks.ts) and
// the tests read the same table.

export type PlanId = "free" | "solo" | "creator" | "pro" | "agency";

/** Every plan's price and limits. Change the numbers here. null means unlimited. */
/** members counts the team (owners, admins, editors); clients who only approve don't take a seat. null means unlimited. */
/** sold: people can pick it. free is where a workspace lands when its trial ends without a plan. */
/** yearly: the price for a year (20% off). ai: the agent, AI writing and AI media; without a plan there's none. */
/** aiCredits: credits each month, refilled on the billing date. 0 on the plans sold now: AI is pay as you go, from
 *  credit packs (creditRules.ts has the price list). */
/** approvals: brands can ask for approval and clients can be invited. brandLimits: a credit limit for each brand. */
/** reports: saved reports with share links and scheduled emails; whiteLabel: the agency's logo and color on them. */
export type Plan = { name: string; sold: boolean; price: number; yearly: number; members: number | null; brands: number | null; channels: number; postsPerMonth: number | null; ai: boolean; aiCredits: number; approvals: boolean; brandLimits: boolean; reports: boolean; whiteLabel: boolean };

/** The plans sold now. */
export const PLANS: Record<PlanId, Plan> = {
  free: { name: "No plan", sold: false, price: 0, yearly: 0, members: 1, brands: 1, channels: 0, postsPerMonth: 0, ai: false, aiCredits: 0, approvals: false, brandLimits: false, reports: false, whiteLabel: false },
  // Not sold. Here so a subscription moved to it in Stripe never gets more than Creator.
  solo: { name: "Solo", sold: false, price: 15, yearly: 144, members: 1, brands: 1, channels: 3, postsPerMonth: null, ai: true, aiCredits: 0, approvals: false, brandLimits: false, reports: false, whiteLabel: false },
  creator: { name: "Creator", sold: true, price: 29, yearly: 276, members: 3, brands: 1, channels: 3, postsPerMonth: null, ai: true, aiCredits: 0, approvals: false, brandLimits: false, reports: false, whiteLabel: false },
  pro: { name: "Pro", sold: true, price: 49, yearly: 468, members: null, brands: 5, channels: 5, postsPerMonth: null, ai: true, aiCredits: 0, approvals: true, brandLimits: false, reports: true, whiteLabel: false },
  agency: { name: "Agency", sold: true, price: 99, yearly: 948, members: null, brands: null, channels: 30, postsPerMonth: null, ai: true, aiCredits: 0, approvals: true, brandLimits: true, reports: true, whiteLabel: true },
};
