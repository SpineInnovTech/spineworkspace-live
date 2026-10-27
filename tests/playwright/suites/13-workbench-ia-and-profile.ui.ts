/**
 * Suite 13 — Workbench IA v3, Domain-Driven Onboarding, 13 Domains & In-Shell Layouts
 *
 * Requirements:
 * 1. Onboarding without role picker: auto-derives domain and renders Selected Solution pill.
 * 2. Canonical Personal renders authorized content; retired routes offer honest recovery.
 * 3. 13 Domain Views: all canonical domains resolve through DepartmentProvider and IAAppShell.
 * 4. Platform & Admin in-shell layouts: persistent Sidebar IA v3 across /platform/* and /admin/*.
 * 5. BlueprintProfileMenu 9 canonical destinations: resolve with zero 404s.
 */
import { test, expect } from "@playwright/test";

import { unlockWorkspaceSession, installFixtureSession, expectAutomaticEntry, assertVerifiedProgress } from "./helpers/workspace-session";

test.use({
  video: "off",
});

test.describe("Workbench IA v3, Onboarding & Domain Routing E2E", () => {
  // --------------------------------------------------------------------------
  // 1. Domain-Driven Onboarding Without Role Selection Picker (R4)
  // --------------------------------------------------------------------------
  test.describe("1. Domain-Driven Onboarding Without Role Picker", () => {
    test("onboarding automatically saves the selected domain without a role or industry form", async ({ page }) => {
      await installFixtureSession(page, "new");
      await page.goto("/onboarding?entry_domain=sales");
      await expectAutomaticEntry(page, "sales");
    });
  });

  // --------------------------------------------------------------------------
  // 2. Canonical Personal and retired list routes in Work (R5.3)
  // --------------------------------------------------------------------------
  test.describe("2. Canonical Personal and retired list routes", () => {
    for (const slug of ["goals", "deliverables", "follow-ups", "sla-commitments", "objects"]) {
      test(`retired bare ${slug} route cannot restore fabricated list content`, async ({ page }) => {
        await unlockWorkspaceSession(page);
        await page.goto(`/workspace/work/${slug}`);
        await expect(page.getByRole("status", { name: "View not found" })).toBeVisible();
        await expect(page.getByRole("link", { name: "Go to Home" })).toBeVisible();
      });
    }

    test("canonical Personal dashboard retains an authorized projection", async ({ page }) => {
      await unlockWorkspaceSession(page);
      await page.goto("/workspace/work/personal/dashboard");
      await expect(page.getByTestId("work-region-slots")).toBeVisible();
      await expect(page.getByRole("navigation", { name: "Workspace", exact: true })).toBeVisible();
      await expect(page.getByRole("heading", { name: "Workbench unavailable", exact: true })).toHaveCount(0);
      await expect(page.getByRole("status", { name: "View not found" })).toHaveCount(0);
    });

    const TOP_LEVEL_SLUGS = [
      { path: "/workspace/inbox", name: "Inbox" },
      { path: "/workspace/tasks", name: "Tasks" },
      { path: "/workspace/queue", name: "Queue" },
      { path: "/workspace/approvals", name: "Approvals" },
      { path: "/workspace/notifications", name: "Notifications" },
      { path: "/workspace/recents", name: "Recents" },
    ];

    for (const item of TOP_LEVEL_SLUGS) {
      test(`${item.path} renders in-shell execution view`, async ({ page }) => {
        await unlockWorkspaceSession(page);
        await page.goto(item.path, { waitUntil: "domcontentloaded" });

        await expect(page.getByRole("navigation", { name: "Workspace" })).toBeVisible({ timeout: 20_000 });
      });
    }
  });

  // --------------------------------------------------------------------------
  // 3. 13 Canonical Domain Views Resolution (R5.1 & R5.2)
  // --------------------------------------------------------------------------
  test.describe("3. 13 Canonical Domain Views Resolution", () => {
    const CANONICAL_DOMAINS = [
      "account-success",
      "technical-account-success",
      "sales",
      "revops",
      "marketing",
      "content",
      "service",
      "support",
      "productengineering",
      "finance",
      "humanresources",
      "legal",
      "founderops",
    ];

    for (const domain of CANONICAL_DOMAINS) {
      test(`/workspace/work/${domain}/dashboard resolves through DepartmentProvider`, async ({ page }) => {
        await installFixtureSession(page, "new");
        await page.goto(`/onboarding?entry_domain=${domain}`, { waitUntil: "domcontentloaded" });
        await expectAutomaticEntry(page, domain);

        // Assert shell stays mounted and active (single IAAppShell instance)
        await expect(page.getByRole("navigation", { name: "Workspace" })).toBeVisible({ timeout: 25_000 });
        await expect(page.locator("[data-testid='ia-app-shell']")).toHaveCount(1);
        // Ensure no fatal 404 or unhandled crash page
        await expect(page.getByText("404")).toHaveCount(0);
      });
    }
  });

  // --------------------------------------------------------------------------
  // 4. Platform & Admin In-Shell Layouts (R5.4)
  // --------------------------------------------------------------------------
  test.describe("4. Platform & Admin In-Shell Layouts", () => {
    test.setTimeout(60_000);
    test("/platform routes preserve Sidebar IA v3 navigation", async ({ page }) => {
      await unlockWorkspaceSession(page);

      await page.goto("/platform/ecosystem", { waitUntil: "domcontentloaded" });
      await expect(page.getByRole("navigation", { name: "Workspace" })).toBeVisible({ timeout: 20_000 });
      await expect(page.locator("[data-testid='ia-app-shell']")).toHaveCount(1);

      await page.goto("/platform/capability-manager", { waitUntil: "domcontentloaded" });
      await expect(page.getByRole("navigation", { name: "Workspace" })).toBeVisible({ timeout: 20_000 });
      await expect(page.locator("[data-testid='ia-app-shell']")).toHaveCount(1);
    });

    test("/admin routes preserve Sidebar IA v3 navigation", async ({ page }) => {
      await unlockWorkspaceSession(page);

      await page.goto("/admin/organizations", { waitUntil: "domcontentloaded" });
      await expect(page.getByRole("navigation", { name: "Workspace" })).toBeVisible({ timeout: 20_000 });
      await expect(page.locator("[data-testid='ia-app-shell']")).toHaveCount(1);

      await page.goto("/admin/plan-usage", { waitUntil: "domcontentloaded" });
      await expect(page.getByRole("navigation", { name: "Workspace" })).toBeVisible({ timeout: 20_000 });
      await expect(page.locator("[data-testid='ia-app-shell']")).toHaveCount(1);
    });
  });

  // --------------------------------------------------------------------------
  // 5. BlueprintProfileMenu 9 Canonical Links (R5.5)
  // --------------------------------------------------------------------------
  test.describe("5. BlueprintProfileMenu 9 Canonical Links", () => {
    const PROFILE_PATHS = [
      { path: "/workspace/profile", expectedTab: "my-profile" },
      { path: "/profile/preferences", expectedTab: "preferences" },
      { path: "/profile/security", expectedTab: "security-sessions" },
      { path: "/personal/notes", expectedSubpage: "notes" },
      { path: "/personal/ai-memory", expectedTab: "ai-memory" },
      { path: "/personal/connected-accounts", expectedTab: "personal-connections" },
      { path: "/work/notifications", expectedSubpage: "notifications" },
      { path: "/support", expectedTab: "help-support" },
    ];

    for (const item of PROFILE_PATHS) {
      test(`${item.path} resolves in-shell without 404`, async ({ page }) => {
        await unlockWorkspaceSession(page);
        await page.goto(item.path, { waitUntil: "domcontentloaded" });

        // Assert shell stays mounted (single IAAppShell instance)
        await expect(page.getByRole("navigation", { name: "Workspace" })).toBeVisible({ timeout: 20_000 });
        await expect(page.locator("[data-testid='ia-app-shell']")).toHaveCount(1);
        // Assert no 404
        await expect(page.getByText("404")).toHaveCount(0);
        await expect(page.getByText("This page could not be found")).toHaveCount(0);
      });
    }

    test("/logout redirects cleanly away from workspace and clears session cookies", async ({ page }) => {
      await unlockWorkspaceSession(page);
      const res = await page.request.get("/logout", { maxRedirects: 0 });
      expect([302, 307, 308]).toContain(res.status());
      const signOutRes = await page.request.get("/api/auth/sign-out", { maxRedirects: 0 });
      expect(signOutRes.status()).toBe(302);
      expect(signOutRes.headers()["location"]).toContain("/login");
      expect(signOutRes.headers()["set-cookie"]).toContain("iw_session=;");
    });
  });
});
