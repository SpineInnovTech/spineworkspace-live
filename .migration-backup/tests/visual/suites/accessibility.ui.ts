/**
 * Accessibility gate — WCAG 2.1 A/AA scan via @axe-core/playwright.
 *
 * Runs axe on the canonical Account surfaces in the states a user must be
 * able to perceive without color or visual-only cues: the at-risk chain and
 * the verified-outcome chain, plus the shell. A Workbench that only signals
 * state through color fails the six-state lifecycle requirement — axe's
 * color-contrast and non-text-content rules are the enforceable floor.
 */

import { test, expect, type Page } from "@playwright/test";
import { AxeBuilder } from "@axe-core/playwright";
import { getProjectionFixture } from "../fixtures/account-projections";

const ROUTES: Array<{ name: string; route: string; fixture?: string }> = [
  { name: "account-at-risk", route: "/workspace/accounts/acme-corp", fixture: "account-at-risk" },
  {
    name: "account-verified",
    route: "/workspace/accounts/acme-corp",
    fixture: "account-verified-outcome",
  },
  {
    name: "account-360-domain",
    route: "/workspace/work/account-360",
    fixture: "account-at-risk",
  },
];

async function runAxe(page: Page, name: string) {
  // @axe-core/playwright types against playwright-core 1.62 while the repo
  // pins @playwright/test 1.58 (disk-constrained browser cache). The runtime
  // API is identical; the cast resolves the Page-type skew only.
  const results = await new AxeBuilder({ page: page as never })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();

  const violations = results.violations.map((v) => ({
    id: v.id,
    impact: v.impact,
    nodes: v.nodes.length,
    help: v.help,
  }));

  // Surface violations in the failure output — never just a count.
  expect(
    violations,
    `${name}: ${violations.length} axe violations\n${JSON.stringify(violations, null, 2)}`
  ).toEqual([]);
}

test.describe("Accessibility — WCAG A/AA", () => {
  for (const { name, route, fixture } of ROUTES) {
    test(`${name} — no WCAG A/AA violations`, async ({ page }) => {
      if (fixture) {
        const f = getProjectionFixture(fixture)!;
        await page.addInitScript(
          (p) => {
            window.__WORKBENCH_PROJECTION__ = p;
            window.__WORKBENCH_QA_MODE__ = true;
          },
          f.projection as unknown as Record<string, unknown>
        );
      }
      await page.goto(route);
      await page.waitForLoadState("networkidle");
      await runAxe(page, name);
    });
  }
});
