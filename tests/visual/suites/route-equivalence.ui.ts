/**
 * Route-equivalence contract — the same authorized Account must mean the
 * same thing on every canonical route that renders it.
 *
 *   /workspace/accounts/:accountId     — entity deep-link route
 *   /workspace/work/account-360        — canonical Work L1 domain view
 *
 * The two routes are allowed different layouts, never different business
 * meaning: same primary Account, KPI states, signals, linked Work, action
 * posture, freshness/coverage. A user who opens the deep link from a signal
 * and the user who opens the domain view must see the same account story.
 */

import { appendFileSync, mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { test, expect, type Page } from "@playwright/test";
import { getProjectionFixture } from "../fixtures/account-projections";
import type { WorkbenchProjection } from "@spineworkspace/contracts";

const DEEP_LINK = "/workspace/accounts/acme-corp";
const DOMAIN_ROUTE = "/workspace/work/account-360";
const DEBUG_LOG = "/opt/cursor/logs/debug.log";

// #region agent log
function testDbg(hypothesisId: string, message: string, data: Record<string, unknown>) {
  try {
    mkdirSync(dirname(DEBUG_LOG), { recursive: true });
    appendFileSync(
      DEBUG_LOG,
      JSON.stringify({
        hypothesisId,
        location: "route-equivalence.ui.ts",
        message,
        data,
        timestamp: Date.now(),
      }) + "\n"
    );
  } catch {
    /* ignore */
  }
}
// #endregion

async function injectProjection(page: Page, projection: WorkbenchProjection) {
  await page.addInitScript(
    (p) => {
      window.__WORKBENCH_PROJECTION__ = p;
      window.__WORKBENCH_QA_MODE__ = true;
    },
    projection as unknown as Record<string, unknown>
  );
}

/** The business-meaning fingerprint of an Account projection render. */
async function accountFingerprint(page: Page, label: string, state: string) {
  await page.waitForLoadState("networkidle");
  // networkidle alone can sample pre-hydrate SSR shells; wait for the
  // WorkbenchProjection KPI strip that both routes must expose.
  await page.locator("[data-testid=kpi-strip]").waitFor({ state: "attached", timeout: 15_000 });
  const diagnostics = await page.evaluate(() => {
    const kpiEls = Array.from(document.querySelectorAll("[data-testid^=kpi-card]"));
    return {
      path: location.pathname,
      viewport: { w: window.innerWidth, h: window.innerHeight },
      qaMode: !!(window as any).__WORKBENCH_QA_MODE__,
      hasInjected: !!(window as any).__WORKBENCH_PROJECTION__,
      injectedKpis: (window as any).__WORKBENCH_PROJECTION__?.kpis?.length ?? 0,
      kpiStrip: !!document.querySelector("[data-testid=kpi-strip]"),
      l1DomainView: !!document.querySelector("[data-testid=l1-domain-view]"),
      workRegionSlots: !!document.querySelector("[data-testid=work-region-slots]"),
      unavailable: !!document.querySelector('[aria-label="Account 360 projection unavailable"]'),
      loadingText: document.body?.innerText?.slice(0, 200) ?? "",
      kpiCardCount: kpiEls.length,
    };
  });
  // #region agent log
  testDbg("A", `fingerprint:${label}`, { state, ...diagnostics });
  // #endregion
  const kpiStates = await page
    .locator("[data-testid^=kpi-card]")
    .evaluateAll((els) =>
      els.map((el) => `${el.getAttribute("data-testid")}::${el.textContent?.trim()}`).sort()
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
      const deepLink = await accountFingerprint(page, "deep-link", state);

      await page.goto(DOMAIN_ROUTE);
      const domain = await accountFingerprint(page, "domain", state);

      // #region agent log
      testDbg("E", "pair compare", {
        state,
        deepKpiLen: deepLink.kpiStates.length,
        domainKpiLen: domain.kpiStates.length,
        match: JSON.stringify(deepLink.kpiStates) === JSON.stringify(domain.kpiStates),
      });
      // #endregion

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
    await page.locator("[data-testid=kpi-strip]").waitFor({ state: "attached", timeout: 15_000 });

    await expect(page.locator("[data-testid=signal-linked-work]")).toBeVisible();
    await expect(page.locator("[data-testid=signal-lifecycle]")).toContainText("active");
    await expect(page.locator("[data-testid=signal-evidence-basis]")).toContainText("met");
  });
});
