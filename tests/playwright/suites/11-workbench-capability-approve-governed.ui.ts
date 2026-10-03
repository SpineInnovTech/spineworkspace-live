/**
 * Suite 11b — Salesforce Skills propose → approve via mock→governed proxy (8786→8789).
 * Requires PLAYWRIGHT_GOVERNED=1 and scripts/start-governed-playwright-gateway.sh.
 */
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { test, expect, type Page } from "@playwright/test";

const governed = process.env.PLAYWRIGHT_GOVERNED === "1";

const ONBOARDING_BODY = {
  completed: true,
  tenantId: "tenant-a",
  steps: {
    identity: { completed: true, skipped: false },
    organization: { completed: true, skipped: false },
    "work-profile": { completed: true, skipped: false },
    discover: { completed: true, skipped: false },
    connect: { completed: true, skipped: false },
    resolve: { completed: true, skipped: false },
    configure: { completed: true, skipped: false },
    activate: { completed: true, skipped: false },
    hydration: { completed: true, skipped: false },
    "workspace-ready": { completed: true, skipped: false },
  },
  profile: {
    name: "Governed E2E",
    email: "rep@test.local",
    role: "Manager",
    department: "account-success",
    industry: "saas",
  },
};

function loadGovernedSessionJwt(): string {
  const candidates = [
    join(process.cwd(), ".cursor/.governed-e2e-jwt"),
    join(process.cwd(), "../../.cursor/.governed-e2e-jwt"),
  ];
  const path = candidates.find((candidate) => existsSync(candidate));
  if (!path) {
    throw new Error("Missing .cursor/.governed-e2e-jwt — start governed playwright gateway first");
  }
  return readFileSync(path, "utf8").trim();
}

async function mintOnboarding(page: Page) {
  await page.request.post("/api/onboarding/state", { data: ONBOARDING_BODY });
}

test.describe("Workbench Salesforce governed approve (mock→governed proxy)", () => {
  test.skip(!governed, "Set PLAYWRIGHT_GOVERNED=1 to run governed browser path");

  test("Salesforce skill propose → approve → memory shows reconciled closure", async ({
    page,
    context,
  }) => {
    await mintOnboarding(page);
    const base = new URL(process.env.BASE_URL || "http://localhost:3000");
    const sessionJwt = loadGovernedSessionJwt();
    await context.addCookies([
      {
        name: "iw_session",
        value: sessionJwt,
        domain: base.hostname,
        path: "/",
      },
    ]);

    await page.goto("/workspace/work/account-success/cs-accounts-hub");
    await expect(page.getByTestId("work-region-slots")).toBeVisible({ timeout: 25_000 });
    await page.getByRole("button", { name: "Skills" }).click();
    await expect(page.getByRole("region", { name: "Skills" })).toBeVisible({ timeout: 10_000 });

    await page
      .getByRole("listitem")
      .filter({ hasText: "Update Salesforce account" })
      .getByRole("button", { name: "Propose execution" })
      .click();
    await expect(page.getByText(/proposed — pending approval/i)).toBeVisible({ timeout: 20_000 });

    const approveButton = page.getByRole("button", { name: "Approve" }).first();
    await expect(approveButton).toBeVisible({ timeout: 10_000 });
    const testId = await approveButton.getAttribute("data-testid");
    expect(testId).toMatch(/^approve-plan-wcp_/);

    await approveButton.click();
    await expect(page.getByText(/executed and reconciled/i)).toBeVisible({ timeout: 20_000 });

    await page.getByRole("button", { name: "Memory" }).click();
    await expect(page.getByRole("region", { name: "Memory" })).toBeVisible({ timeout: 10_000 });
    await expect(page.getByText(/Governed capability reconciled:/i).first()).toBeVisible({
      timeout: 25_000,
    });
  });
});
