import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);
});

test("preview controls reflow inside the preview with readable touch targets", async ({ page }) => {
  for (const width of [320, 390, 560, 768, 980, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    const controls = await page.getByRole("tablist", { name: "Workbench views" }).evaluate((bar) => {
      const bounds = bar.getBoundingClientRect();
      return [...bar.querySelectorAll<HTMLButtonElement>('[role="tab"]')].map((tab) => {
        const rect = tab.getBoundingClientRect();
        return {
          label: tab.textContent,
          left: rect.left - bounds.left,
          right: rect.right - bounds.right,
          height: rect.height,
          font: Number.parseFloat(getComputedStyle(tab).fontSize),
        };
      });
    });
    for (const control of controls) {
      expect(control.left, `${control.label} at ${width}px`).toBeGreaterThanOrEqual(0);
      expect(control.right, `${control.label} at ${width}px`).toBeLessThanOrEqual(0);
      expect(control.height, `${control.label} touch target`).toBeGreaterThanOrEqual(44);
      expect(control.font, `${control.label} text size`).toBeGreaterThanOrEqual(12);
    }
  }
});

test("phone layouts preserve all documents and the analytics explanation", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 844 });
  await page.getByRole("tab", { name: "Documents", exact: true }).click();
  for (const title of ["Account updates", "Support history", "Meeting notes"]) {
    await expect(page.getByRole("tabpanel").getByText(title, { exact: true })).toBeVisible();
  }
  await page.getByRole("tab", { name: "Analytics", exact: true }).click();
  await expect(page.getByRole("tabpanel").getByText("Context before numbers", { exact: true })).toBeVisible();
  await expect(page.getByRole("tabpanel").getByText("Metrics keep their source and scope.", { exact: true })).toBeVisible();
});

test("graph nodes remain separated and contained at narrow widths", async ({ page }) => {
  await page.getByRole("tab", { name: "Graph", exact: true }).click();
  for (const width of [320, 390, 560, 768]) {
    await page.setViewportSize({ width, height: 844 });
    const layout = await page.locator(".ws-preview-graph").evaluate((graph) => {
      const boundary = graph.getBoundingClientRect();
      const nodes = [...graph.querySelectorAll(".ws-preview-graph-core, .ws-preview-node")]
        .map((node) => ({ label: node.textContent, rect: node.getBoundingClientRect() }));
      return {
        outside: nodes.filter(({ rect }) => rect.left < boundary.left || rect.right > boundary.right
          || rect.top < boundary.top || rect.bottom > boundary.bottom).map(({ label }) => label),
        overlaps: nodes.flatMap((a, index) => nodes.slice(index + 1).filter((b) =>
          Math.min(a.rect.right, b.rect.right) - Math.max(a.rect.left, b.rect.left) > 1
          && Math.min(a.rect.bottom, b.rect.bottom) - Math.max(a.rect.top, b.rect.top) > 1,
        ).map((b) => `${a.label} / ${b.label}`)),
      };
    });
    expect(layout.outside, `graph containment at ${width}px`).toEqual([]);
    expect(layout.overlaps, `graph overlaps at ${width}px`).toEqual([]);
  }
});

test("shared page components fit narrow screens with space below the heading", async ({ page }) => {
  for (const path of ["/product/workbench", "/connect/hosts", "/contact"]) {
    await page.goto(path);
    await page.evaluate(() => document.fonts.ready);
    for (const width of [320, 780, 1024]) {
      await page.setViewportSize({ width, height: 900 });
      const layout = await page.locator(".ws-page-hero").evaluate((hero) => {
        const title = hero.querySelector("h1");
        const lead = hero.querySelector(".ws-page-lead");
        if (!title || !lead) throw new Error("Page introduction is missing");
        const overflow = [...document.querySelectorAll(
          ".ws-page-hero, .ws-page-hero-copy, .ws-flow-board, .ws-content-section-inner, .ws-form, .ws-footer-top",
        )].filter((element) => {
          const rect = element.getBoundingClientRect();
          return rect.width > 0 && (rect.left < -1 || rect.right > window.innerWidth + 1);
        }).map((element) => element.className);
        return { overflow, gap: lead.getBoundingClientRect().top - title.getBoundingClientRect().bottom };
      });
      expect(layout.overflow, `${path} at ${width}px`).toEqual([]);
      expect(layout.gap, `${path} heading spacing at ${width}px`).toBeGreaterThanOrEqual(20);
    }
  }
});
