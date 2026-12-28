// The plans. They prove: $29, $49 and $99 come with 3, 5 and 30 X accounts and no monthly credits, there is no free
// plan, and a bigger plan never has less than a smaller one.
import { test } from "node:test";
import assert from "node:assert/strict";
import { PLANS, type PlanId } from "../src/lib/plans";

const IDS = Object.keys(PLANS) as PlanId[];

test("three plans are sold, and there is no free one", () => {
  assert.deepEqual(IDS.filter((id) => PLANS[id].sold).map((id) => [id, PLANS[id].price, PLANS[id].channels, PLANS[id].aiCredits]), [["creator", 29, 3, 0], ["pro", 49, 5, 0], ["agency", 99, 30, 0]]);
  assert.equal(PLANS.free.channels, 0);
  assert.equal(PLANS.free.postsPerMonth, 0);
});

test("a bigger plan never has less than a smaller one", () => {
  const sold = IDS.filter((id) => PLANS[id].sold).map((id) => PLANS[id]);
  const size = (v: number | null) => v ?? Infinity;
  for (let i = 1; i < sold.length; i++) {
    const [small, big] = [sold[i - 1], sold[i]];
    for (const k of ["channels", "members", "brands", "postsPerMonth"] as const) assert.ok(size(big[k]) >= size(small[k]), `${big.name} ${k}`);
    for (const k of ["ai", "approvals", "brandLimits", "reports", "whiteLabel"] as const) assert.ok(big[k] || !small[k], `${big.name} ${k}`);
  }
});
