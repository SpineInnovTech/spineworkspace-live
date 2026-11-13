import { expect, test } from "@playwright/test";

const CANONICAL_DOMAINS = [
  { slug: "account-success", label: "Account Success", hostLabel: "account-success" },
  {
    slug: "technical-account-success",
    label: "Technical Account Success",
    hostLabel: "technical-account-success",
  },
  { slug: "sales", label: "Sales", hostLabel: "sales" },
  { slug: "revops", label: "RevOps", hostLabel: "revops" },
  { slug: "marketing", label: "Marketing", hostLabel: "marketing" },
  { slug: "content", label: "Content", hostLabel: "content" },
  { slug: "service", label: "Services", hostLabel: "service" },
  { slug: "support", label: "Support", hostLabel: "support" },
  { slug: "productengineering", label: "Product & Engineering", hostLabel: "productengineering" },
  { slug: "finance", label: "Finance", hostLabel: "finance" },
  { slug: "humanresources", label: "Human Resources", hostLabel: "humanresources" },
  { slug: "legal", label: "Legal", hostLabel: "legal" },
  { slug: "founderops", label: "Founder & Operations", hostLabel: "founderops" },
];

test.describe("Marketing Solutions & Domain Doors E2E", () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
  });

  test("R1: Apex Header IA, Navigation Links & Right Actions", async ({ page }) => {
    await page.goto("/");
    await page.evaluate(() => document.fonts.ready);

    const nav = page.getByRole("navigation", { name: "Primary" });
    await expect(nav).toBeVisible();

    // Verify top-level navigation items
    await expect(nav.getByRole("link", { name: "Home", exact: true })).toBeVisible();
    await expect(nav.getByRole("button", { name: "Platform", exact: true })).toBeVisible();
    await expect(nav.getByRole("button", { name: "Product", exact: true })).toBeVisible();
    await expect(nav.getByRole("button", { name: "Solutions", exact: true })).toBeVisible();
    await expect(nav.getByRole("link", { name: "Features", exact: true })).toBeVisible();

    // Verify top-level Pricing is NOT in apex nav
    await expect(nav.getByRole("link", { name: "Pricing", exact: true })).toHaveCount(0);

    // Verify header right-side actions
    const actions = page.getByTestId("header-actions").or(page.locator(".ws-bar-actions"));
    await expect(actions).toBeVisible();

    // Assert generic Sign in and Sign up links are NOT present in apex header
    await expect(actions.locator(".ws-bar-signin")).toHaveCount(0);
    await expect(actions.getByRole("link", { name: /^Sign in$/i })).toHaveCount(0);
    await expect(actions.getByRole("link", { name: /^Sign up$/i })).toHaveCount(0);

    await expect(actions.getByRole("link", { name: "Get started", exact: true })).toHaveAttribute(
      "href",
      "/get-started"
    );
    await expect(actions.getByRole("link", { name: "Log in", exact: true })).toHaveAttribute(
      "href",
      /\/login$/
    );
  });

  test("R1: Solutions mega-menu displays all 13 canonical domain subdomains", async ({ page }) => {
    await page.goto("/");
    await page.evaluate(() => document.fonts.ready);

    const solutionsTrigger = page
      .getByRole("navigation", { name: "Primary" })
      .getByRole("button", { name: "Solutions", exact: true });
    await solutionsTrigger.click();

    const megaPanel = page
      .getByRole("region", { name: "Solutions navigation" })
      .or(page.locator(".ws-mega-panel"));
    await expect(megaPanel).toBeVisible();

    for (const domain of CANONICAL_DOMAINS) {
      const domainLink = megaPanel.getByRole("link", { name: domain.label, exact: true });
      await expect(domainLink).toBeVisible();
    }
  });

  test("Account Success has a real, labeled dashboard capture and design-partner form", async ({
    page,
  }) => {
    await page.goto("/solutions/account-success?preview=1");
    await expect(page.locator("#features")).toContainText("From context to next step");
    await expect(page.locator("#features h3")).not.toHaveCount(0);
    await expect(
      page.getByRole("form", { name: "Account Success design partner application" })
    ).toBeVisible();
    await expect(page.locator("#pricing")).toHaveCount(0);
    const image = page.getByRole("tabpanel").getByRole("img");
    await expect(image).toBeVisible();
    await expect(
      page
        .locator('[aria-live="polite"]')
        .getByText("Actual dashboard · Illustrative data", { exact: true })
    ).toBeVisible();
    for (const width of [1440, 390]) {
      await page.setViewportSize({ width, height: 900 });
      await expect
        .poll(() => image.evaluate((e: HTMLImageElement) => e.complete && e.naturalWidth > 0))
        .toBe(true);
      expect(await image.evaluate((e: HTMLImageElement) => e.currentSrc)).toContain(
        width === 390 ? "dashboard-current-mobile.png" : "dashboard-current.png"
      );
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
        true
      );
    }
    await page.getByRole("button", { name: "Enlarge Account health", exact: true }).click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toBeHidden();
  });

  for (const path of ["/", "/product", "/solutions", "/features", "/pricing"]) {
    test(`R3: ${path} has no horizontal page overflow`, async ({ page }) => {
      await page.goto(path);
      await page.evaluate(() => document.fonts.ready);

      // Check horizontal overflow (zero box collisions extending past viewport)
      const hasHorizontalScroll = await page.evaluate(() => {
        return document.documentElement.scrollWidth > document.documentElement.clientWidth;
      });
      expect(hasHorizontalScroll, `Page ${path} should not have horizontal overflow`).toBe(false);
    });
  }
});
