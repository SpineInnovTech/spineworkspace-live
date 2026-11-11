import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);
});

test("hero stays inside its content column and separates the heading from the lead", async ({
  page,
}) => {
  for (const width of [320, 375, 390, 560, 720, 768, 979, 980, 1280, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    const bounds = await page.locator(".ws-page-hero-copy").evaluate((copy) => {
      const title = copy.querySelector("h1");
      const lead = copy.querySelector("p");
      const column = copy.parentElement;
      if (!title || !lead || !column) throw new Error("Hero content is missing");
      const copyRect = copy.getBoundingClientRect();
      const columnRect = column.getBoundingClientRect();
      return {
        left: copyRect.left - columnRect.left,
        right: copyRect.right - columnRect.right,
        gap: lead.getBoundingClientRect().top - title.getBoundingClientRect().bottom,
      };
    });
    expect(bounds.left, `left edge at ${width}px`).toBeGreaterThanOrEqual(-1);
    expect(bounds.right, `right edge at ${width}px`).toBeLessThanOrEqual(1);
    expect(bounds.gap, `heading-to-lead gap at ${width}px`).toBeGreaterThanOrEqual(20);
  }
});

test("phone gallery stays usable with real screenshot imagery", async ({ page }) => {
  for (const width of [320, 390, 560]) {
    await page.setViewportSize({ width, height: 844 });
    await expect(page.getByRole("tablist", { name: "Workbench views" })).toBeVisible();
    const panel = page.getByRole("tabpanel");
    await expect(panel.locator("img")).toHaveAttribute("src", /\/images\/workbench\//);
    expect(
      await panel
        .locator("img")
        .evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0)
    ).toBe(true);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)
    ).toBe(true);
  }
});

test("product gallery supports keyboard tabs and full-size viewing", async ({ page }) => {
  const tabs = page.getByRole("tablist", { name: "Workbench views" }).getByRole("tab");
  await expect(tabs).toHaveText(["Account health", "Workspace setup", "Source review"]);
  await tabs.first().focus();
  await page.keyboard.press("ArrowRight");
  await expect(tabs.nth(1)).toBeFocused();
  await expect(tabs.nth(1)).toHaveAttribute("aria-selected", "true");
  const enlarge = page.getByRole("button", { name: /^Enlarge/ });
  await enlarge.click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toBeHidden();
  await expect(enlarge).toBeFocused();
});

test("platform layer links, workflow CTA, and mobile navigation remain usable", async ({
  page,
}) => {
  for (const path of [
    "/platform/fabric",
    "/platform/workbench",
    "/platform/twin",
    "/platform/runtime",
  ]) {
    await expect(page.locator(`a[href="${path}"]`).first()).toBeVisible();
  }
  const howItWorks = page.getByRole("link", { name: "See how it works", exact: true });
  await expect(howItWorks).toBeVisible();
  await howItWorks.click();
  await expect(page).toHaveURL(/\/how-it-works/);

  await page.setViewportSize({ width: 390, height: 844 });
  const toggle = page
    .getByRole("button", { name: /navigation/i })
    .or(page.locator("[data-testid='mobile-nav-toggle']"));
  await toggle.click();
  const mobileNav = page.getByRole("navigation", { name: "Mobile navigation" });
  await expect(mobileNav).toBeVisible();
  await expect(mobileNav.getByRole("link", { name: "Get started", exact: true })).toHaveAttribute(
    "href",
    "/get-started"
  );
});
