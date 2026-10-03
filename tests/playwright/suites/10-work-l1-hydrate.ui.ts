/**
 * Suite 10 — Work L1 views hydrate from mock gateway compose (Customer Zero local).
 * Proves SSR compose → ProjectionDataProvider → useHydrateProjection on CS Accounts + Cockpit.
 */
import { test, expect, type Page } from "@playwright/test";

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
    role: "sales-lead",
    department: "sales",
    industry: "saas",
  },
};

async function mintOnboarding(page: Page) {
  await page.request.post("/api/onboarding/state", { data: ONBOARDING_BODY });
}

test.describe("Work L1 projection hydrate (mock gateway)", () => {
  test("Support tickets view renders authorized compose shell", async ({ page }) => {
    await mintOnboarding(page);
    await page.goto("/workspace/work/tickets");
    await expect(page.getByTestId("l1-domain-view")).toBeVisible({ timeout: 25_000 });
    await expect(page.getByRole("heading", { name: "Support" })).toBeVisible({ timeout: 25_000 });
    await expect(page.getByText("Renewal API latency regression")).toBeVisible({ timeout: 25_000 });
    await expect(page.getByText("SUP-1042")).toBeVisible({ timeout: 25_000 });
  });

  test("CS Accounts Hub renders authorized account row (no fixture brands)", async ({ page }) => {
    await mintOnboarding(page);
    await page.goto("/workspace/work/account-success/cs-accounts-hub");
    await expect(page.getByTestId("l1-domain-view")).toBeVisible({ timeout: 25_000 });
    await expect(page.getByRole("heading", { name: "Accounts Hub" })).toBeVisible({
      timeout: 25_000,
    });
    await expect(page.getByText("Customer Zero Renewal Co.")).toBeVisible({ timeout: 25_000 });
    await expect(page.getByText("TechCorp")).toHaveCount(0);
    await expect(page.getByText("DataFlow")).toHaveCount(0);
  });

  test("Leads dashboard renders authorized lead row from pipeline entities", async ({ page }) => {
    await mintOnboarding(page);
    await page.goto("/workspace/work/leads/dashboard");
    await expect(page.getByTestId("l1-domain-view")).toBeVisible({ timeout: 25_000 });
    await expect(page.getByRole("heading", { name: "Leads" })).toBeVisible({ timeout: 25_000 });
    await expect(page.getByText("Jordan Kim")).toBeVisible({ timeout: 25_000 });
    await expect(page.getByText("Customer Zero Renewal Co.")).toBeVisible({ timeout: 25_000 });
    await expect(page.getByText("TechCorp")).toHaveCount(0);
  });

  test("Leads dashboard surfaces spine 403 as denied (tenant/role)", async ({ page, context }) => {
    await mintOnboarding(page);
    const base = new URL(process.env.BASE_URL || "http://localhost:3000");
    await context.addCookies([
      {
        name: "iw_session",
        value: "denied-token",
        domain: base.hostname,
        path: "/",
      },
    ]);
    await page.goto("/workspace/work/leads/dashboard");
    await expect(page.getByTestId("l1-domain-view")).toBeVisible({ timeout: 25_000 });
    await expect(page.getByText("You are not permitted to read these leads.")).toBeVisible({
      timeout: 25_000,
    });
  });

  test("Support tickets surfaces spine 403 as denied (tenant/role)", async ({ page, context }) => {
    await mintOnboarding(page);
    const base = new URL(process.env.BASE_URL || "http://localhost:3000");
    await context.addCookies([
      {
        name: "iw_session",
        value: "denied-token",
        domain: base.hostname,
        path: "/",
      },
    ]);
    await page.goto("/workspace/work/tickets");
    await expect(page.getByTestId("l1-domain-view")).toBeVisible({ timeout: 25_000 });
    await expect(page.getByText("You are not permitted to read these tickets.")).toBeVisible({
      timeout: 25_000,
    });
  });

  test("BizOps Cockpit binds projection and renders governed shell", async ({ page }) => {
    await mintOnboarding(page);
    await page.goto("/workspace/work/bizops/cockpit");
    await expect(page.getByTestId("l1-domain-view")).toBeVisible({ timeout: 25_000 });
    await expect(page.getByRole("heading", { name: "Operations Cockpit" })).toBeVisible({
      timeout: 25_000,
    });
    await expect(page.getByText("Projection bound")).toBeVisible({ timeout: 25_000 });
  });
});
