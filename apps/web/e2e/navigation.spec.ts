/**
 * Navigation: marketing ↔ marketing and marketing → app.
 */
import { test, expect } from "@playwright/test";

test.describe("Navigation between marketing pages", () => {
  test("Landing → Product → Contact (no redirects)", async ({ page }) => {
    await page.goto("/", { waitUntil: "domcontentloaded" });
    await expect(page).toHaveURL(/\/$/);

    await page.click('a[href="/product"]');
    await page.waitForURL(/\/product/);
    await expect(page).toHaveURL(/\/product/);

    await page.click('a[href="/contact"]');
    await page.waitForURL(/\/contact/);
    await expect(page).toHaveURL(/\/contact/);
  });

  test("Product page has link to contact or home", async ({ page }) => {
    await page.goto("/product", { waitUntil: "domcontentloaded" });
    const homeOrContact = page.locator('a[href="/"], a[href="/contact"]').first();
    await expect(homeOrContact).toBeVisible();
  });
});

test.describe("Navigation to app", () => {
  test("Sign in / Get started links go to /app", async ({ page }) => {
    await page.goto("/", { waitUntil: "domcontentloaded" });
    // Nav uses APP_LOGIN_URL (/app) and APP_SIGNUP_URL (/app?signup=1)
    const appLink = page.locator('a[href="/app"], a[href^="/app?"]').first();
    await expect(appLink).toBeVisible();
    await appLink.click();
    await page.waitForURL(/\/app/);
    await expect(page).toHaveURL(/\/app/);
  });
});
