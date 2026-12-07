import { expect, test } from "@playwright/test";
import { DOMAIN_EXPERIENCES, PUBLIC_WORKSPACE_HEROES, PUBLIC_WORKSPACE_PATHS, WORKSPACE_GROUPS } from "../lib/public-workspace-pages";

for (const path of PUBLIC_WORKSPACE_PATHS) {
  test(`${path}: public entry, keyboard anchor and responsive layout`, async ({ page }) => {
    const hero = PUBLIC_WORKSPACE_HEROES[path];
    expect((await page.goto(path))?.status()).toBe(200);
    await expect(page.getByRole("heading", { level: 1, name: hero.heading })).toBeVisible();
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", `https://spineworkspace.com${path}`);
    const cta = page.getByRole("link", { name: hero.primary!.label, exact: true });
    await cta.focus();
    await page.keyboard.press("Enter");
    await expect.poll(() => new URL(page.url()).hash).toBe(hero.primary!.href);
    await expect(page.locator(hero.primary!.href)).toBeVisible();
    for (const width of [390, 768, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1);
    }
  });
}

test("Workspace directory and all thirteen related domain doors", async ({ page }) => {
  await page.goto("/workspace");
  const directory = page.locator("#workspace-capabilities");
  for (const [title] of WORKSPACE_GROUPS) await expect(directory.getByText(title, { exact: true })).toBeVisible();
  await directory.getByRole("link", { name: "Domain Experiences", exact: true }).click();
  const domains = page.locator("#domains");
  await expect(domains.getByRole("link")).toHaveCount(13);
  for (const [name, , href] of DOMAIN_EXPERIENCES) {
    await expect(domains.getByRole("link", { name: `Explore related solution: ${name}`, exact: true })).toHaveAttribute("href", href);
  }
  await domains.getByRole("link", { name: "Explore related solution: Platform & Administration", exact: true }).click();
  await expect(page).toHaveURL(/\/solutions\/ops$/);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
});

test("Proof gallery switches captures, offers enlargement and hands off to Contact", async ({ page }) => {
  await page.goto("/proof");
  await expect(page.getByText("These are application captures from a local sample workspace.", { exact: false })).toBeVisible();
  const initial = page.getByRole("tab", { name: "Account health" });
  await initial.focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("tab", { name: "Workspace setup" })).toBeFocused();
  await expect(page.getByRole("tabpanel").getByRole("img")).toHaveAttribute("src", /workspace-setup\.png$/);
  await expect.poll(() => page.getByRole("tabpanel").getByRole("img").evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);
  const enlarge = page.getByRole("button", { name: "Enlarge Workspace setup" });
  await enlarge.click();
  await expect(page.getByRole("dialog", { name: "Workspace setup full view" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(enlarge).toBeFocused();
  await page.getByRole("link", { name: "Discuss a design partnership" }).click();
  await expect(page.getByLabel("Inquiry topic")).toHaveValue("Design partner");
});

test("a missing capture leaves its provenance and other tabs available", async ({ page }) => {
  await page.route("**/dashboard-current*.png", (route) => route.abort());
  await page.goto("/proof");
  await expect(page.getByText(/capture is unavailable/)).toBeVisible();
  await page.getByRole("tab", { name: "Source review" }).click();
  await expect(page.getByRole("tabpanel").getByRole("img")).toHaveAttribute("src", /source-review\.png$/);
});
