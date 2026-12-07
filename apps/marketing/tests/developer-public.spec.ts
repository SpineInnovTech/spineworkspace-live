import { expect, test } from "@playwright/test";

test("public developer overview leads to the API and MCP references", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("navigation", { name: "Primary" }).getByRole("link", { name: "Developers", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Build intelligent applications without rebuilding the foundation." })).toBeVisible();
  await page.getByRole("link", { name: "Explore Developer Documentation" }).click();
  await expect(page).toHaveURL(/\/developers#documentation$/);
  await expect(page.getByRole("link", { name: "API reference", exact: true })).toHaveAttribute("href", /\/resources\/api-reference$/);
  await page.getByRole("link", { name: "Explore Spine Network MCP", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Bring business context to the AI environments you already use." })).toBeVisible();
  await expect(page.getByRole("link", { name: "MCP connectivity reference" })).toHaveAttribute("href", /\/platform\/mcp-connectivity$/);
});
