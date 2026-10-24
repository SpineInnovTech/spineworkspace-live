import { expect, test } from "@playwright/test";

test("actual Workbench screenshots have explicit example labels and accessible zoom", async ({ page }) => {
  for (const route of ["/", "/platform/workbench", "/demo"]) {
    await page.goto(route);
    const gallery = page.locator(".sw-capture-gallery");
    await expect(gallery.locator(".sw-capture-toolbar").getByText("Actual product UI · Example data", { exact: true })).toBeVisible();
    const tabs = gallery.getByRole("tab");
    await tabs.first().focus();
    await page.keyboard.press("ArrowRight");
    await expect(tabs.nth(1)).toBeFocused();
    await expect(tabs.nth(1)).toHaveAttribute("aria-selected", "true");
    await expect(gallery.getByRole("tabpanel")).toContainText("Records and values are fictional.");
    const enlarge = gallery.getByRole("button", { name: /Enlarge.*screenshot/ });
    await enlarge.click();
    await expect(gallery.getByRole("dialog")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(gallery.getByRole("dialog")).not.toBeVisible();
    await expect(enlarge).toBeFocused();
    if (route === "/demo") await expect(page.getByText("Illustrative example · Fictional account scenario", { exact: true })).toBeVisible();
  }
});

test("every gallery tab selects a real current-build image", async ({ page }) => {
  await page.goto("/");
  for (const tab of await page.getByRole("tab").all()) {
    await tab.click();
    await expect(tab).toHaveAttribute("aria-selected", "true");
    const image = page.getByRole("tabpanel").locator("img");
    await expect(image).toHaveAttribute("src", /images\/workbench\/current\/.+\.webp$/);
    await expect(image).toHaveJSProperty("complete", true);
    expect(await image.evaluate(node => (node as HTMLImageElement).naturalWidth)).toBe(1600);
  }
});
