import { expect, test } from "@playwright/test";

test("public marketplace searches, compares and preserves discovery-only status", async ({ page }) => {
  await page.goto("/marketplace");
  await expect(page.getByRole("heading", { name: "Discover capabilities. Compose solutions. Extend Spine." })).toBeVisible();
  await expect(page.getByText(/1,082 public listings across 13 domain packs/)).toBeVisible();
  await page.getByRole("link", { name: "Next page" }).click();
  await expect(page.getByRole("status")).toContainText("Page 2");
  await page.getByRole("searchbox", { name: "Search listings" }).fill("HubSpot");
  await page.getByRole("button", { name: "Apply filters" }).click();
  await page.getByRole("link", { name: "Details for HubSpot (CRM)", exact: true }).click();
  const details = page.getByRole("region", { name: "Listing details" });
  await expect(details.getByText("Discovery only · not verified for installation")).toBeVisible();
  await expect(details.getByText("Connection options", { exact: true })).toBeVisible();
  await page.getByRole("link", { name: "Compare HubSpot (CRM)", exact: true }).click();
  await expect(page.getByRole("region", { name: "Compare listings" })).toContainText("Compare listings (1/3)");
  await page.getByRole("link", { name: "Compare HubSpot (mcp-bundle)", exact: true }).click();
  await expect(page.getByRole("region", { name: "Compare listings" })).toContainText("Compare listings (2/3)");
  await page.getByRole("link", { name: "Remove HubSpot (CRM) from comparison" }).click();
  await expect(page.getByRole("region", { name: "Compare listings" })).toContainText("Compare listings (1/3)");
  await page.getByRole("link", { name: "Remove HubSpot (mcp-bundle) from comparison" }).click();
  await expect(page.getByRole("region", { name: "Compare listings" })).toHaveCount(0);
  await page.goto("/marketplace?listing=tenant-mcp-pool");
  await expect(page.getByText("This listing is not in the public catalogue.")).toBeVisible();
});

test("category and domain compose on mobile, including the empty state", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/marketplace?category=CRM&domain=Sales+%26+Pipeline");
  await expect(page.getByRole("link", { name: "Details for HubSpot (CRM)" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Details for HubSpot (mcp-bundle)" })).toHaveCount(0);
  await page.getByRole("searchbox", { name: "Search listings" }).fill("no-such-marketplace-listing");
  await page.getByRole("button", { name: "Apply filters" }).click();
  await expect(page.getByText("No listings match these filters.", { exact: false })).toBeVisible();
  await page.getByRole("link", { name: "Clear filters" }).click();
  await expect(page.getByRole("status")).toContainText("1,082 matching listings");
  await expect(page.getByRole("searchbox", { name: "Search listings" })).toHaveValue("");
  await expect(page.getByRole("combobox", { name: "Category" })).toHaveValue("");
  await expect(page.getByRole("combobox", { name: "Domain" })).toHaveValue("");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});
