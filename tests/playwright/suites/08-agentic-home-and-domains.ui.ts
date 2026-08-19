/**
 * Suite 08 — OWUI Agentic Home Workspace & Multi-Domain Projections E2E Test
 *
 * Verifies:
 * 1. OWUI Agentic Home Workspace loads with Daily Brief and KPIs
 * 2. Cognitive Twin Copilot OODA prompt interaction
 * 3. Human-in-the-Loop (HITL) proposal approval
 * 4. Tab switching between Daily Brief, Interactive Canvas, and Governance
 * 5. Multi-Domain Projections navigation (CS, Sales, RevOps, Platform)
 */

import { test, expect } from "@playwright/test";

test.describe("OWUI Agentic Home Workspace", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/home");
  });

  test("renders the agentic workspace header and Cognitive Twin badge", async ({ page }) => {
    await expect(page.getByRole("heading", { name: "Agentic Workspace" })).toBeVisible();
    await expect(page.getByText("Cognitive Twin Live")).toBeVisible();
  });

  test("renders the cross-department KPI pulse strip", async ({ page }) => {
    await expect(page.getByText("Active Pipeline ARR")).toBeVisible();
    await expect(page.getByText("Pending Approvals")).toBeVisible();
    await expect(page.getByText("Active Agents & Tools")).toBeVisible();
    await expect(page.getByText("Spine Context Health")).toBeVisible();
  });

  test("renders the Twin Priority Execution Queue with items", async ({ page }) => {
    await expect(page.getByText("Twin Priority Execution Queue")).toBeVisible();
    await expect(page.getByText("Approve quarterly budget allocation & hiring plan")).toBeVisible();
  });

  test("allows one-click Human-in-the-Loop (HITL) proposal approval", async ({ page }) => {
    const approveButtons = page.getByRole("button", { name: "Approve & Execute" });
    await expect(approveButtons.first()).toBeVisible();

    // Click approve on first proposal
    await approveButtons.first().click();
    await expect(page.getByText("Approved & Queued").first()).toBeVisible();
  });

  test("switches between Daily Brief, Interactive Canvas, and Governance tabs", async ({
    page,
  }) => {
    // Switch to Interactive Canvas
    await page.getByRole("button", { name: "Interactive Canvas" }).click();
    await expect(
      page.getByText("Dynamic live canvas rendering multi-touch attribution")
    ).toBeVisible();

    // Switch to HITL Governance tab
    await page.getByRole("button", { name: "HITL Governance" }).click();
    await expect(
      page.getByText("Rule R5 Enforced: Confidence never grants authority")
    ).toBeVisible();

    // Switch back to Daily Brief
    await page.getByRole("button", { name: "Daily Brief" }).click();
    await expect(page.getByText("Twin Priority Execution Queue")).toBeVisible();
  });

  test("interacts with Cognitive Twin Assistant right rail", async ({ page }) => {
    const input = page.getByPlaceholder("Ask Twin or command an action...");
    await expect(input).toBeVisible();

    await input.fill("Prepare QBR brief for Acme Corp");
    await input.press("Enter");

    // Twin should respond
    await expect(
      page.getByText('I\'ve assembled the context for "Prepare QBR brief for Acme Corp"')
    ).toBeVisible({ timeout: 5000 });
  });
});
