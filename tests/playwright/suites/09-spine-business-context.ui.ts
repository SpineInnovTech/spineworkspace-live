/**
 * Suite 09 — Canonical Business Context reads through mock gateway (:8786).
 * Proves web → /api/spine/business-context → gateway /api/v1/spine/* → UI rows.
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

test.describe("Spine business-context → Workbench surfaces", () => {
  test("Tasks renders canonical work row from gateway spine read", async ({ page }) => {
    await mintOnboarding(page);
    await page.goto("/workspace/tasks");
    await expect(page.getByText("Confirm renewal owner")).toBeVisible({ timeout: 20_000 });
  });

  test("My Work renders owner-scoped work from mine=true read", async ({ page }) => {
    await mintOnboarding(page);
    await page.goto("/workspace/my-work");
    await expect(page.getByText("Confirm renewal owner")).toBeVisible({ timeout: 20_000 });
  });

  test("Home shows connected business context and active work", async ({ page }) => {
    await mintOnboarding(page);
    await page.goto("/workspace/home");
    await expect(page.getByText(/active Work item\(s\) reported for this workspace/)).toBeVisible({
      timeout: 20_000,
    });
    await expect(page.getByText("Confirm renewal owner").first()).toBeVisible({ timeout: 20_000 });
  });

  test("Tasks surfaces spine 403 as denied (tenant/role)", async ({ page, context }) => {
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
    await page.goto("/workspace/tasks");
    await expect(page.getByText("You are not permitted to read these tasks.")).toBeVisible({
      timeout: 20_000,
    });
  });

  test("My Work surfaces spine 403 as denied (tenant/role)", async ({ page, context }) => {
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
    await page.goto("/workspace/my-work");
    await expect(page.getByText("You are not permitted to read this work queue.")).toBeVisible({
      timeout: 20_000,
    });
  });

  test("Queue renders blocked/waiting work from canonical spine read", async ({ page }) => {
    await mintOnboarding(page);
    await page.goto("/workspace/queue");
    await expect(page.getByText("Waiting on legal review")).toBeVisible({ timeout: 20_000 });
  });

  test("Notifications renders canonical signal rows", async ({ page }) => {
    await mintOnboarding(page);
    await page.goto("/workspace/notifications");
    await expect(page.getByText("Renewal attention needed")).toBeVisible({ timeout: 20_000 });
  });

  test("Queue surfaces spine 403 as denied (tenant/role)", async ({ page, context }) => {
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
    await page.goto("/workspace/queue");
    await expect(page.getByText("You are not permitted to read this queue.")).toBeVisible({
      timeout: 20_000,
    });
  });

  test("Notifications surfaces spine 403 as denied (tenant/role)", async ({ page, context }) => {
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
    await page.goto("/workspace/notifications");
    await expect(page.getByText("You are not permitted to read these notifications.")).toBeVisible({
      timeout: 20_000,
    });
  });
});
