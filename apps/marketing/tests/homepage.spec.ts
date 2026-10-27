import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);
});

test("hero stays inside its content column and separates the heading from the lead", async ({ page }) => {
  for (const width of [320, 375, 390, 560, 720, 768, 979, 980, 1280, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    const bounds = await page.locator(".ws-home-hero-copy").evaluate((copy) => {
      const title = copy.querySelector("h1");
      const lead = copy.querySelector(".ws-home-lead");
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

test("phone preview keeps its illustrative qualification visible", async ({ page }) => {
  for (const width of [320, 390, 560]) {
    await page.setViewportSize({ width, height: 844 });
    await expect(page.locator(".ws-illustrative-label").or(page.getByText("Illustrative view"))).toBeVisible();
  }
});

test("hero shows an illustrative decision with evidence and human review", async ({ page }) => {
  const preview = page.locator("[aria-label='Illustrative account review']");
  await expect(preview).toBeVisible();
  await expect(preview.getByText("Illustrative view")).toBeVisible();
  await expect(preview.getByRole("heading", { name: "Prepare the renewal conversation" })).toBeVisible();
  await expect(preview.getByText("Renewal terms", { exact: true })).toBeVisible();
  await expect(preview.getByText("Open support follow-up")).toBeVisible();
  await expect(preview.getByText("Twin suggestion · For your review")).toBeVisible();
  await expect(preview.getByRole("link", { name: "Explore workbench" })).toHaveAttribute("href", "/platform/workbench");
  await expect(preview).not.toContainText("Role-scoped access verified");
});

test("platform layer links, workflow CTA, and mobile navigation remain usable", async ({ page }) => {
  for (const path of ["/platform/fabric", "/platform/workbench", "/platform/twin", "/platform/runtime"]) {
    await expect(page.locator(`a[href="${path}"]`).first()).toBeVisible();
  }
  const howItWorks = page.getByRole("link", { name: "See how it works", exact: true });
  await expect(howItWorks).toBeVisible();
  await howItWorks.click();
  await expect(page).toHaveURL(/\/how-it-works/);

  await page.setViewportSize({ width: 390, height: 844 });
  const toggle = page.getByRole("button", { name: /navigation/i }).or(page.locator("[data-testid='mobile-nav-toggle']"));
  await toggle.click();
  const mobileNav = page.getByRole("navigation", { name: "Mobile navigation" });
  await expect(mobileNav).toBeVisible();
  await expect(mobileNav.getByRole("link", { name: "Explore Solutions", exact: true })).toHaveAttribute(
    "href", "/solutions",
  );
});
