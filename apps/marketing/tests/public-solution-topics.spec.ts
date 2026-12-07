import { expect, test } from "@playwright/test";
import { SOLUTION_TOPICS, SOLUTION_TOPIC_SLUGS } from "../lib/public-solution-topics";

for (const slug of SOLUTION_TOPIC_SLUGS) {
  const topic = SOLUTION_TOPICS[slug];
  test(`${topic.name}: renders distinct content and working navigation`, async ({ page }) => {
    const path = `/solutions/${slug}`;
    const response = await page.goto(path);
    expect(response?.status()).toBe(200);
    await expect(page.getByRole("heading", { level: 1, name: topic.headline })).toBeVisible();
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", `https://spineworkspace.com${path}`);
    for (const { title } of topic.sections) await expect(page.getByText(title, { exact: true })).toBeVisible();
    for (const width of [390, 768, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1);
    }
    await page.getByRole("link", { name: topic.related.label, exact: true }).click();
    await expect(page).toHaveURL(new RegExp(`${topic.related.href}$`));
    await expect(page.getByRole("heading", { level: 1 }).first()).toBeVisible();
  });
}

test("the directory preserves the domain doors and hands a topic to the existing Contact form", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 900 });
  await page.goto("/solutions");
  const domain = page.getByRole("region", { name: "Domain solutions" });
  await expect(domain.getByRole("link", { name: /^Account Success/ })).toBeVisible();
  await expect(domain.getByRole("link", { name: /^Technical Account Success/ })).toBeVisible();
  await page.locator("#technology").getByRole("link", { name: "Enterprise Integration", exact: true }).click();
  await expect(page).toHaveURL(/\/solutions\/enterprise-integration$/);
  await page.getByRole("link", { name: "Discuss your integration project", exact: true }).first().click();
  await expect(page).toHaveURL(/\/contact\?topic=connections$/);
  await expect(page.getByLabel("Inquiry topic")).toHaveValue("Connections & hosts");
});
