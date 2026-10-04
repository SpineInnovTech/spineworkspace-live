/**
 * Suite 09 — Canonical Business Context reads through mock gateway (:8786).
 * Proves web → /api/spine/business-context → gateway /api/v1/spine/* → UI rows.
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

  test("Tasks rows rehydrate after reload (mock gateway readback)", async ({ page }) => {
    await mintOnboarding(page);
    await page.goto("/workspace/tasks");
    await expect(page.getByText("Confirm renewal owner")).toBeVisible({ timeout: 20_000 });
    await page.reload();
    await expect(page.getByText("Confirm renewal owner")).toBeVisible({ timeout: 20_000 });
  });

  test("Tasks work status persists after PATCH + reload (mock gateway)", async ({ page }) => {
    await mintOnboarding(page);
    await page.goto("/workspace/tasks");
    await expect(page.getByText("Confirm renewal owner")).toBeVisible({ timeout: 20_000 });
    const row = page.getByRole("row", { name: /Confirm renewal owner/i });
    const patchDone = page.waitForResponse(
      (res) =>
        res.request().method() === "PATCH" &&
        res.url().includes("/api/spine/work/") &&
        res.status() === 200
    );
    await row.getByRole("button").first().click();
    await patchDone;
    await expect(row.getByText("Done")).toBeVisible({ timeout: 10_000 });
    await page.reload();
    await expect(page.getByText("Confirm renewal owner")).toBeVisible({ timeout: 20_000 });
    await expect(page.getByRole("row", { name: /Confirm renewal owner/i }).getByText("Done")).toBeVisible({
      timeout: 10_000,
    });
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
    await setIwSessionCookie(context, "denied-token");
    await page.goto("/workspace/tasks");
    await expect(page.getByText("You are not permitted to read these tasks.")).toBeVisible({
      timeout: 20_000,
    });
  });

  test("My Work surfaces spine 403 as denied (tenant/role)", async ({ page, context }) => {
    await mintOnboarding(page);
    await setIwSessionCookie(context, "denied-token");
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

  test("Tasks create persists after POST + reload (mock gateway)", async ({ page }) => {
    await mintOnboarding(page);
    await page.goto("/workspace/tasks");
    await expect(page.getByText("Confirm renewal owner")).toBeVisible({ timeout: 20_000 });
    const title = `Playwright task ${Date.now()}`;
    await page.getByLabel("New task title").fill(title);
    const postDone = page.waitForResponse(
      (res) =>
        res.request().method() === "POST" &&
        res.url().includes("/api/spine/work") &&
        res.status() === 201
    );
    await page.getByRole("button", { name: "New task" }).click();
    await postDone;
    await expect(page.getByText(title)).toBeVisible({ timeout: 20_000 });
    await page.reload();
    await expect(page.getByText(title)).toBeVisible({ timeout: 20_000 });
  });

  test("Queue accept promotes work via PATCH (mock gateway)", async ({ page }) => {
    await mintOnboarding(page);
    await page.setViewportSize({ width: 1400, height: 900 });
    await page.goto("/workspace/queue");
    await expect(page.getByText("Waiting on legal review")).toBeVisible({ timeout: 20_000 });
    await page.getByText("Waiting on legal review").click();
    const patchDone = page.waitForResponse(
      (res) =>
        res.request().method() === "PATCH" &&
        res.url().includes("/api/spine/work/") &&
        res.status() === 200
    );
    await page.getByRole("button", { name: "Accept" }).click();
    await patchDone;
    await page.waitForResponse(
      (res) =>
        res.request().method() === "GET" &&
        res.url().includes("/api/spine/business-context") &&
        res.status() === 200,
      { timeout: 15_000 }
    );
    await expect(page.locator("main").getByText("Waiting on legal review")).toHaveCount(0, {
      timeout: 15_000,
    });
  });

  test("Notifications renders canonical signal rows", async ({ page }) => {
    await mintOnboarding(page);
    await page.goto("/workspace/notifications");
    await expect(page.getByText("Renewal attention needed")).toBeVisible({ timeout: 20_000 });
  });

  test("Notifications acknowledge persists after PATCH + reload (mock gateway)", async ({
    page,
  }) => {
    await mintOnboarding(page);
    await page.goto("/workspace/notifications");
    await expect(page.getByText("Renewal attention needed")).toBeVisible({ timeout: 20_000 });
    await expect(page.getByText("1 unread")).toBeVisible({ timeout: 10_000 });
    const patchDone = page.waitForResponse(
      (res) =>
        res.request().method() === "PATCH" &&
        res.url().includes("/api/spine/signals/") &&
        res.status() === 200
    );
    await page.getByText("Renewal attention needed").click();
    await patchDone;
    await page.reload();
    await expect(page.getByText("Renewal attention needed")).toBeVisible({ timeout: 20_000 });
    await expect(page.getByText("0 unread")).toBeVisible({ timeout: 10_000 });
  });

  test("Queue surfaces spine 403 as denied (tenant/role)", async ({ page, context }) => {
    await mintOnboarding(page);
    await setIwSessionCookie(context, "denied-token");
    await page.goto("/workspace/queue");
    await expect(page.getByText("You are not permitted to read this queue.")).toBeVisible({
      timeout: 20_000,
    });
  });

  test("Notifications surfaces spine 403 as denied (tenant/role)", async ({ page, context }) => {
    await mintOnboarding(page);
    await setIwSessionCookie(context, "denied-token");
    await page.goto("/workspace/notifications");
    await expect(page.getByText("You are not permitted to read these notifications.")).toBeVisible({
      timeout: 20_000,
    });
  });
});
