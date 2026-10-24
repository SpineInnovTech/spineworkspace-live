import { expect, test } from "@playwright/test";

test("logo stays left and the three-item navigation sits beside Get started", async ({ page }) => {
  for (const width of [1024, 1200, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    const nav = page.getByRole("navigation", { name: "Primary", exact: true });
    await expect(nav.getByRole("button")).toHaveCount(2);
    await expect(nav.getByRole("link", { name: "Pricing", exact: true })).toBeVisible();
    const bounds = await nav.boundingBox(), logo = await page.locator(".ws-bar .ws-logo").boundingBox(), cta = await page.locator(".ws-bar-cta").boundingBox();
    expect(bounds!.x).toBeGreaterThan(logo!.x + logo!.width + 40);
    expect(bounds!.x + bounds!.width).toBeLessThanOrEqual(cta!.x);
    for (const trigger of await nav.getByRole("button").all()) {
      await trigger.click();
      const panel = page.locator(".ws-mega-panel"), box = await panel.boundingBox();
      expect(box!.x).toBeGreaterThanOrEqual(0);
      expect(box!.x + box!.width).toBeLessThanOrEqual(width);
      await page.keyboard.press("Escape");
      await expect(trigger).toBeFocused();
    }
  }
});
