import { test, expect, type Page } from "@playwright/test";

const BASE_URL = process.env.BASE_URL ?? "http://localhost:3000";

test.use({
  video: "off",
});

async function unlockWorkspaceSession(page: Page, department = "account-success") {
  await page.context().addCookies([
    {
      name: "iw_qa",
      value: "true",
      url: BASE_URL,
    },
    {
      name: "iw_session",
      value: "customer-zero-local",
      url: BASE_URL,
    },
  ]);

  await page.addInitScript((dept: string) => {
    try {
      window.localStorage.setItem("iw_onboarding_complete", "true");
    } catch {
      // ignore storage errors on blank origin
    }
    Object.assign(window, {
      __WORKBENCH_QA_MODE__: true,
      __WORKBENCH_PROJECTION__: {
        workspace: {
          department: dept,
          projectionId: dept,
        },
      },
      __WORKBENCH_ENTITIES__: {},
    });
  }, department);
}

test.describe("14 - Unified Domain-to-MCP Journey (Cross-App Solution Handoff, Native Views & spinenetworkMCP)", () => {
  test.describe("1. Cross-App ?solution=<slug> Auth & Onboarding Handoff", () => {
    test("/onboarding?solution=account-success locks Account Success solution pill, hides manual role picker, and routes to /workspace/work/account-success/dashboard", async ({
      page,
    }) => {
      await unlockWorkspaceSession(page, "account-success");

      const response = await page.goto(
        `${BASE_URL}/onboarding?solution=account-success`,
        { waitUntil: "domcontentloaded" },
      );
      expect(response?.status()).toBeLessThan(400);

      await expect(
        page.getByText("Selected Solution Workbench: Account Success"),
      ).toBeVisible({ timeout: 15000 });

      await expect(page.locator('input[name="work-role"]')).toHaveCount(0);

      await page
        .getByLabel("Organization or personal workspace")
        .fill("Acme Cloud");
      await page.getByLabel("Industry").selectOption("saas");

      await page
        .getByRole("button", { name: /Save role and continue/i })
        .click();

      await page.waitForURL(
        /\/workspace\/work\/account-success\/dashboard/,
        { timeout: 15000 },
      );
      await expect(page.getByTestId("ia-app-shell")).toHaveCount(1);
    });

    test("/onboarding?solution=product-engineering locks Product Engineering solution pill, hides manual role picker, and routes to /workspace/work/productengineering/dashboard", async ({
      page,
    }) => {
      await unlockWorkspaceSession(page, "product-engineering");

      const response = await page.goto(
        `${BASE_URL}/onboarding?solution=product-engineering`,
        { waitUntil: "domcontentloaded" },
      );
      expect(response?.status()).toBeLessThan(400);

      await expect(
        page.getByText("Selected Solution Workbench: Product Engineering"),
      ).toBeVisible({ timeout: 15000 });

      await expect(page.locator('input[name="work-role"]')).toHaveCount(0);

      await page
        .getByLabel("Organization or personal workspace")
        .fill("Acme Engineering");
      await page.getByLabel("Industry").selectOption("saas");

      await page
        .getByRole("button", { name: /Save role and continue/i })
        .click();

      await page.waitForURL(
        /\/workspace\/work\/productengineering\/dashboard/,
        { timeout: 15000 },
      );
      await expect(page.getByTestId("ia-app-shell")).toHaveCount(1);
    });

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
        await unlockWorkspaceSession(page, route.department);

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
      await unlockWorkspaceSession(page, "account-success");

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
      await unlockWorkspaceSession(page, "product-engineering");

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
      await unlockWorkspaceSession(page, "product-engineering");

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
      await unlockWorkspaceSession(page, "product-engineering");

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
      await unlockWorkspaceSession(page, "account-success");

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

      const drawer = page.getByRole("dialog", {
        name: /Spine Network Host Activation/i,
      });
      await expect(drawer).toBeVisible({ timeout: 10000 });
      await expect(drawer).toContainText("spinenetworkMCP");
      await expect(drawer).toContainText("SPINEWORKSPACE_MCP_URL");
      await expect(drawer).toContainText("SPINEWORKSPACE_TENANT_ID");
      await expect(drawer).toContainText("SPINEWORKSPACE_ORGANIZATION_ID");
      await expect(drawer).toContainText("SPINEWORKSPACE_CLIENT_ID");
      await expect(drawer).toContainText("https://mcp.spineworkspace.com");
    });
  });
});
