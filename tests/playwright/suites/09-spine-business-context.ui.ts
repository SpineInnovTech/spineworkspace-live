/**
 * Suite 09 — Canonical Business Context reads through mock gateway (:8786).
 * Proves web → /api/spine/business-context → gateway /api/v1/spine/* → UI rows.
 */
import { test, expect } from "@playwright/test";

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

test.describe("Spine business-context → Tasks workbench", () => {
  test.beforeEach(async ({ page, request }) => {
    await request.post("/api/onboarding/state", { data: ONBOARDING_BODY });
    await page.goto("/workspace/tasks");
  });

  test("renders canonical work row from gateway spine read", async ({ page }) => {
    await expect(page.getByText("Confirm renewal owner")).toBeVisible({ timeout: 20_000 });
  });
});
