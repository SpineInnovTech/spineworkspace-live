import { expect, test } from "@playwright/test";

const CANONICAL_DOMAINS = [
  { slug: "account-success", label: "Account Success", hostLabel: "account-success" },
  { slug: "technical-account-success", label: "Technical Account Success", hostLabel: "technical-account-success" },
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

    // Explore Solutions primary button
    const exploreBtn = actions.getByRole("link", { name: /Explore Solutions/i });
    await expect(exploreBtn).toBeVisible();
    await expect(exploreBtn).toHaveAttribute("href", "/solutions");
  });

  test("R1: Solutions mega-menu displays all 13 canonical domain subdomains", async ({ page }) => {
    await page.goto("/");
    await page.evaluate(() => document.fonts.ready);

    const solutionsTrigger = page.getByRole("navigation", { name: "Primary" }).getByRole("button", { name: "Solutions", exact: true });
    await solutionsTrigger.click();

    const megaPanel = page.getByRole("region", { name: "Solutions navigation" }).or(page.locator(".ws-mega-panel"));
    await expect(megaPanel).toBeVisible();

    for (const domain of CANONICAL_DOMAINS) {
      const domainLink = megaPanel.getByRole("link", { name: domain.label, exact: true });
      await expect(domainLink).toBeVisible();
    }
  });

  test("R2: All 13 canonical domain solution doors render complete content, preview & pricing", async ({ page }) => {
    test.setTimeout(90_000);
    for (const domain of CANONICAL_DOMAINS) {
      await page.goto(`/solutions/${domain.slug}?preview=1`);
      await page.evaluate(() => document.fonts.ready);

      // 1. Hero section
      const hero = page.locator(".ws-page-hero, [data-testid='page-hero']").first();
      await expect(hero).toBeVisible();
      await expect(page.locator("h1")).toBeVisible();

      // Domain-scoped sign-in and sign-up CTAs
      const ctas = page.locator("a[href*='spineworkspace.com'], a[href*='login'], a[href*='onboarding'], a[href*='signup']");
      const count = await ctas.count();
      expect(count).toBeGreaterThan(0);

      // 2. Why Domain & Advantages
      const whySection = page.locator("#why-domain");
      await expect(whySection).toBeVisible();

      // 3. Features & Governed Workflows
      const featuresSection = page.locator("#features");
      await expect(featuresSection).toBeVisible();

      // 4. Workbench Structure & Preview
      const workbenchSection = page.locator("#workbench");
      await expect(workbenchSection).toBeVisible();

      // 5. Pricing Section & 4 Tiers
      const pricingSection = page.locator("#pricing");
      await expect(pricingSection).toBeVisible();
      await expect(pricingSection.getByText("Free", { exact: false }).first()).toBeVisible();
      await expect(pricingSection.getByText("User Pro", { exact: false }).first()).toBeVisible();
      await expect(pricingSection.getByText("Team", { exact: false }).first()).toBeVisible();
      await expect(pricingSection.getByText("Organization", { exact: false }).first()).toBeVisible();
    }
  });

  test("R2: Interactive Domain Capacity & Tool Estimator functions dynamically", async ({ page }) => {
    await page.goto("/solutions/account-success?preview=1");
    await page.evaluate(() => document.fonts.ready);

    const pricingSection = page.locator("#pricing");
    await expect(pricingSection).toBeVisible();

    // Verify estimator header
    await expect(pricingSection.getByRole("heading", { name: "Interactive Capacity & Tool Estimator" })).toBeVisible();

    // Initial Annual price is $199.20 base in the estimate box
    const estimateBox = pricingSection.getByText("Estimated Monthly Investment").locator("..");
    await expect(estimateBox).toContainText("$199.20");

    // Toggle Monthly billing
    const monthlyRadio = pricingSection.getByRole("radio", { name: /Monthly billing/i });
    await monthlyRadio.click();

    // Monthly base is $249
    await expect(estimateBox).toContainText("$249");


    // Toggle a system chip
    const systemChips = pricingSection.locator("button").filter({ hasText: /Salesforce|HubSpot|Zendesk|Stripe/i });
    const firstChip = systemChips.first();
    await expect(firstChip).toBeVisible();
  });

  test("R3: Clean Marketing UI — Zero double borders and zero horizontal box collisions", async ({ page }) => {
    const testPages = ["/", "/product", "/solutions", "/features", "/pricing"];

    for (const path of testPages) {
      await page.goto(path);
      await page.evaluate(() => document.fonts.ready);

      // Check horizontal overflow (zero box collisions extending past viewport)
      const hasHorizontalScroll = await page.evaluate(() => {
        return document.documentElement.scrollWidth > document.documentElement.clientWidth;
      });
      expect(hasHorizontalScroll, `Page ${path} should not have horizontal overflow`).toBe(false);

      // Check double-border collision: ul.ws-card-grid > li should not have outer border when wrapping magic-card
      const borderCollisions = await page.evaluate(() => {
        const items = Array.from(document.querySelectorAll("ul.ws-card-grid > li, .ws-card-grid > *"));
        let collisions = 0;
        for (const li of items) {
          const innerCard = li.querySelector(".magic-card");
          if (innerCard) {
            const liStyle = window.getComputedStyle(li);
            const cardStyle = window.getComputedStyle(innerCard);
            const liBorderWidth = parseFloat(liStyle.borderWidth) || 0;
            const cardBorderWidth = parseFloat(cardStyle.borderWidth) || 0;
            if (liBorderWidth > 0 && cardBorderWidth > 0 && liStyle.borderStyle !== "none" && cardStyle.borderStyle !== "none") {
              collisions++;
            }
          }
        }
        return collisions;
      });

      expect(borderCollisions, `Page ${path} should have zero double-border collisions on cards`).toBe(0);
    }
  });
});
