/**
 * Assert no unexpected redirects on marketing URLs (e.g. no redirect to /app).
 */
import { test, expect } from "@playwright/test";

test.describe("No unwanted redirects on marketing pages", () => {
  test("GET / returns 200 and stays on /", async ({ page }) => {
    const response = await page.goto("/", {
      waitUntil: "domcontentloaded",
      redirect: "follow",
    });
    expect(response?.status()).toBe(200);
    expect(response?.url()).toMatch(/\/$/);
    await expect(page).toHaveURL(/\/$/);
  });

  test("GET /features returns 200 and stays on /features", async ({ page }) => {
    const response = await page.goto("/features", {
      waitUntil: "domcontentloaded",
      redirect: "follow",
    });
    expect(response?.status()).toBe(200);
    expect(response?.url()).toMatch(/\/features/);
    await expect(page).toHaveURL(/\/features/);
  });

  test("GET /signup returns 200 and stays on /signup", async ({ page }) => {
    const response = await page.goto("/signup", {
      waitUntil: "domcontentloaded",
      redirect: "follow",
    });
    expect(response?.status()).toBe(200);
    expect(response?.url()).toMatch(/\/signup/);
    await expect(page).toHaveURL(/\/signup/);
  });

  test("GET /contact returns 200 and stays on /contact", async ({ page }) => {
    const response = await page.goto("/contact", {
      waitUntil: "domcontentloaded",
      redirect: "follow",
    });
    expect(response?.status()).toBe(200);
    expect(response?.url()).toMatch(/\/contact/);
    await expect(page).toHaveURL(/\/contact/);
  });
});
