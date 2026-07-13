import { test, expect } from '@playwright/test';

// Helper to set session cookie for testing
async function setSessionCookie(page: any) {
  await page.context().addCookies([{
    name: 'iw_session',
    value: '1',
    domain: 'localhost',
    path: '/',
  }]);
}

test.describe('Auth Pages', () => {
  test('login page renders heading', async ({ page }) => {
    await page.goto('/login');
    await expect(page.getByRole('heading', { name: /welcome back/i })).toBeVisible();
  });

  test('login shows sign up link', async ({ page }) => {
    await page.goto('/login');
    const signUpLink = page.getByRole('link', { name: /sign up/i });
    await expect(signUpLink).toBeVisible();
    await expect(signUpLink).toHaveAttribute('href', '/signup');
  });

  test('signup page renders heading', async ({ page }) => {
    await page.goto('/signup');
    await expect(page.getByRole('heading', { name: /create your account/i })).toBeVisible();
  });

  test('signup shows sign in link', async ({ page }) => {
    await page.goto('/signup');
    const signInLink = page.getByRole('link', { name: /sign in/i });
    await expect(signInLink).toBeVisible();
    await expect(signInLink).toHaveAttribute('href', '/login');
  });

  test('landing page renders', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByText(/integratewise/i).first()).toBeVisible();
  });

  test('landing has signup link', async ({ page }) => {
    await page.goto('/');
    const signUpLink = page.getByRole('link', { name: /start free trial/i }).first();
    await expect(signUpLink).toBeVisible();
  });
});

test.describe('Protected Pages (with session)', () => {
  test('workbench renders with session', async ({ page }) => {
    await setSessionCookie(page);
    await page.goto('/workbench');
    await expect(page.getByRole('heading', { name: /user workbench/i })).toBeVisible();
  });

  test('dashboard renders with session', async ({ page }) => {
    await setSessionCookie(page);
    await page.goto('/dashboard');
    await expect(page.getByRole('heading', { name: /dashboard/i })).toBeVisible();
  });

  test('twin renders with session', async ({ page }) => {
    await setSessionCookie(page);
    await page.goto('/twin');
    await expect(page.getByRole('heading', { name: /ai twin workbench/i })).toBeVisible();
  });

  test('governance renders with session', async ({ page }) => {
    await setSessionCookie(page);
    await page.goto('/governance');
    await expect(page.getByRole('heading', { name: /governance/i })).toBeVisible();
  });
});

test.describe('Onboarding Flow', () => {
  test('onboarding redirects to email-verification', async ({ page }) => {
    await page.goto('/onboarding');
    await expect(page).toHaveURL(/\/onboarding\/email-verification/);
  });

  test('email verification step renders', async ({ page }) => {
    await page.goto('/onboarding/email-verification');
    await expect(page.getByRole('heading', { name: /verify your email/i })).toBeVisible();
  });

  test('organization step renders', async ({ page }) => {
    await page.goto('/onboarding/organization');
    await expect(page.getByRole('heading', { name: /create your organization/i })).toBeVisible();
  });

  test('ready step renders', async ({ page }) => {
    await page.goto('/onboarding/ready');
    await expect(page.getByRole('heading', { name: /welcome to your workspace/i })).toBeVisible();
  });
});

test.describe('API Endpoints', () => {
  test('spine entities returns data', async ({ page }) => {
    const response = await page.request.get('http://localhost:3000/api/platform/v1/spine/entities');
    expect(response.ok()).toBeTruthy();
    const data = await response.json();
    expect(data.success).toBeTruthy();
    expect(data.data.length).toBeGreaterThan(0);
  });

  test('governance proposals returns data', async ({ page }) => {
    const response = await page.request.get('http://localhost:3000/api/platform/v1/governance/proposals');
    expect(response.ok()).toBeTruthy();
    const data = await response.json();
    expect(data.success).toBeTruthy();
    expect(data.data.length).toBeGreaterThan(0);
  });

  test('integrations connections returns data', async ({ page }) => {
    const response = await page.request.get('http://localhost:3000/api/platform/v1/integrations/connections');
    expect(response.ok()).toBeTruthy();
    const data = await response.json();
    expect(data.success).toBeTruthy();
    expect(data.data.length).toBeGreaterThan(0);
  });

  test('capabilities registry returns data', async ({ page }) => {
    const response = await page.request.get('http://localhost:3000/api/platform/v1/capabilities/registry');
    expect(response.ok()).toBeTruthy();
    const data = await response.json();
    expect(data.success).toBeTruthy();
    expect(data.data.length).toBeGreaterThan(0);
  });

  test('memory entries returns data', async ({ page }) => {
    const response = await page.request.get('http://localhost:3000/api/platform/v1/memory/entries');
    expect(response.ok()).toBeTruthy();
    const data = await response.json();
    expect(data.success).toBeTruthy();
    expect(data.data.length).toBeGreaterThan(0);
  });

  test('continuity bundle returns data', async ({ page }) => {
    const response = await page.request.get('http://localhost:3000/api/platform/v1/continuity/bundle');
    expect(response.ok()).toBeTruthy();
    const data = await response.json();
    expect(data.success).toBeTruthy();
    expect(data.data.bundle_id).toBeTruthy();
  });

  test('execution plans returns data', async ({ page }) => {
    const response = await page.request.get('http://localhost:3000/api/platform/v1/execution/plans');
    expect(response.ok()).toBeTruthy();
    const data = await response.json();
    expect(data.success).toBeTruthy();
    expect(data.data.length).toBeGreaterThan(0);
  });
});
