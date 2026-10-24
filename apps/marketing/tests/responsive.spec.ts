import { expect, test } from "@playwright/test";

test("public pages and real captures fit narrow screens", async ({ page }) => {
  for (const route of ["/", "/platform/workbench", "/connections", "/pricing", "/contact"]) {
    await page.goto(route);
    for (const width of [320, 390, 768, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${route} at ${width}`).toBe(true);
      await expect(page.locator("main h1")).toHaveCount(1);
    }
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const image = page.locator(".sw-capture-gallery picture img");
  await image.scrollIntoViewIfNeeded();
  await expect.poll(() => image.evaluate(node => (node as HTMLImageElement).naturalWidth)).toBe(390);
  await expect(image).toHaveAttribute("alt", /fictional/);
});

test("mobile Solutions navigation contains all thirteen direct domain doors", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.locator("summary.ws-menu-button").click();
  const nav = page.getByRole("navigation", { name: "Mobile navigation" });
  const group = nav.locator(".ws-mobile-group").filter({ has: page.locator("summary", { hasText: "Solutions" }) });
  await group.locator("summary").click();
  await expect(group.getByRole("link")).toHaveCount(13);
  await expect(group.getByRole("link", { name: "FounderOps", exact: true })).toHaveAttribute("href", "https://founderops.spineworkspace.com");
  await page.keyboard.press("Escape");
  await expect(nav).not.toBeVisible();
});
