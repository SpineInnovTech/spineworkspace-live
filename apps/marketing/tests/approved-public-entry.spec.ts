import { expect, test } from "@playwright/test";

// Served destinations from Make version 29. Marketplace has its own lifecycle-independent suite.
for (const path of ["/", "/platform", "/platform/integration", "/platform/spine-fabric", "/workspace", "/solutions", "/developers", "/developers/mcp", "/security", "/pricing", "/faq", "/contact"]) {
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

test("mobile navigation opens the approved public Workspace, Integration and Fabric URLs", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 900 });
  await page.goto("/");
  for (const [label, path] of [
    ["Workspace overview", "/workspace"],
    ["Integration Manager", "/platform/integration"],
    ["Spine Fabric", "/platform/spine-fabric"],
  ]) {
    await page.getByTestId("mobile-nav-toggle").click();
    const menu = page.getByRole("navigation", { name: "Mobile navigation" });
    await menu.getByRole("link", { name: label, exact: true }).click();
    await expect(page).toHaveURL(new RegExp(`${path}$`));
    await expect(menu).toBeHidden();
  }
});
