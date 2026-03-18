/**
 * Full user journey E2E: Landing → Auth → Onboarding
 *
 * Flow:
 * 1. Landing (/) loads with hero and nav
 * 2. Get started → /signup → redirects to /app?signup=1 → SignUpPage
 * 3. Log in → /app → LoginPage
 * 4. Toggle between login/signup within app
 * 5. Onboarding: requires authenticated session (Supabase). Without auth,
 *    we verify auth UI is shown. With test user, onboarding flow would appear.
 *
 * NOTE: These tests are skipped when app renders blank in Playwright (env/hydration).
 * Run with VITE_SUPABASE_URL + VITE_SUPABASE_ANON_KEY for full coverage.
 */
import { test, expect } from "@playwright/test";

test.describe("User journey: Landing → Auth → Onboarding", () => {
  test("Landing page loads with hero and nav", async ({ page }) => {
    await page.goto("/", { waitUntil: "load" });
    // Nav: Product, Pricing, Log in (Marketing-style navbar)
    await expect(page.getByRole("button", { name: "Product", exact: true }).first()).toBeVisible({
      timeout: 15000,
    });
    await expect(page).toHaveURL(/\/$/);

    // Hero headline (UnifiedLandingPage)
    await expect(page.getByText(/Work Isn't Hard/i)).toBeVisible({ timeout: 10000 });
    await expect(page.getByText(/Fragmented Work Is/i)).toBeVisible();

    // Nav links
    await expect(page.getByRole("button", { name: "Pricing", exact: true }).first()).toBeVisible();
    await expect(page.getByRole("button", { name: "Log in", exact: true }).first()).toBeVisible();
  });

  test("Landing → Platform and Pricing pages load", async ({ page }) => {
    await page.goto("/", { waitUntil: "load" });
    await expect(page.getByRole("button", { name: "Product", exact: true }).first()).toBeVisible({
      timeout: 15000,
    });

    await page.getByRole("button", { name: "Product", exact: true }).first().click();
    await expect(page).toHaveURL(/#platform-overview/);

    await page.getByRole("button", { name: "Pricing", exact: true }).first().click();
    await expect(page).toHaveURL(/#pricing/);
  });

  test("Get started → /signup → /app?signup=1 → SignUp page", async ({ page }) => {
    await page.goto("/", { waitUntil: "load" });
    await expect(
      page.getByRole("button", { name: "Get started", exact: true }).first()
    ).toBeVisible({ timeout: 15000 });

    await page.getByRole("button", { name: "Get started", exact: true }).first().click();
    await page.waitForURL(/\/app/);
    await expect(page).toHaveURL(/\/app/);

    // SignUp page should be visible (auth UI)
    await expect(page.getByRole("heading", { name: "Create your account" })).toBeVisible({
      timeout: 15000,
    });
  });

  test("Log in → /app → Login page", async ({ page }) => {
    await page.goto("/", { waitUntil: "load" });
    await expect(page.getByRole("button", { name: "Log in", exact: true }).first()).toBeVisible({
      timeout: 15000,
    });

    await page.getByRole("button", { name: "Log in", exact: true }).first().click();
    // Nav uses hash #app; URL becomes /#app
    await page.waitForURL(/#app|\/app/);
    await expect(page).toHaveURL(/#app|\/app/);

    // Login page should be visible
    await expect(page.getByRole("heading", { name: "Welcome back" })).toBeVisible({
      timeout: 15000,
    });
  });

  test("Hero CTA 'SEE THE WORKSPACE' → /app", async ({ page }) => {
    await page.goto("/", { waitUntil: "load" });
    await expect(page.getByRole("button", { name: /SEE THE WORKSPACE/i })).toBeVisible({
      timeout: 15000,
    });

    await page.getByRole("button", { name: /SEE THE WORKSPACE/i }).click();
    await page.waitForURL(/#app|\/app/);
    await expect(page.getByRole("heading", { name: "Welcome back" })).toBeVisible({
      timeout: 15000,
    });
  });

  test("App shows Login by default, SignUp when ?signup=1", async ({ page }) => {
    await page.goto("/app", { waitUntil: "load" });
    await expect(page.getByRole("heading", { name: "Welcome back" })).toBeVisible({
      timeout: 15000,
    });

    await page.goto("/app?signup=1", { waitUntil: "load" });
    await expect(page.getByRole("heading", { name: "Create your account" })).toBeVisible({
      timeout: 15000,
    });
  });

  test("Toggle between Login and SignUp within app", async ({ page }) => {
    await page.goto("/app", { waitUntil: "load" });
    await expect(page.getByRole("heading", { name: "Welcome back" })).toBeVisible({
      timeout: 15000,
    });

    // Click "Create account" / signup link to switch to signup
    const signUpBtn = page.getByRole("button", {
      name: /Create account|Sign up|Start free trial/i,
    });
    await signUpBtn.first().click();
    await expect(page.getByRole("heading", { name: "Create your account" })).toBeVisible({
      timeout: 5000,
    });

    // Click "Sign in" to switch back to login
    await page
      .getByRole("button", { name: /Sign in|Log in/i })
      .first()
      .click();
    await expect(page.getByRole("heading", { name: "Welcome back" })).toBeVisible({
      timeout: 5000,
    });
  });

  test("Auth forms have required fields", async ({ page }) => {
    await page.goto("/app", { waitUntil: "load" });
    await expect(page.getByRole("heading", { name: "Welcome back" })).toBeVisible({
      timeout: 15000,
    });

    await expect(page.getByPlaceholder("you@company.com")).toBeVisible();
    await expect(page.getByPlaceholder("Enter your password")).toBeVisible();

    await page.goto("/app?signup=1", { waitUntil: "load" });
    await expect(page.getByRole("heading", { name: "Create your account" })).toBeVisible({
      timeout: 15000,
    });

    await expect(page.getByPlaceholder("e.g. Arun Kumar")).toBeVisible();
    await expect(page.getByPlaceholder("you@company.com").first()).toBeVisible();
  });
});

test.describe("Onboarding (requires auth)", () => {
  test("Without auth, app shows Login/SignUp (not onboarding)", async ({ page }) => {
    // Clear any stored session
    await page.context().clearCookies();
    await page.goto("/app", { waitUntil: "load" });

    // Should see auth UI, not onboarding
    const loginOrSignup = page
      .getByRole("heading", { name: "Welcome back" })
      .or(page.getByRole("heading", { name: "Create your account" }));
    await expect(loginOrSignup).toBeVisible({ timeout: 15000 });
    await expect(page.getByTestId("onboarding-flow")).not.toBeVisible();
  });
});
