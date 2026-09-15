/**
 * Spine-to-screen causality — the 9th release gate.
 *
 * Proves the canonical chain end-to-end:
 *   canonical Business Context update
 *   → KPI evaluation
 *   → signal upsert/resolve
 *   → linked Work update
 *   → projection invalidation / refresh
 *   → changed WorkbenchProjection
 *   → visible UI update
 *
 * This is the definitive UI/backend alignment test. A Workbench can validate a
 * schema while still displaying stale information after the canonical state
 * changes — that would undermine the core promise of SpineWorkspace.
 *
 * In fixture mode the "canonical update" is simulated by injecting an updated
 * WorkbenchProjection (the refreshed projection after a verified support-case
 * resolution). In live mode this would reconcile a real source event.
 */

import { test, expect } from "@playwright/test";
import { getProjectionFixture } from "../fixtures/account-projections";
import type { WorkbenchProjection } from "@integratewise/contracts";

test.describe("Spine-to-screen causality", () => {
  test("canonical context update refreshes the rendered projection", async ({ page }) => {
    // 1. Load Acme Account screen in at-risk state.
    const atRisk = getProjectionFixture("account-at-risk")!;
    await page.addInitScript((projection) => {
      (window as any).__WORKBENCH_PROJECTION__ = projection;
      (window as any).__WORKBENCH_QA_MODE__ = true;
    }, atRisk.projection as unknown as Record<string, unknown>);

    await page.goto("/accounts/acme-corp");
    await page.waitForLoadState("networkidle");

    // 2. Assert: Renewal Readiness = "Needs attention" (at_risk).
    const kpiCard = page.locator("[data-testid=kpi-card-renewal_readiness]");
    await expect(kpiCard).toBeVisible();
    await expect(kpiCard).toContainText("Needs attention");

    // 3. Simulate canonical update: a verified support-case resolution
    //    reconciles and the projection refreshes. Replace the injected
    //    projection with the verified-outcome state and dispatch the
    //    projection-refresh event — the same event live mode listens for.
    const verified = getProjectionFixture("account-verified-outcome")!;
    await page.evaluate((p: WorkbenchProjection) => {
      (window as any).__WORKBENCH_PROJECTION__ = p;
      window.dispatchEvent(new CustomEvent("workbench:projection-refresh"));
    }, verified.projection);

    // 4–7. The page must re-render from the refreshed projection — the
    //    at-risk KPI text must be gone, the verified outcome visible. A stale
    //    render is a hard failure: that is the core promise under test.
    const refreshedKpi = page.locator("[data-testid=kpi-card-renewal_readiness]");
    await expect(refreshedKpi).toBeVisible();
    await expect(refreshedKpi).not.toContainText("Needs attention");

    // 8. The UI must distinguish "condition resolved" (verified) from
    //    "work closed" — the verified outcome state must be visibly rendered.
    const verifiedSignals = verified.projection.signals.filter(
      (s) => s.lifecycle === "resolved" || s.status === "actioned"
    );
    if (verifiedSignals.length > 0) {
      await expect(
        page.locator("[data-testid=signal-card]").first()
      ).toBeVisible();
    }
    const outcomeTimeline = page.locator("text=/verified|resolved/i").first();
    await expect(outcomeTimeline).toBeVisible({ timeout: 5_000 });
  });
});
