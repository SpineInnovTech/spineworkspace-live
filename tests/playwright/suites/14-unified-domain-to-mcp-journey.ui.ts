import { test, expect } from "@playwright/test";

const BASE_URL = process.env.BASE_URL ?? "http://localhost:3000";

test.use({
  video: "off",
});

import { unlockWorkspaceSession, installFixtureSession, expectAutomaticEntry } from "./helpers/workspace-session";

test.describe("14 - Unified Domain-to-MCP Journey (Cross-App Solution Handoff, Native Views & spinenetworkMCP)", () => {
  test.describe("1. Cross-App ?solution=<slug> Auth & Onboarding Handoff", () => {
    for (const [solution, domain] of [["account-success", "account-success"], ["product-engineering", "productengineering"]]) {
      test(`/onboarding?solution=${solution} preserves the solution through automatic workspace entry`, async ({ page }) => {
        await installFixtureSession(page, "new");
        const response = await page.goto(`${BASE_URL}/onboarding?solution=${solution}`);
        expect(response?.status()).toBeLessThan(400);
        await expectAutomaticEntry(page, domain);
      });
    }

    test("/login?solution=product-engineering loads cleanly (200) and preserves entry_domain or solution on cross-auth sign-up link", async ({
      page,
    }) => {
      const response = await page.goto(
        `${BASE_URL}/login?solution=product-engineering`,
        { waitUntil: "domcontentloaded" },
      );
      expect(response?.status()).toBe(200);

      const signUpLink = page.getByRole("link", { name: /Sign up/i });
      await expect(signUpLink).toBeVisible({ timeout: 15000 });
      const href = (await signUpLink.getAttribute("href")) ?? "";
      expect(
        href.includes("entry_domain=productengineering") ||
          href.includes("solution=product-engineering"),
      ).toBe(true);
    });
  });

  test.describe("2. Representative Domain Workbenches & Native Views (Zero Stubs)", () => {
    const DASHBOARD_ROUTES = [
      {
        department: "account-success",
        path: "/workspace/work/account-success/dashboard",
      },
      {
        department: "product-engineering",
        path: "/workspace/work/productengineering/dashboard",
      },
      {
        department: "sales",
        path: "/workspace/work/sales/dashboard",
      },
      {
        department: "founder-ops",
        path: "/workspace/work/founderops/company-overview",
      },
    ] as const;

    for (const route of DASHBOARD_ROUTES) {
      test(`${route.path} renders single ia-app-shell with zero 404 or fallback banners`, async ({
        page,
      }) => {
        await unlockWorkspaceSession(page);

        const response = await page.goto(`${BASE_URL}${route.path}`, {
          waitUntil: "domcontentloaded",
        });
        expect(response?.status()).toBeLessThan(400);

        await expect(page.getByTestId("ia-app-shell")).toHaveCount(1, {
          timeout: 15000,
        });
        await expect(
          page.getByText(/The selected server Work view was not found/i),
        ).toHaveCount(0);
      });
    }

    test("/workspace/work/account-success/at-risk renders native CSAtRiskView with zero fallback banners", async ({
      page,
    }) => {
      await unlockWorkspaceSession(page);

      const response = await page.goto(
        `${BASE_URL}/workspace/work/account-success/at-risk`,
        { waitUntil: "domcontentloaded" },
      );
      expect(response?.status()).toBeLessThan(400);

      await expect(page.getByTestId("ia-app-shell")).toHaveCount(1, {
        timeout: 15000,
      });
      await expect(
        page.getByRole("heading", { name: /At-Risk Accounts/i }),
      ).toBeVisible({ timeout: 15000 });
      await expect(
        page.getByText(/The selected server Work view was not found/i),
      ).toHaveCount(0);
    });

    test("/workspace/work/productengineering/deployments renders native ProductEngineeringDeploymentsView with zero fallback banners", async ({
      page,
    }) => {
      await unlockWorkspaceSession(page);

      const response = await page.goto(
        `${BASE_URL}/workspace/work/productengineering/deployments`,
        { waitUntil: "domcontentloaded" },
      );
      expect(response?.status()).toBeLessThan(400);

      await expect(page.getByTestId("ia-app-shell")).toHaveCount(1, {
        timeout: 15000,
      });
      await expect(
        page.getByRole("heading", { name: /^Deployments$/i }),
      ).toBeVisible({ timeout: 15000 });
      await expect(
        page.getByText(/The selected server Work view was not found/i),
      ).toHaveCount(0);
    });

    test("/workspace/work/productengineering/code-reviews renders native ProductEngineeringCodeReviewsView with zero fallback banners", async ({
      page,
    }) => {
      await unlockWorkspaceSession(page);

      const response = await page.goto(
        `${BASE_URL}/workspace/work/productengineering/code-reviews`,
        { waitUntil: "domcontentloaded" },
      );
      expect(response?.status()).toBeLessThan(400);

      await expect(page.getByTestId("ia-app-shell")).toHaveCount(1, {
        timeout: 15000,
      });
      await expect(
        page.getByRole("heading", { name: /^Code Reviews$/i }),
      ).toBeVisible({ timeout: 15000 });
      await expect(
        page.getByText(/The selected server Work view was not found/i),
      ).toHaveCount(0);
    });

    test("/workspace/work/productengineering/incident-queue renders native ProductEngineeringIncidentQueueView with zero fallback banners", async ({
      page,
    }) => {
      await unlockWorkspaceSession(page);

      const response = await page.goto(
        `${BASE_URL}/workspace/work/productengineering/incident-queue`,
        { waitUntil: "domcontentloaded" },
      );
      expect(response?.status()).toBeLessThan(400);

      await expect(page.getByTestId("ia-app-shell")).toHaveCount(1, {
        timeout: 15000,
      });
      await expect(
        page.getByRole("heading", { name: /^Incident Queue$/i }),
      ).toBeVisible({ timeout: 15000 });
      await expect(
        page.getByText(/The selected server Work view was not found/i),
      ).toHaveCount(0);
    });
  });

  test.describe("3. Spine Network MCP (/platform/mcp-pool) & ConnectHostDrawer E2E Proof", () => {
    test("/platform/mcp-pool renders spinenetworkMCP bridge, 29 ratified semantic tools across 3 capability planes, Discovery != Eligibility callout, and ConnectHostDrawer", async ({
      page,
    }) => {
      test.setTimeout(60000);
      await unlockWorkspaceSession(page);

      await page.request.get(`${BASE_URL}/api/workbench/mcp-pool`, {
        headers: { "x-workbench-qa": "true" },
      });

      const response = await page.goto(`${BASE_URL}/platform/mcp-pool`, {
        waitUntil: "domcontentloaded",
      });
      expect(response?.status()).toBeLessThan(400);

      await expect(page.getByTestId("ia-app-shell")).toHaveCount(1, {
        timeout: 25000,
      });

      await expect(
        page.getByText("Spine Network MCP Bridge (spinenetworkMCP)"),
      ).toBeVisible({ timeout: 25000 });
      await expect(
        page.getByText("https://mcp.spineworkspace.com").first(),
      ).toBeVisible();
      await expect(
        page.getByText("SPINEWORKSPACE_TENANT_ID").first(),
      ).toBeVisible();
      await expect(
        page.getByText("SPINEWORKSPACE_ORGANIZATION_ID").first(),
      ).toBeVisible();
      await expect(
        page.getByText("SPINEWORKSPACE_CLIENT_ID").first(),
      ).toBeVisible();

      await expect(
        page.getByRole("heading", { name: "29 Ratified Semantic Tools" }),
      ).toBeVisible();
      await expect(page.getByText(/29 ratified tools/i).first()).toBeVisible();

      const continuityTab = page.getByRole("tab", {
        name: /Continuity & Context \(13\)/i,
      });
      await expect(continuityTab).toBeVisible();
      await continuityTab.click();
      await expect(page.getByText("get_my_continuity")).toBeVisible();

      const businessContextTab = page.getByRole("tab", {
        name: /Business Context & Work \(8\)/i,
      });
      await expect(businessContextTab).toBeVisible();
      await businessContextTab.click();
      await expect(page.getByText("get_kpis")).toBeVisible();

      const twinActionsTab = page.getByRole("tab", {
        name: /Twin & Actions \(8\)/i,
      });
      await expect(twinActionsTab).toBeVisible();
      await twinActionsTab.click();
      await expect(page.getByText("ask_twin")).toBeVisible();
      await expect(page.getByText("approve_action")).toBeVisible();

      await expect(page.getByText(/Discovery ≠ Eligibility:/i)).toBeVisible();
      const discovery = await page.request.get("/api/workbench/mcp-pool");
      expect(discovery.status()).toBe(200);
      const discoveryBody = await discovery.json();
      expect(discoveryBody.discoveredEnvironments).toEqual(expect.arrayContaining([
        expect.objectContaining({ provider: "ChatGPT (Host 1)", status: "discovered" }),
        expect.objectContaining({ provider: "Claude Code", status: "discovered" }),
        expect.objectContaining({ provider: "Cursor IDE", status: "discovered" }),
      ]));
      await expect(page.getByText("ChatGPT (Host 1)")).toBeVisible();
      await expect(page.getByText("Claude Code")).toBeVisible();
      await expect(page.getByText("Cursor IDE")).toBeVisible();

      const fullHtml = await page.content();
      expect(fullHtml).not.toContain("mcp-gateway.spineworkspace.com");

      const connectHostBtn = page.getByRole("button", {
        name: /Connect AI Host/i,
      });
      await expect(connectHostBtn).toBeVisible();
      await connectHostBtn.click();

      const drawer = page.getByRole("dialog", { name: "Connect a host", exact: true });
      await expect(drawer).toBeVisible({ timeout: 10000 });
      await expect(drawer.getByRole("button", { name: "ChatGPT", exact: true })).toHaveAttribute("aria-pressed", "true");
      await expect(drawer.getByRole("link", { name: "Open ChatGPT", exact: true })).toHaveAttribute("href", "https://chatgpt.com");
      // The nested local config intentionally supplies no public MCP endpoint.
      // A preview must not silently manufacture a production endpoint or binding.
      await expect(drawer.getByLabel("Server URL", { exact: true })).toHaveValue("");
      await expect(drawer.getByRole("button", { name: "Copy server URL", exact: true })).toBeDisabled();
      await expect(drawer.getByRole("alert")).toHaveText("The connection endpoint is unavailable.");
      await expect(drawer.getByRole("status")).toHaveText("Connection status is unavailable.");
      await expect(drawer).not.toContainText("Binding verified");
      await expect(drawer).not.toContainText("SPINEWORKSPACE_TENANT_ID");
      await expect(drawer).not.toContainText("SPINEWORKSPACE_CLIENT_ID");
      await drawer.getByRole("button", { name: "Done", exact: true }).click();
      await expect(drawer).not.toBeVisible();
    });
  });
});
