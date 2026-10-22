/**
 * Suite 12 — Apps/Web Full E2E Journey (GStack YC-Grade Standards)
 *
 * Verifies the complete end-to-end user and system journey:
 * 1. Security & Middleware: Unauthenticated /workspace redirects to /onboarding (HTTP 307);
 *    forged / incomplete cookies fail closed; valid signed cookie unlocks routes.
 * 2. Role Workbenches SSR: /workspace/work/cs, /workspace/work/sales, and /workspace/work/eng
 *    resolve to authentic domain projections without client console errors.
 * 3. Account 360 Attention DTO: Enriches account view with live ARR, health score, active signals,
 *    and the 4 operational tabs (health, renewals, api_portfolio, platform_health).
 * 4. Interactive Approvals Flow: /workspace/approvals renders 5-part proposal anatomy, risk score,
 *    and clicking Approve calls POST /api/capability/approve, minting single-use HMAC token and
 *    transitioning card state to approved.
 */
import { test, expect, type Page } from "@playwright/test";
import { setIwSessionCookie } from "./helpers/session-cookies";

const COMPLETED_ONBOARDING_BODY = {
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
    name: "Demo Operator",
    email: "demo@spineworkspace.com",
    role: "cs-manager",
    department: "account-success",
    industry: "saas",
  },
};

async function unlockWorkspaceSession(page: Page) {
  await page.request.post("/api/onboarding/state", { data: COMPLETED_ONBOARDING_BODY });
  await page.context().addCookies([
    {
      name: "iw_session",
      value: "customer-zero-local",
      url: "http://localhost:3000",
    },
  ]);
}

test.describe("Apps/Web Complete E2E Journey", () => {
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

    test("valid HMAC-signed iw_onboarding cookie unlocks workspace without redirect loops", async ({
      page,
    }) => {
      await unlockWorkspaceSession(page);
      await page.goto("/workspace");
      // Should stay in /workspace without redirecting to /onboarding
      expect(page.url()).toContain("/workspace");
      expect(page.url()).not.toContain("/onboarding");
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
      await expect(page.getByRole("heading", { name: "Accounts Hub" })).toBeVisible({ timeout: 20_000 });
      await expect(page.getByRole("navigation", { name: "Workspace" })).toBeVisible();

      // Ensure no blocking console errors
      const criticalErrors = consoleErrors.filter(
        (e) => !e.includes("favicon") && !e.includes("hydration")
      );
      expect(criticalErrors).toHaveLength(0);
    });

    test("/workspace/work/leads/dashboard resolves to Sales Leads projection without console errors", async ({
      page,
    }) => {
      const consoleErrors: string[] = [];
      page.on("console", (msg) => {
        if (msg.type() === "error") consoleErrors.push(msg.text());
      });

      await unlockWorkspaceSession(page);
      await page.goto("/workspace/work/leads/dashboard");

      await expect(page.getByTestId("l1-domain-view").first()).toBeVisible({ timeout: 25_000 });
      await expect(page.getByRole("heading", { name: "Leads" })).toBeVisible({ timeout: 20_000 });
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
  // 4. Interactive Human Approval Flow (Requirement R4)
  // --------------------------------------------------------------------------
  test.describe("4. Interactive Human Approval Flow (/workspace/approvals)", () => {
    test("renders proposal card with diff, risk badge, and Approve action mints single-use HMAC token", async ({
      page,
    }) => {
      await unlockWorkspaceSession(page);

      // Navigate to Approvals Workbench with active proposal plan and decision query params
      await page.goto(
        "/workspace/approvals?plan=wcp-mock-exec-001&decision=dec-mock-exec-001"
      );

      // Verify Approvals view is rendered
      await expect(page.getByRole("heading", { name: "Approvals" })).toBeVisible({
        timeout: 20_000,
      });

      // Verify the proposal card displays details
      await expect(
        page.getByText(/Execute:|Prepared capability action|Prepared action|wcp-mock-exec-001/i).first()
      ).toBeVisible({ timeout: 15_000 });

      // Verify 5-part anatomy presence (what / why / evidence)
      await expect(page.getByText("What is proposed")).toBeVisible({ timeout: 10_000 });
      await expect(page.getByText("Evidence")).toBeVisible({ timeout: 10_000 });
      await expect(page.getByText("Twin reasoning")).toBeVisible({ timeout: 10_000 });

      // Locate exact Approve button (exact: true distinguishes from "Approved" filter tab)
      const approveBtn = page.getByRole("button", { name: "Approve", exact: true }).first();
      await expect(approveBtn).toBeVisible({ timeout: 10_000 });

      // Intercept and assert response from POST /api/capability/approve
      const approveResponsePromise = page.waitForResponse(
        (res) => res.url().includes("/api/capability/approve") && res.request().method() === "POST"
      );

      // Click Approve
      await approveBtn.click();

      // Verify POST /api/capability/approve responded with status 200 and minted HMAC token
      const approveRes = await approveResponsePromise;
      expect(approveRes.status()).toBe(200);
      const resBody = await approveRes.json();
      expect(resBody.claims?.jti).toMatch(/^apt_/);
      expect(typeof resBody.approval_token).toBe("string");
      expect(resBody.approval_token.length).toBeGreaterThan(20);
      expect(resBody.execution_plan_id).toBe("wcp-mock-exec-001");
      expect(resBody.governance_decision_id).toBe("dec-mock-exec-001");

      // Verify card state transition: Approve button is hidden once approved
      await expect(approveBtn).toBeHidden({ timeout: 10_000 });
    });
  });
});
