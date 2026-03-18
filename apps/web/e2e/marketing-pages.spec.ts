/**
 * Marketing pages: no unwanted redirects, clean URLs, 200 responses.
 */
import { test, expect } from "@playwright/test";

const MARKETING_ROUTES = [
  { path: "/", name: "Landing" },
  { path: "/features", name: "Features" },
  { path: "/contact", name: "Contact" },
  { path: "/signup", name: "Signup" },
  { path: "/about", name: "About" },
  { path: "/resources", name: "Resources" },
  { path: "/security", name: "Security" },
  { path: "/documentation", name: "Documentation" },
  { path: "/privacy", name: "Privacy" },
  { path: "/terms", name: "Terms" },
];

test.describe("Marketing pages (no redirects)", () => {
  for (const { path, name } of MARKETING_ROUTES) {
    test(`${name} (${path}) loads without redirect`, async ({ page }) => {
      const response = await page.goto(path, { waitUntil: "domcontentloaded" });
      expect(response?.status()).toBe(200);
      await expect(page).toHaveURL(new RegExp(`^${escapeRegex(path)}(?:\\?|$|/)`));
    });
  }
});

test.describe("Pricing redirects to /app", () => {
  test("/pricing redirects to /app", async ({ page }) => {
    await page.goto("/pricing", { waitUntil: "domcontentloaded" });
    // Wait for client-side redirect (React Router Navigate)
    await expect(page).toHaveURL(/\/app/, { timeout: 5000 });
  });
});

function escapeRegex(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
