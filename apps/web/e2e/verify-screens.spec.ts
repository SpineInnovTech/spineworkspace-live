import { test, expect } from "@playwright/test";

test.describe("IntegrateWise E2E - Screens and Dummy Auth Verification", () => {
  test("loads onboarding by default and walks through step 1", async ({ page }) => {
    // Navigate to root (which redirects to /app)
    await page.goto("/app");

    // Expect loading state to finish and Welcome screen to appear
    await expect(page.locator("text=Welcome to IntegrateWise")).toBeVisible({ timeout: 15000 });
    
    // Choose "Work" use case
    await page.click("text=Work");
    
    // Check that Continue button becomes active and click it
    const continueBtn = page.locator('button:has-text("Continue")');
    await expect(continueBtn).toBeEnabled();
    await continueBtn.click();
    
    // Check that we moved to Step 2 (Profile screen)
    await expect(page.locator("text=Step 2 of 4")).toBeVisible();
  });

  test("loads workspace dashboard directly with mock completed onboarding state", async ({ page }) => {
    // Inject onboarding completed state to bypass onboarding flow
    await page.addInitScript(() => {
      localStorage.setItem(
        "iw_onboarding_user-mock-123",
        JSON.stringify({
          onboarding_complete: true,
          domain: "CUSTOMER_SUCCESS",
          userName: "Nirmal Prince",
          userRole: "owner",
          connectors: { crm: "hubspot", task: "jira", workspace: "slack" },
        })
      );
    });

    // Go to dashboard directly
    await page.goto("/app/work/dashboard");

    // Wait for the workspace shell header or userName to show up
    await expect(page.locator("text=Nirmal Prince")).toBeVisible({ timeout: 15000 });

    // Expect sidebar navigation list to load
    await expect(page.locator("nav")).toBeVisible();

    // Verify L2 Cognitive Drawer triggers via hotkey (Control+j)
    await page.keyboard.press("Control+j");

    // Verify cognitive drawer opens by asserting header text
    await expect(page.locator("text=Cognitive Workspace")).toBeVisible({ timeout: 5000 });
  });
});
