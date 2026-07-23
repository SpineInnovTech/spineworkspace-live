import { expect, test } from "@playwright/test";

test.describe("Onboarding entry checkpoints", () => {
  test("direct signup presents the Descope workspace entry", async ({ page }) => {
    const response = await page.goto("/sign-up", { waitUntil: "domcontentloaded" });
    expect(response?.status()).toBe(200);
    await expect(page.getByRole("heading", { name: "Create your workspace" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Continue with Google" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Continue with GitHub" })).toBeVisible();
  });

  test("Marketplace connector signup preserves the chosen connector", async ({ page }) => {
    await page.addInitScript(() => {
      sessionStorage.setItem(
        "iw_onboarding_intent",
        JSON.stringify({
          version: 1,
          source: "marketplace",
          connector: { id: "hubspot", name: "HubSpot", authType: "oauth" },
        })
      );
    });

    const response = await page.goto("/sign-up?connector=hubspot", {
      waitUntil: "domcontentloaded",
    });
    expect(response?.status()).toBe(200);
    await expect(page.getByText("HubSpot", { exact: true })).toBeVisible();
    await expect(
      page.getByText("will be ready to connect when onboarding is complete")
    ).toBeVisible();
  });
});
