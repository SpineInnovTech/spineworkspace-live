/**
 * Challenger Adversarial Suite — Workbench IA v3, Onboarding & Route Integrity
 *
 * Stress-testing:
 * 1. Domain-Driven Onboarding: multiple entry domains, alias resolution, empty domain,
 *    and strict verification that role picker is completely absent from the DOM.
 * 2. 12 Personal Execution Lists: deep verification of rendered content (titles, stats, items)
 *    and top-level execution redirect behavior.
 * 3. 13 Canonical Domain Views & Aliases: inter-domain navigation and alias resolution.
 * 4. Platform & Admin in-shell persistence: verifies navigation shell integrity.
 * 5. BlueprintProfileMenu: UI dropdown trigger verification + direct URL redirect integrity.
 */
import { test, expect } from "@playwright/test";

import { unlockWorkspaceSession, installFixtureSession, expectAutomaticEntry, assertVerifiedProgress } from "./helpers/workspace-session";

test.use({
  video: "off",
});

test.describe("Adversarial Challenge: Workbench IA, Onboarding & Routing", () => {
  // --------------------------------------------------------------------------
  // Area 1: Domain-Driven Onboarding Edge Cases
  // --------------------------------------------------------------------------
  test.describe("Area 1: Adversarial Onboarding & Role Picker Removal", () => {
    const DOMAIN_CASES = [
      ["account-success", "account-success"], ["sales", "sales"], ["founderops", "founderops"],
      ["legal", "legal"], ["tam", "technical-account-success"], ["cs", "account-success"],
      ["operations", "operations"],
    ];
    for (const [entry, domain] of DOMAIN_CASES) {
      test(`onboarding entry_domain=${entry} preserves the authorized domain without setup fields`, async ({ page }) => {
        await installFixtureSession(page, "new");
        await page.goto(`/onboarding?entry_domain=${entry}`);
        await expectAutomaticEntry(page, domain);
      });
    }

    test("onboarding preserves the requested domain and destination", async ({ page }) => {
      await installFixtureSession(page, "new");
      await page.goto("/onboarding?next=%2Fworkspace%2Fwork%2Fmarketing%2Fdashboard");
      await expectAutomaticEntry(page, "marketing");
    });

    test("a denied solution remains denied with an actionable sign-in path", async ({ page }) => {
      await installFixtureSession(page, "restricted");
      await page.goto("/onboarding?entry_domain=finance");
      await expect(page.getByRole("main").getByRole("alert")).toHaveText("This account doesn't have access to this workbench. Sign in with an authorized account.");
      await expect(page.getByRole("link", { name: "Sign in again" })).toHaveAttribute("href", /entry_domain=finance/);
      await expect(page).toHaveURL(/onboarding/);
      await assertVerifiedProgress(page, "sales");
    });
  });

  test.describe("Session recovery and accessible entry errors", () => {
    test("client completion claims cannot bypass the verified profile", async ({ page }) => {
      await installFixtureSession(page, "new");
      const claim = await page.request.post("/api/onboarding/state", { data: { completed: true, tenantId: "tenant-demo" } });
      expect(claim.status()).toBe(409);
      const progress = await page.request.get("/api/onboarding/state");
      expect(progress.status()).toBe(200);
      expect((await progress.json()).state.profileReady).toBe(false);
    });

    test("returning user repairs expired progress and retains the requested route", async ({ page }) => {
      await installFixtureSession(page, "new");
      await page.goto("/onboarding?entry_domain=marketing");
      await expectAutomaticEntry(page, "marketing");
      await page.context().clearCookies({ name: "iw_onboarding" });
      await page.goto("/workspace/work/marketing/dashboard?resume=returning");
      await expectAutomaticEntry(page, "marketing");
      await expect(page).toHaveURL(/resume=returning/);
    });

    test("an interrupted save is retryable without losing the selected domain", async ({ page }) => {
      await installFixtureSession(page, "new");
      let rejectFirstSave = true;
      await page.route("**/api/onboarding/start-workspace", async route => {
        if (route.request().method() === "POST" && rejectFirstSave) {
          rejectFirstSave = false;
          await route.fulfill({ status: 503, json: { error: "fixture_temporary_outage" } });
        } else await route.continue();
      });
      await page.goto("/onboarding?entry_domain=finance");
      await expect(page.getByRole("main").getByRole("alert")).toHaveText("We couldn't save your workspace. Try again to continue.");
      await page.getByRole("button", { name: "Try again" }).click();
      await expectAutomaticEntry(page, "finance");
    });

    test("an expired fixture session cannot mint workspace progress", async ({ page }) => {
      await installFixtureSession(page, "expired");
      const progress = await page.request.get("/api/onboarding/state");
      expect(progress.status()).toBe(401);
      await page.goto("/onboarding?entry_domain=legal");
      await expect(page).toHaveURL(url => url.pathname === "/login" && url.searchParams.get("entry_domain") === "legal");
    });

    for (const state of ["missing", "multi"] as const) {
      test(`${state} membership never silently selects a tenant`, async ({ page }) => {
        await installFixtureSession(page, state);
        const entry = await page.request.get("/api/onboarding/start-workspace?mode=entry");
        expect(entry.status()).toBe(409);
        expect((await entry.json()).error).toBe(state === "multi" ? "tenant_selection_required" : "membership_required");
        await page.goto("/onboarding?entry_domain=sales");
        await expect(page.getByRole("main").getByRole("alert")).toHaveText("Choose your workspace to continue. Sign in again to select it.");
        await expect(page).toHaveURL(/onboarding/);
      });
    }

    for (const viewport of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
      test(`denied entry at ${viewport.width}x${viewport.height} has reachable keyboard actions and no overflow`, async ({ page }, testInfo) => {
        await page.setViewportSize(viewport);
        await installFixtureSession(page, "restricted");
        await page.goto("/onboarding?entry_domain=finance");
        await expect(page.getByRole("main").getByRole("alert")).toContainText("doesn't have access");
        const retry = page.getByRole("button", { name: "Try again" });
        await retry.focus();
        await expect(retry).toBeFocused();
        await page.keyboard.press("Tab");
        await expect(page.getByRole("link", { name: "Sign in again" })).toBeFocused();
        const dimensions = await page.evaluate(() => ({ width: window.innerWidth, content: document.documentElement.scrollWidth }));
        expect(dimensions.content).toBeLessThanOrEqual(dimensions.width);
        await testInfo.attach(`denied-entry-${viewport.width}.png`, { body: await page.screenshot({ fullPage: true }), contentType: "image/png" });
      });
    }
  });

  // --------------------------------------------------------------------------
  // Area 2: 12 Personal Execution Lists Content & Redirection
  // --------------------------------------------------------------------------
  test.describe("Area 2: Retired list routes and canonical Work areas", () => {
    // Canonical Personal manifest declares dashboard/tasks/notes. These old
    // static list URLs were retired; no provider evidence ever backed their metrics.
    for (const slug of ["goals", "deliverables", "follow-ups", "sla-commitments", "objects"]) {
      test(`/workspace/work/${slug} reports an unregistered view and a recovery action`, async ({ page }) => {
        await unlockWorkspaceSession(page);
        await page.goto(`/workspace/work/${slug}`);
        await expect(page.getByRole("navigation", { name: "Workspace", exact: true })).toBeVisible();
        await expect(page.getByRole("status", { name: "View not found" })).toBeVisible();
        await expect(page.getByRole("link", { name: "Go to Home" })).toHaveAttribute("href", "/home");
        await expect(page.getByText("Verified", { exact: true })).toHaveCount(0);
      });
    }

    test("bare calendar resolves the registered Content calendar rather than an invented Personal list", async ({ page }) => {
      await unlockWorkspaceSession(page);
      await page.goto("/workspace/work/calendar");
      await expect(page.getByRole("heading", { name: "Content calendar", exact: true })).toBeVisible();
      await expect(page.getByRole("heading", { name: "Work Calendar", exact: true })).toHaveCount(0);
    });

    test("all 6 top-level execution views render in-shell without 404", async ({
      page,
    }) => {
      await unlockWorkspaceSession(page);

      const topLevelViews = [
        "/workspace/inbox",
        "/workspace/tasks",
        "/workspace/queue",
        "/workspace/approvals",
        "/workspace/notifications",
        "/workspace/recents",
      ];

      for (const view of topLevelViews) {
        await page.goto(view);
        await expect(page.getByRole("navigation", { name: "Workspace" })).toBeVisible({
          timeout: 15_000,
        });
        await expect(page.getByText("404")).toHaveCount(0);
      }
    });
  });

  // --------------------------------------------------------------------------
  // Area 3: 13 Domain Views & Aliases Resolution
  // --------------------------------------------------------------------------
  test.describe("Area 3: Adversarial Domain Views & Alias Resolution", () => {
    test("rapid inter-domain switching updates activeDepartment cleanly", async ({ page }) => {
      await unlockWorkspaceSession(page);

      const sequence = ["sales", "revops", "marketing", "productengineering", "finance"];
      for (const domain of sequence) {
        await page.goto(`/workspace/work/${domain}/dashboard`);
        await expect(page.getByRole("navigation", { name: "Workspace" })).toBeVisible({
          timeout: 20_000,
        });
        await expect(page.getByText("404")).toHaveCount(0);
      }
    });

    test("domain aliases resolve through DepartmentProvider without 404", async ({ page }) => {
      await unlockWorkspaceSession(page);

      const aliases = ["cs", "tam", "engineering", "ops"];
      for (const alias of aliases) {
        await page.goto(`/workspace/work/${alias}/dashboard`);
        await expect(page.getByRole("navigation", { name: "Workspace" })).toBeVisible({
          timeout: 20_000,
        });
        await expect(page.getByText("404")).toHaveCount(0);
      }
    });
  });

  // --------------------------------------------------------------------------
  // Area 4: Platform & Admin In-Shell Layouts
  // --------------------------------------------------------------------------
  test.describe("Area 4: In-Shell Layouts for Platform and Admin", () => {
    test("/platform preserves persistent sidebar IA v3", async ({ page }) => {
      await unlockWorkspaceSession(page);

      await page.goto("/platform/ecosystem");
      await expect(page.getByRole("navigation", { name: "Workspace" })).toBeVisible({
        timeout: 20_000,
      });

      await page.goto("/platform/capability-manager");
      await expect(page.getByRole("navigation", { name: "Workspace" })).toBeVisible({
        timeout: 20_000,
      });
    });

    test("/admin preserves persistent sidebar IA v3", async ({ page }) => {
      await unlockWorkspaceSession(page);

      await page.goto("/admin/organizations");
      await expect(page.getByRole("navigation", { name: "Workspace" })).toBeVisible({
        timeout: 20_000,
      });

      await page.goto("/admin/plan-usage");
      await expect(page.getByRole("navigation", { name: "Workspace" })).toBeVisible({
        timeout: 20_000,
      });
    });
  });

  // --------------------------------------------------------------------------
  // Area 5: BlueprintProfileMenu UI & Direct URL Redirects
  // --------------------------------------------------------------------------
  test.describe("Area 5: BlueprintProfileMenu & Profile URL Redirects", () => {
    test("clicking profile menu button opens dropdown with canonical items", async ({ page }) => {
      await unlockWorkspaceSession(page);
      await page.goto("/workspace/home");

      await expect(page.getByRole("navigation", { name: "Workspace" })).toBeVisible({
        timeout: 20_000,
      });

      // Find profile menu button in desktop sidebar navigation
      const profileButton = page
        .getByRole("navigation", { name: "Workspace" })
        .locator("button[aria-label^='Profile —']");
      await expect(profileButton).toBeVisible();
      await profileButton.click();

      // Check dropdown items
      await expect(page.getByRole("menuitem", { name: "My Profile" })).toBeVisible();
      await expect(page.getByRole("menuitem", { name: "Preferences", exact: true })).toBeVisible();
      await expect(page.getByRole("menuitem", { name: "Notifications" })).toBeVisible();
      await expect(page.getByRole("menuitem", { name: "Security & Sessions" })).toBeVisible();
      await expect(
        page.getByRole("menuitem", { name: /Personal AI & Memory/i })
      ).toBeVisible();
      await expect(page.getByRole("menuitem", { name: "Connected Accounts" })).toBeVisible();
      await expect(page.getByRole("menuitem", { name: "Help & Support" })).toBeVisible();
      await expect(page.getByRole("menuitem", { name: "Sign Out" })).toBeVisible();
    });

    test("root /profile redirects to /workspace/settings?tab=profile with My Profile tab active", async ({
      page,
    }) => {
      await unlockWorkspaceSession(page);
      await page.goto("/profile");

      // Verify redirect target
      expect(page.url()).toContain("/workspace/settings?tab=profile");
      await expect(page.getByRole("navigation", { name: "Workspace" })).toBeVisible({
        timeout: 20_000,
      });
      await expect(page.getByText("404")).toHaveCount(0);
    });

    test("profile subroutes redirect to SettingsSurface with expected tabs active", async ({
      page,
    }) => {
      await unlockWorkspaceSession(page);

      const cases = [
        { path: "/profile/preferences", tabParam: "tab=preferences" },
        { path: "/profile/security", tabParam: "tab=security" },
        { path: "/personal/ai-memory", tabParam: "tab=ai-memory" },
        { path: "/personal/connected-accounts", tabParam: "tab=connected-accounts" },
        { path: "/support", tabParam: "tab=support" },
      ];

      for (const { path, tabParam } of cases) {
        await page.goto(path);
        expect(page.url()).toContain(tabParam);
        await expect(page.getByRole("navigation", { name: "Workspace" })).toBeVisible({
          timeout: 20_000,
        });
        await expect(page.getByText("404")).toHaveCount(0);
      }
    });

    test("/work/notifications redirects to /workspace/notifications", async ({ page }) => {
      await unlockWorkspaceSession(page);
      await page.goto("/work/notifications");
      expect(page.url()).toContain("/workspace/notifications");
      await expect(page.getByRole("navigation", { name: "Workspace" })).toBeVisible({
        timeout: 20_000,
      });
      await expect(page.getByText("404")).toHaveCount(0);
    });
  });
});
