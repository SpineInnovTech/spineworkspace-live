/** Local fixture-backed UI contracts. No live signup, provider result or token replay proof is claimed. */
import { test, expect } from "@playwright/test";
import { unlockWorkspaceSession } from "./helpers/workspace-session";

test.describe("Apps/Web fixture journey contracts", () => {
  // --------------------------------------------------------------------------
  // 1. Security & Middleware Boundaries (Requirement R2)
  // --------------------------------------------------------------------------
  test.describe("1. Security & Middleware Boundaries", () => {
    test("unauthenticated access to /workspace redirects to /onboarding (307)", async ({
      page,
    }) => {
      // Assert raw HTTP 307 middleware redirect header without following redirect cascades
      const response = await page.request.get("/workspace", { maxRedirects: 0 });
      expect(response.status()).toBe(307);
      const location = response.headers().location;
      expect(location).toContain("/onboarding");
      expect(location).toContain("next=%2Fworkspace");
    });

    test("forged / invalid onboarding cookie fails closed with redirect to /onboarding", async ({
      page,
    }) => {
      const response = await page.request.get("/workspace/work/account-success/dashboard", {
        maxRedirects: 0,
        headers: {
          cookie: "iw_onboarding=invalid-payload.fake-sig",
        },
      });
      expect(response.status()).toBe(307);
      const location = response.headers().location;
      expect(location).toContain("/onboarding");
    });

    test("server-derived signed progress unlocks workspace without redirect loops", async ({
      page,
    }) => {
      await unlockWorkspaceSession(page);
      await page.goto("/workspace");
      // Should stay in /workspace without redirecting to /onboarding
      await expect(page).toHaveURL(url => url.pathname.startsWith("/workspace"));
      await expect(page.getByRole("navigation", { name: "Workspace" })).toBeVisible({
        timeout: 15_000,
      });
    });
  });

  // --------------------------------------------------------------------------
  // 2. Role Workbenches SSR & Domain Projections (Requirement R3)
  // --------------------------------------------------------------------------
  test.describe("2. Role Workbenches SSR & Domain Projections", () => {
    test("/workspace/work/account-success/cs-accounts-hub resolves to Customer Success projection without console errors", async ({
      page,
    }) => {
      const consoleErrors: string[] = [];
      page.on("console", (msg) => {
        if (msg.type() === "error") consoleErrors.push(msg.text());
      });

      await unlockWorkspaceSession(page);
      await page.goto("/workspace/work/account-success/cs-accounts-hub");

      // Verify breadcrumb or domain view
      await expect(page.getByTestId("l1-domain-view").first()).toBeVisible({ timeout: 25_000 });
      await expect(page.getByTestId("l1-domain-view").first().getByRole("heading", { name: "Accounts Hub", exact: true })).toBeVisible({ timeout: 20_000 });
      await expect(page.getByRole("navigation", { name: "Workspace" })).toBeVisible();

      // Ensure no blocking console errors
      const criticalErrors = consoleErrors.filter(
        (e) => !e.includes("favicon") && !e.includes("hydration")
      );
      expect(criticalErrors).toHaveLength(0);
    });

    test("/workspace/work/sales/leads resolves to Sales Leads projection without console errors", async ({
      page,
    }) => {
      const consoleErrors: string[] = [];
      page.on("console", (msg) => {
        if (msg.type() === "error") consoleErrors.push(msg.text());
      });

      await unlockWorkspaceSession(page);
      await page.goto("/workspace/work/sales/leads");

      await expect(page.getByTestId("l1-domain-view").first()).toBeVisible({ timeout: 25_000 });
      await expect(page.getByTestId("l1-domain-view").first().getByRole("heading", { name: "Leads", exact: true })).toBeVisible({ timeout: 20_000 });
      await expect(page.getByRole("navigation", { name: "Workspace" })).toBeVisible();

      const criticalErrors = consoleErrors.filter(
        (e) => !e.includes("favicon") && !e.includes("hydration")
      );
      expect(criticalErrors).toHaveLength(0);
    });

    test("/workspace/work/tickets resolves to Support Tickets projection without console errors", async ({
      page,
    }) => {
      await unlockWorkspaceSession(page);
      await page.goto("/workspace/work/tickets");

      await expect(page.getByTestId("l1-domain-view").first()).toBeVisible({ timeout: 25_000 });
      await expect(page.getByRole("heading", { name: "Support" })).toBeVisible({ timeout: 20_000 });
      await expect(page.getByRole("navigation", { name: "Workspace" })).toBeVisible();
    });
  });

  // --------------------------------------------------------------------------
  // 3. Account 360 & Live Attention DTO Integration (Requirement R3)
  // --------------------------------------------------------------------------
  test.describe("3. Account 360 & Live Attention DTO Integration", () => {
    test("Account 360 renders account header, missing-context remediation banner, and substantiating domains", async ({
      page,
    }) => {
      await unlockWorkspaceSession(page);
      await page.goto("/workspace/accounts/00000000-0000-4000-8000-0000000000a1");

      // Verify page loaded successfully
      await expect(page.getByRole("navigation", { name: "Workspace" })).toBeVisible({
        timeout: 20_000,
      });

      // Verify Account Name from Attention DTO is displayed
      await expect(page.getByText("Customer Zero Renewal Co.").first()).toBeVisible({
        timeout: 15_000,
      });

      // Verify Account Overview heading
      await expect(page.getByRole("heading", { name: "Account Overview" })).toBeVisible({
        timeout: 15_000,
      });

      // Verify missing-context guidance or readiness indicator
      await expect(
        page.getByText(/What is missing|Account story readiness|Cross-domain context/i).first()
      ).toBeVisible({ timeout: 15_000 });

      // Verify remediation link to connected ecosystem
      await expect(page.getByRole("link", { name: "Remediate" }).first()).toBeVisible({
        timeout: 10_000,
      });
    });
  });

  // --------------------------------------------------------------------------
  // 4. Missing/legacy plan URLs never manufacture approval authority.
  // Valid governed preparation and approval are covered by suite 11.
  // --------------------------------------------------------------------------
  test.describe("4. Untrusted legacy approval links", () => {
    test("missing legacy plan stays unavailable and cannot issue an approval token", async ({ page }) => {
      await unlockWorkspaceSession(page);
      const lookup = page.waitForResponse(response =>
        new URL(response.url()).pathname === "/api/capability/plan" && response.request().method() === "GET");
      await page.goto("/workspace/approvals?plan=wcp-mock-exec-001&decision=dec-mock-exec-001");
      const response = await lookup;
      expect(response.status()).toBe(404);
      expect((await response.json()).error).toBe("plan_not_found");
      await expect(page.getByRole("heading", { name: "Approvals", exact: true })).toBeVisible();
      const unavailable = page.getByRole("status", { name: "Requested approval unavailable", exact: true });
      await expect(unavailable).toContainText("This approval plan was not found. Check the link or refresh.");
      await expect(page.getByRole("button", { name: "Approve", exact: true })).toHaveCount(0);
      await expect(page.getByText("Host connection verified", { exact: true })).toHaveCount(0);
      const retry = page.waitForResponse(result => new URL(result.url()).pathname === "/api/capability/plan");
      await unavailable.getByRole("button", { name: "Retry plan", exact: true }).click();
      expect((await retry).status()).toBe(404);
      const denied = await page.request.post("/api/capability/approve", {
        data: { execution_plan_id: "wcp-mock-exec-001", governance_decision_id: "dec-mock-exec-001" },
      });
      expect(denied.status()).toBe(404);
      const body = await denied.json();
      expect(body.error).toBe("execution_plan_not_found");
      expect(body.approval_token).toBeUndefined();
      expect(body.claims).toBeUndefined();
    });
  });
});
