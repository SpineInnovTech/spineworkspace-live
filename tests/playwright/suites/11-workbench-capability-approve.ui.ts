/**
 * Suite 11 — Work Skills propose → approve → compose rehydration (mock gateway).
 */
import { test, expect, type Page } from "@playwright/test";

import { setIwSessionCookie } from "./helpers/session-cookies";

const ONBOARDING_BODY = {
  completed: true,
  tenantId: "tenant-demo",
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
    name: "Demo",
    email: "demo@test.local",
    role: "cs-lead",
    department: "account-success",
    industry: "saas",
  },
};

async function mintOnboarding(page: Page) {
  await page.request.post("/api/onboarding/state", { data: ONBOARDING_BODY });
}

test.describe("Workbench capability approve rehydration (mock gateway)", () => {
  test("Skills propose → approve → memory shows reconciled closure", async ({ page, context }) => {
    await mintOnboarding(page);
    await setIwSessionCookie(context, "customer-zero-local");

    await page.goto("/workspace/work/account-success/cs-accounts-hub");
    await expect(page.getByTestId("work-region-slots").first()).toBeVisible({ timeout: 25_000 });
    await page.getByRole("button", { name: "Skills" }).click();
    await expect(page.getByRole("region", { name: "Skills" })).toBeVisible({ timeout: 10_000 });

    await page.getByRole("button", { name: "Propose execution" }).first().click();
    await expect(page.getByText(/proposed — pending approval/i)).toBeVisible({ timeout: 15_000 });

    const approveButton = page.getByRole("button", { name: "Approve" }).first();
    await expect(approveButton).toBeVisible({ timeout: 10_000 });
    const testId = await approveButton.getAttribute("data-testid");
    expect(testId).toMatch(/^approve-plan-wcp-mock-/);
    const planId = testId?.replace(/^approve-plan-/, "");

    await approveButton.click();
    await expect(page.getByText(/executed and reconciled/i)).toBeVisible({ timeout: 15_000 });

    await page.getByRole("button", { name: "Memory" }).click();
    await expect(page.getByRole("region", { name: "Memory" })).toBeVisible({ timeout: 10_000 });
    await expect(
      page.getByText(new RegExp(`Governed capability reconciled:.*plan ${planId}`, "i"))
    ).toBeVisible({
      timeout: 25_000,
    });
  });

  test("Skills propose denied when session bearer is rejected", async ({ page, context }) => {
    await mintOnboarding(page);
    await setIwSessionCookie(context, "denied-token");

    await page.goto("/workspace/work/account-success/cs-accounts-hub");
    await expect(page.getByTestId("work-region-slots").first()).toBeVisible({ timeout: 25_000 });
    await page.getByRole("button", { name: "Skills" }).click();
    await expect(page.getByRole("region", { name: "Skills" })).toBeVisible({ timeout: 10_000 });

    await page.getByRole("button", { name: "Propose execution" }).first().click();
    await expect(
      page.getByText(/Could not propose|projection_not_authorized|Request failed with status 403/i)
    ).toBeVisible({
      timeout: 15_000,
    });
  });
});
