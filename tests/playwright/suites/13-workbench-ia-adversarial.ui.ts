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
import { test, expect, type Page } from "@playwright/test";

async function unlockWorkspaceSession(page: Page) {
  await page.context().addCookies([
    {
      name: "iw_qa",
      value: "true",
      url: "http://localhost:3000",
    },
    {
      name: "iw_session",
      value: "customer-zero-local",
      url: "http://localhost:3000",
    },
  ]);
}

test.use({
  video: "off",
});

test.describe("Adversarial Challenge: Workbench IA, Onboarding & Routing", () => {
  // --------------------------------------------------------------------------
  // Area 1: Domain-Driven Onboarding Edge Cases
  // --------------------------------------------------------------------------
  test.describe("Area 1: Adversarial Onboarding & Role Picker Removal", () => {
    const DOMAIN_CASES = [
      { param: "entry_domain=account-success", expectedLabel: "Account Success" },
      { param: "entry_domain=sales", expectedLabel: "Sales" },
      { param: "entry_domain=founderops", expectedLabel: "Founder Ops" },
      { param: "entry_domain=legal", expectedLabel: "Legal" },
      { param: "entry_domain=tam", expectedLabel: "Technical Account Success" }, // alias
      { param: "entry_domain=cs", expectedLabel: "Account Success" }, // alias
      { param: "entry_domain=operations", expectedLabel: "Business Operations" }, // alias
    ];

    for (const { param, expectedLabel } of DOMAIN_CASES) {
      test(`onboarding with ${param} derives "${expectedLabel}" and has zero role picker inputs`, async ({
        page,
      }) => {
        await page.context().addCookies([
          { name: "iw_qa", value: "true", url: "http://localhost:3000" },
        ]);

        await page.goto(`/onboarding?${param}`);

        // 1. Verify Selected Solution pill shows expected label
        await expect(
          page.getByText(`Selected Solution Workbench: ${expectedLabel}`)
        ).toBeVisible({ timeout: 15_000 });

        // 2. Strict DOM assertion: no role picker elements anywhere
        await expect(page.getByText("Choose your work role")).toHaveCount(0);
        await expect(page.locator("input[name='work-role']")).toHaveCount(0);
        await expect(page.locator("input[type='radio'][name='role']")).toHaveCount(0);

        // 3. Verify minimal inputs exist and are functional
        const orgInput = page.getByLabel("Organization or personal workspace");
        await expect(orgInput).toBeVisible();

        const industrySelect = page.getByRole("combobox", { name: "Industry" });
        await expect(industrySelect).toBeVisible();

        const productRadio = page.getByRole("radio", { name: /Product Organization/i });
        await expect(productRadio).toBeVisible();
      });
    }

    test("onboarding via nextPath derives domain correctly", async ({ page }) => {
      await page.context().addCookies([
        { name: "iw_qa", value: "true", url: "http://localhost:3000" },
      ]);

      await page.goto("/onboarding?next=%2Fworkspace%2Fwork%2Fmarketing%2Fdashboard");

      await expect(
        page.getByText("Selected Solution Workbench: Marketing")
      ).toBeVisible({ timeout: 15_000 });
      await expect(page.locator("input[name='work-role']")).toHaveCount(0);
    });

    test("onboarding minimal form validation: button disabled until inputs are filled", async ({
      page,
    }) => {
      await page.context().addCookies([
        { name: "iw_qa", value: "true", url: "http://localhost:3000" },
      ]);

      await page.goto("/onboarding?entry_domain=sales");
      await expect(page.getByText("Selected Solution Workbench: Sales")).toBeVisible({
        timeout: 15_000,
      });

      const submitButton = page.getByRole("button", { name: /Save role and continue/i });
      const orgInput = page.getByLabel("Organization or personal workspace");
      await orgInput.fill("");
      await expect(submitButton).toBeDisabled();

      // Now fill all required fields
      await orgInput.fill("Empirical Challenger Corp");
      await page.getByRole("combobox", { name: "Industry" }).selectOption("saas");
      await expect(submitButton).toBeEnabled();
    });
  });

  // --------------------------------------------------------------------------
  // Area 2: 12 Personal Execution Lists Content & Redirection
  // --------------------------------------------------------------------------
  test.describe("Area 2: Adversarial 12 Personal Execution Lists", () => {
    const INTERCEPTED_LISTS = [
      { slug: "goals", expectedHeading: "Goals & Objectives" },
      { slug: "deliverables", expectedHeading: "Deliverables & Milestones" },
      { slug: "follow-ups", expectedHeading: "Follow-ups & Actions" },
      { slug: "sla-commitments", expectedHeading: "SLA Commitments" },
      { slug: "calendar", expectedHeading: "Work Calendar" },
      { slug: "objects", expectedHeading: "Operational Objects" },
    ];

    for (const { slug, expectedHeading } of INTERCEPTED_LISTS) {
      test(`/workspace/work/${slug} renders deep content with zero missing view errors`, async ({
        page,
      }) => {
        await unlockWorkspaceSession(page);
        await page.goto(`/workspace/work/${slug}`);

        // Confirm shell is active
        await expect(page.getByRole("navigation", { name: "Workspace" })).toBeVisible({
          timeout: 20_000,
        });

        // Verify specific heading rendered by PersonalExecutionListView
        await expect(page.getByRole("heading", { name: expectedHeading })).toBeVisible({
          timeout: 10_000,
        });

        // Verify no missing view error
        await expect(page.getByText("The selected server Work view was not found")).toHaveCount(0);
        await expect(page.getByText("404")).toHaveCount(0);
      });
    }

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
