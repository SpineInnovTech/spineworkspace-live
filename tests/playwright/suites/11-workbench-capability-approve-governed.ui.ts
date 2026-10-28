/**
 * Suite 11b — Salesforce Skills propose → approve via mock→governed proxy (8786→8789).
 * Requires PLAYWRIGHT_GOVERNED=1 and scripts/start-governed-playwright-gateway.sh.
 */
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { test, expect } from "@playwright/test";

import { setIwSessionCookie } from "./helpers/session-cookies";
import { assertVerifiedProgress } from "./helpers/workspace-session";

const governed = process.env.PLAYWRIGHT_GOVERNED === "1";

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

test.describe("Workbench Salesforce governed approve (mock→governed proxy)", () => {
  test.skip(!governed, "Set PLAYWRIGHT_GOVERNED=1 to run governed browser path");

  test("fixture Salesforce skill propose → reload → approve → memory displays fixture closure", async ({
    page,
    context,
  }) => {
    const sessionJwt = loadGovernedSessionJwt();
    await setIwSessionCookie(context, sessionJwt);
    await assertVerifiedProgress(page, "account-success", { tenant: "tenant-a", principal: "act_rep" });

    await page.goto("/workspace/work/account-success/cs-accounts-hub");
    await expect(page.getByTestId("work-region-slots")).toBeVisible({ timeout: 25_000 });
    // Initial server hydration may refresh the route and replace native details.
    // Interact after that request sequence settles, just as a ready user surface.
    await page.waitForLoadState("networkidle");
    const contextTools = page.getByRole("group", { name: "Work context tools", exact: true });
    await contextTools.locator("summary").click();
    await expect(contextTools).toHaveAttribute("open", "");
    await expect(page.getByRole("region", { name: "Skills" })).toBeVisible({ timeout: 10_000 });

    await page
      .getByRole("listitem")
      .filter({ hasText: "Update Salesforce account" })
      .getByRole("button", { name: "Propose execution" })
      .click();
    const prepareDialog = page.getByRole("dialog", { name: "Prepare action", exact: true });
    await expect(prepareDialog).toBeVisible();
    await prepareDialog.getByLabel("Industry", { exact: true }).fill("Renewal");
    await prepareDialog.getByRole("button", { name: "Review changes", exact: true }).click();
    const reviewDialog = page.getByRole("dialog", { name: "Review changes", exact: true });
    await expect(reviewDialog.getByLabel("Proposed values")).toContainText("Industry");
    await expect(reviewDialog.getByLabel("Proposed values")).toContainText("Renewal");
    await reviewDialog.getByRole("button", { name: "Propose execution", exact: true }).click();
    await expect(reviewDialog).not.toBeVisible();
    await expect(page.getByText(/proposed — pending approval/i)).toBeVisible({ timeout: 20_000 });

    const approveButton = page.getByRole("button", { name: "Approve" }).first();
    await expect(approveButton).toBeVisible({ timeout: 10_000 });
    const testId = await approveButton.getAttribute("data-testid");
    expect(testId).toMatch(/^approve-plan-wcp_/);

    // A reload must restore this exact signed proposal from the governed D1
    // ledger; neither a fresh proposal nor browser persistence may substitute.
    const pendingRead = page.waitForResponse(response =>
      response.request().method() === "GET" &&
      new URL(response.url()).pathname === "/api/v1/workbench/capability-plans" &&
      new URL(response.url()).searchParams.get("capabilityId") === "salesforce.account.update");
    await page.reload();
    const pendingResponse = await pendingRead;
    expect(pendingResponse.status()).toBe(200);
    expect((await pendingResponse.json()).plans.map((plan: { id: string }) => `approve-plan-${plan.id}`)).toContain(testId);
    await page.waitForLoadState("networkidle");
    const restoredTools = page.getByRole("group", { name: "Work context tools", exact: true });
    await restoredTools.locator("summary").click();
    await expect(page.getByTestId(testId!)).toBeEnabled();

    const [approvalResponse] = await Promise.all([
      page.waitForResponse(response => response.request().method() === "POST" && /\/capability-plans\/[^/]+\/approve$/.test(new URL(response.url()).pathname)),
      page.getByTestId(testId!).click(),
    ]);
    expect(approvalResponse.status()).toBe(200);
    const approval = await approvalResponse.json();
    expect(approval.governed?.complete).toBe(true);
    expect(approval.governed?.reconciliation_state).toBe("reconciled");
    await expect(page.getByText(/executed and reconciled|reconciled at .*refreshing projection/i)).toBeVisible({ timeout: 20_000 });

    // Memory shares the expanded native context-tools panel with Skills.
    await expect(page.getByRole("region", { name: "Memory" })).toBeVisible({ timeout: 10_000 });
    await expect(page.getByText(/Governed capability reconciled:/i).first()).toBeVisible({
      timeout: 25_000,
    });
  });
});
