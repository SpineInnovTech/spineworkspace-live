import { expect, test } from "@playwright/test";
import { PLATFORM_PAGES, PLATFORM_PAGE_SLUGS } from "../lib/public-platform-pages";

for (const slug of PLATFORM_PAGE_SLUGS) {
  const topic = PLATFORM_PAGES[slug];
  test(`${topic.hero.eyebrow}: responsive public page with canonical navigation`, async ({ page }) => {
    const path = `/platform/${slug}`;
    const response = await page.goto(path);
    expect(response?.status()).toBe(200);
    await expect(page.getByRole("heading", { level: 1, name: topic.hero.heading })).toBeVisible();
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", `https://spineworkspace.com${path}`);
    await expect(page.locator('meta[property="og:url"]')).toHaveAttribute("content", `https://spineworkspace.com${path}`);
    const action = page.getByRole("link", { name: topic.hero.primary!.label, exact: true });
    await action.focus();
    await expect(action).toBeFocused();
    await page.keyboard.press("Enter");
    await expect.poll(() => new URL(page.url()).hash).toBe(`#${topic.section.id}`);
    const section = page.locator(`#${topic.section.id}`);
    for (const { title } of topic.entries) await expect(section.getByText(title, { exact: true })).toBeVisible();
    await expect(page.getByRole("heading", { name: topic.boundary.title })).toBeVisible();
    for (const width of [390, 768, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1);
    }
    await page.getByRole("link", { name: topic.related.label, exact: true }).click();
    await expect.poll(() => new URL(page.url()).pathname).toBe(topic.related.href);
    await expect(page.getByRole("heading", { level: 1 }).first()).toBeVisible();
  });
}

test("Platform overview exposes eight capability groups and a separate Operations entry", async ({ page }) => {
  await page.goto("/platform");
  const directory = page.locator("#platform-components");
  await expect(directory.getByRole("link", { name: "Explore Platform Operations" })).toBeVisible();
  for (const id of ["business-intelligence", "automation"]) await expect(directory.locator(`#${id}`)).toBeVisible();
  for (const name of ["Connectivity", "Spine Fabric", "Business Intelligence", "Memory & Continuity", "AI Intelligence", "Automation & Orchestration", "Governance & Trust", "Developer & Extensibility"]) {
    await expect(directory.getByText(name, { exact: true })).toBeVisible();
  }
  await directory.getByRole("link", { name: "Explore Platform Operations" }).click();
  await expect(page).toHaveURL(/\/platform\/operations$/);
});
