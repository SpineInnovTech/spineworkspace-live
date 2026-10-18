import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);
});

test("hero stays inside its content column and separates the heading from the lead", async ({ page }) => {
  for (const width of [320, 375, 390, 560, 720, 768, 979, 980, 1280, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    const bounds = await page.locator(".ws-home-hero-copy").evaluate((copy) => {
      const title = copy.querySelector("h1");
      const lead = copy.querySelector(".ws-home-lead");
      const column = copy.parentElement;
      if (!title || !lead || !column) throw new Error("Hero content is missing");
      const copyRect = copy.getBoundingClientRect();
      const columnRect = column.getBoundingClientRect();
      return {
        left: copyRect.left - columnRect.left,
        right: copyRect.right - columnRect.right,
        gap: lead.getBoundingClientRect().top - title.getBoundingClientRect().bottom,
      };
    });
    expect(bounds.left, `left edge at ${width}px`).toBeGreaterThanOrEqual(-1);
    expect(bounds.right, `right edge at ${width}px`).toBeLessThanOrEqual(1);
    expect(bounds.gap, `heading-to-lead gap at ${width}px`).toBeGreaterThanOrEqual(20);
  }
});

test("phone preview keeps its illustrative qualification visible", async ({ page }) => {
  for (const width of [320, 390, 560]) {
    await page.setViewportSize({ width, height: 844 });
    await expect(page.getByText("Illustrative interface · no live data", { exact: true })).toBeVisible();
  }
});

test("preview tabs support keyboard selection, wrapping, and panel associations", async ({ page }) => {
  const tabs = page.getByRole("tablist", { name: "Workbench views" });
  const workbench = tabs.getByRole("tab", { name: "Workbench", exact: true });
  await workbench.focus();
  await page.keyboard.press("ArrowRight");
  const table = tabs.getByRole("tab", { name: "Table", exact: true });
  await expect(table).toBeFocused();
  await expect(table).toHaveAttribute("aria-selected", "true");
  await expect(workbench).toHaveAttribute("tabindex", "-1");
  await expect(page.getByRole("tabpanel")).toContainText("Source 1");

  await page.keyboard.press("End");
  const twin = tabs.getByRole("tab", { name: "Twin", exact: true });
  await expect(twin).toBeFocused();
  await expect(page.getByRole("tabpanel")).toContainText("A proposed next step still needs review");
  await expect(twin).toHaveAttribute("aria-controls", await page.getByRole("tabpanel").getAttribute("id") ?? "");
  await expect(page.getByRole("tabpanel")).toHaveAttribute("aria-labelledby", await twin.getAttribute("id") ?? "");

  await page.keyboard.press("ArrowRight");
  await expect(workbench).toBeFocused();
  await page.keyboard.press("ArrowLeft");
  await expect(twin).toBeFocused();
  await page.keyboard.press("Home");
  await expect(workbench).toBeFocused();
  await expect(tabs.locator('[tabindex="0"]')).toHaveCount(1);
});

test("all eight preview views still render their distinct content", async ({ page }) => {
  const modes = [
    ["Workbench", ".ws-preview-work"],
    ["Table", ".ws-preview-table"],
    ["Canvas", ".ws-preview-canvas"],
    ["Documents", ".ws-preview-documents"],
    ["Graph", ".ws-preview-graph"],
    ["Analytics", ".ws-preview-analytics"],
    ["Automations", ".ws-preview-automation"],
    ["Twin", ".ws-preview-twin-mode"],
  ] as const;
  for (const [name, content] of modes) {
    const tab = page.getByRole("tab", { name, exact: true });
    await tab.click();
    await expect(tab).toHaveAttribute("aria-selected", "true");
    await expect(page.getByRole("tabpanel").locator(content)).toBeVisible();
  }
});

test("product links, the workflow anchor, and mobile navigation remain usable", async ({ page }) => {
  for (const path of ["/product/workbench", "/product/twin", "/product/fabric"]) {
    await expect(page.locator(`.ws-pillar-card[href="${path}"]`)).toBeVisible();
  }
  await page.getByRole("link", { name: "See how work comes together", exact: true }).click();
  await expect(page).toHaveURL(/#how-it-works$/);
  await expect(page.locator("#how-it-works")).toBeInViewport();

  await page.setViewportSize({ width: 390, height: 844 });
  await page.locator(".ws-menu summary").click();
  const mobileNav = page.getByRole("navigation", { name: "Mobile navigation" });
  await expect(mobileNav).toBeVisible();
  await expect(mobileNav.getByRole("link", { name: "Get started", exact: true })).toHaveAttribute(
    "href", "https://app.spineworkspace.com/signup?next=%2Fworkspace%2Fmy-work",
  );
});
