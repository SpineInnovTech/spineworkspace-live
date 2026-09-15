/**
 * Route-equivalence contract — the same authorized Account must mean the
 * same thing on every canonical route that renders it.
 *
 *   /accounts/:accountId                 — entity deep-link route
 *   /account-success/account-360         — canonical Work L1 domain view
 *
 * The two routes are allowed different layouts, never different business
 * meaning: same primary Account, KPI states, signals, linked Work, action
 * posture, freshness/coverage. A user who opens the deep link from a signal
 * and the user who opens the domain view must see the same account story.
 */

import { test, expect, type Page } from "@playwright/test";
import { getProjectionFixture } from "../fixtures/account-projections";
import type { WorkbenchProjection } from "@integratewise/contracts";

const DEEP_LINK = "/accounts/acme-corp";
const DOMAIN_ROUTE = "/account-success/account-360";

async function injectProjection(page: Page, projection: WorkbenchProjection) {
  await page.addInitScript((p) => {
    (window as any).__WORKBENCH_PROJECTION__ = p;
    (window as any).__WORKBENCH_QA_MODE__ = true;
  }, projection as unknown as Record<string, unknown>);
}

/** The business-meaning fingerprint of an Account projection render. */
async function accountFingerprint(page: Page) {
  await page.waitForLoadState("networkidle");
  const kpiStates = await page
    .locator("[data-testid^=kpi-card]")
    .evaluateAll((els) =>
      els
        .map((el) => `${el.getAttribute("data-testid")}::${el.textContent?.trim()}`)
        .sort()
    );
  const signalTitles = await page
    .locator("[data-testid=signal-card]")
    .evaluateAll((els) => els.map((el) => el.textContent?.trim()).sort());
  const workItems = await page
    .locator("[data-testid=work-item]")
    .evaluateAll((els) => els.map((el) => el.textContent?.trim()).sort());
  return { kpiStates, signalTitles, workItems };
}

test.describe("Route equivalence — same Account, same meaning", () => {
  for (const state of ["account-at-risk", "account-verified-outcome", "account-stale-context"]) {
    test(`${state}: deep-link and domain view resolve identical business meaning`, async ({
      page,
    }) => {
      const fixture = getProjectionFixture(state)!;

      await injectProjection(page, fixture.projection);
      await page.goto(DEEP_LINK);
      const deepLink = await accountFingerprint(page);

      await page.goto(DOMAIN_ROUTE);
      const domain = await accountFingerprint(page);

      // Same KPI states — every KPI card renders identical status + explanation.
      expect(domain.kpiStates).toEqual(deepLink.kpiStates);
      // Same signals — identical signal cards.
      expect(domain.signalTitles).toEqual(deepLink.signalTitles);
      // Same linked Work — identical work items.
      expect(domain.workItems).toEqual(deepLink.workItems);
    });
  }

  test("domain route renders the canonical chain, not a degraded shell", async ({ page }) => {
    const fixture = getProjectionFixture("account-at-risk")!;
    await injectProjection(page, fixture.projection);
    await page.goto(DOMAIN_ROUTE);
    await page.waitForLoadState("networkidle");

    await expect(page.locator("[data-testid=signal-linked-work]")).toBeVisible();
    await expect(page.locator("[data-testid=signal-lifecycle]")).toContainText("active");
    await expect(page.locator("[data-testid=signal-evidence-basis]")).toContainText("met");
  });
});
