/**
 * Visual Contract Suite — Workbench Visual Contract DOM invariants + screenshot capture.
 *
 * This suite does two things for every Workbench surface:
 *   1. Asserts the Workbench Visual Contract DOM invariants (shell stability,
 *      attention visibility, KPI explanation, work ownership, action states).
 *   2. Captures full-page screenshots at each breakpoint for vision-model review.
 *
 * The screenshots are written to tests/visual/screenshots/ and consumed by the
 * vision-reviewer runner. The DOM assertions codify the product doctrine into
 * machine-checkable rules — a screen that passes typechecks but violates the
 * visual contract is not release-ready.
 *
 * Expected data-testid contract (views should expose these):
 *   [data-testid=ia-sidebar]            — stable left navigation
 *   [data-testid=workbench-context-header] — current Business Context header
 *   [data-testid=kpi-strip]             — KPI/pulse strip
 *   [data-testid=work-surface]          — main operational work surface
 *   [data-testid=twin-rail]             — contextual Twin panel
 *   [data-testid=action-bar]            — contextual action bar
 *   [data-testid=freshness-indicator]   — data freshness/coverage indicator
 *   [data-testid=owner-label]           — work item owner
 *   [data-testid=approval-state]        — approval state badge
 *   [data-testid=evidence-link]         — evidence drill-down link
 */

import { test, expect, type Page } from "@playwright/test";
import { ACCOUNT_STATES } from "../screenshot-matrix";
import { getProjectionFixture } from "../fixtures/account-projections";

const SCREENSHOT_DIR = "tests/visual/screenshots";

/**
 * Assert the stable shell invariants that every Workbench surface must satisfy.
 * The left navigation must be present and stable; the central content adapts.
 */
async function assertShellContract(page: Page, breakpoint?: string) {
  // The stable left navigation must be present on every Workbench surface.
  // On mobile viewports the sidebar correctly collapses behind a nav toggle —
  // the contract there is that the affordance exists and the nav is in the DOM.
  const sidebar = page
    .locator("[data-testid=ia-sidebar], nav[data-testid=ia-sidebar], [data-testid=shell-sidebar]")
    .first();
  if (breakpoint === "mobile") {
    await expect(page.locator("[data-testid=mobile-nav-toggle]")).toBeVisible({ timeout: 10_000 });
    await expect(sidebar).toBeAttached({ timeout: 10_000 });
    return;
  }
  await expect(sidebar).toBeVisible({ timeout: 10_000 });
}

/**
 * Capture a full-page screenshot at the current project's viewport.
 * The file name encodes surface + breakpoint so the vision reviewer can
 * pair screenshots with review prompts.
 */
async function captureScreenshot(page: Page, surface: string, breakpoint: string) {
  try {
    await page.waitForLoadState("networkidle", { timeout: 3000 });
  } catch {
    // Dev server HMR keeps network active; proceed after settling
  }
  // Allow fonts and images to settle.
  await page.waitForTimeout(1000);
  await page.screenshot({
    path: `${SCREENSHOT_DIR}/${surface}-${breakpoint}.png`,
    fullPage: true,
  });
}

// ─── Shell surfaces ──────────────────────────────────────────────────────────

const SHELL_SURFACES: Array<{ surface: string; route: string }> = [
  { surface: "home", route: "/workspace/home" },
  { surface: "my-work", route: "/workspace/my-work" },
  { surface: "work-queue", route: "/workspace/queue" },
  { surface: "approval-review", route: "/workspace/approvals" },
];

for (const { surface, route } of SHELL_SURFACES) {
  test.describe(`${surface} — visual contract`, () => {
    test("stable shell renders and screenshot captured", async ({ page }, testInfo) => {
      await page.addInitScript(() => {
        (window as any).__WORKBENCH_QA_MODE__ = true;
      });
      await page.goto(route);
      await assertShellContract(page, testInfo.project.name);
      await captureScreenshot(page, surface, testInfo.project.name);
    });
  });
}

// ─── Account screenshot matrix ──────────────────────────────────────────────
//
// Each Account state is captured at every breakpoint. The fixture data is
// injected via window.__WORKBENCH_FIXTURE__ so views can opt into fixture-driven
// rendering during visual QA. Until the workspace entity hook is wired to a real
// API, the empty state is captured (which is itself a required contract state).

test.describe("Account screenshot matrix", () => {
  for (const state of ACCOUNT_STATES) {
    test.describe(`${state}`, () => {
      test("renders and screenshot captured", async ({ page }, testInfo) => {
        const fixture = getProjectionFixture(state);
        if (!fixture) throw new Error(`No projection fixture for state ${state}`);

        // Inject the full WorkbenchProjection so the Account 360 route renders
        // only from the compiled projection — never from raw API calls.
        await page.addInitScript(
          (projection) => {
            window.__WORKBENCH_PROJECTION__ = projection;
            window.__WORKBENCH_QA_MODE__ = true;
          },
          fixture.projection as unknown as Record<string, unknown>
        );

        await page.goto("/workspace/accounts/acme-corp");
        await page.waitForLoadState("networkidle");

        // The shell must be stable even in fixture mode.
        await assertShellContract(page, testInfo.project.name);
        await captureScreenshot(page, state, testInfo.project.name);
      });
    });
  }
});

// ─── Visual Contract DOM invariants ─────────────────────────────────────────
//
// These tests assert that the Workbench surfaces expose the data-testid hooks
// the visual contract requires. They FAIL until the views expose the testids,
// making the contract enforceable rather than aspirational.

test.describe("Workbench Visual Contract — DOM invariants", () => {
  test("account-360 exposes KPI strip and work surface testids", async ({ page }) => {
    const fixture = getProjectionFixture("account-at-risk");
    await page.addInitScript(
      (projection) => {
        window.__WORKBENCH_PROJECTION__ = projection;
        window.__WORKBENCH_QA_MODE__ = true;
      },
      fixture!.projection as unknown as Record<string, unknown>
    );

    await page.goto("/workspace/accounts/acme-corp");
    await page.waitForLoadState("networkidle");

    // The KPI strip and work surface must be present on the projection-driven
    // Account 360 surface.
    await expect(page.locator("[data-testid=kpi-strip]")).toBeVisible();
    await expect(page.locator("[data-testid=work-surface]")).toBeVisible();
    await expect(page.locator("[data-testid=workbench-context-header]")).toBeVisible();
  });

  test("freshness indicator is visible", async ({ page }) => {
    const fixture = getProjectionFixture("account-stale-context");
    await page.addInitScript(
      (projection) => {
        window.__WORKBENCH_PROJECTION__ = projection;
        window.__WORKBENCH_QA_MODE__ = true;
      },
      fixture!.projection as unknown as Record<string, unknown>
    );

    await page.goto("/workspace/accounts/acme-corp");
    await page.waitForLoadState("networkidle");

    // Freshness must be visible — stale data must never look like normal data.
    await expect(page.locator("[data-testid=freshness-indicator]")).toBeVisible();
  });

  test("action lifecycle states render distinctly, not color-only", async ({ page }) => {
    const fixture = getProjectionFixture("account-awaiting-approval");
    await page.addInitScript(
      (projection) => {
        window.__WORKBENCH_PROJECTION__ = projection;
        window.__WORKBENCH_QA_MODE__ = true;
      },
      fixture!.projection as unknown as Record<string, unknown>
    );

    await page.goto("/workspace/accounts/acme-corp");
    await page.waitForLoadState("networkidle");

    // The awaiting_approval state must render with a readable label + icon,
    // not color alone.
    await expect(page.locator("[data-testid=action-state-awaiting_approval]")).toBeVisible();
    await expect(page.locator("[data-testid=action-bar]")).toBeVisible();
  });
});
