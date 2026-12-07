import { expect, test } from "@playwright/test";

// Served destinations from Make version 29. Marketplace has its own lifecycle-independent suite.
for (const path of ["/", "/platform", "/solutions", "/developers", "/developers/mcp", "/security", "/pricing", "/faq", "/contact"]) {
  test(`${path}: public content and navigation fit desktop and phone`, async ({ page }) => {
    const response = await page.goto(path);
    expect(response?.status()).toBe(200);
    await expect(page.getByRole("heading", { level: 1 }).first()).toBeVisible();

    for (const width of [390, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1);
    }
  });
}
