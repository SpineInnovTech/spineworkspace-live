import { expect, test } from "@playwright/test";

test("diagnose header and layout alignment", async ({ page }) => {
  for (const width of [1280, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    await page.evaluate(() => document.fonts.ready);

    const header = page.locator("header").first();
    await expect(header).toBeVisible();

    const barInner = await header.locator("> div").first().boundingBox();
    const logo = await header.getByRole("link", { name: "SpineWorkspace home" }).boundingBox();
    const primaryNav = header.getByRole("navigation", { name: "Primary" });
    const navLinks = await primaryNav.boundingBox();
    const actions = await header.getByTestId("header-actions").boundingBox();

    expect(barInner).not.toBeNull();
    expect(logo).not.toBeNull();
    expect(navLinks).not.toBeNull();
    expect(actions).not.toBeNull();

    // Check individual nav item vertical alignments
    const items = await primaryNav.locator("> *").evaluateAll((elements) =>
      elements.map((el) => {
        const rect = el.getBoundingClientRect();
        return {
          tag: el.tagName,
          text: el.textContent?.trim().slice(0, 15),
          top: rect.top,
          height: rect.height,
          bottom: rect.bottom,
        };
      }),
    );
    expect(items.map((item) => item.text)).toEqual([
      "Platform", "Workspace", "Solutions", "Marketplace", "Developers", "Resources", "Pricing",
    ]);

    // Open each dropdown and check dropdown panel bounds inside viewport
    const triggers = primaryNav.locator("button[aria-haspopup='true']");
    const count = await triggers.count();
    expect(count).toBe(4);
    for (let i = 0; i < count; i++) {
      const trigger = triggers.nth(i);
      await trigger.press("Enter");
      const panel = page.getByTestId("mega-panel");
      await expect(panel).toBeVisible();
      const panelBox = await panel.boundingBox();
      expect(panelBox).not.toBeNull();
      expect(panelBox!.x).toBeGreaterThanOrEqual(0);
      expect(panelBox!.x + panelBox!.width).toBeLessThanOrEqual(width + 1);
      await trigger.press("Escape");
    }

    // Verify header items do not overflow bar-inner
    expect(logo!.x + logo!.width).toBeLessThanOrEqual(navLinks!.x);
    expect(navLinks!.x + navLinks!.width).toBeLessThanOrEqual(actions!.x);
    expect((actions?.x ?? 0) + (actions?.width ?? 0)).toBeLessThanOrEqual(
      (barInner?.x ?? 0) + (barInner?.width ?? 0) + 1,
    );

    // Verify all nav items share exact vertical alignment
    const firstTop = items[0]!.top;
    const firstHeight = items[0]!.height;
    for (const item of items) {
      expect(Math.abs(item.top - firstTop)).toBeLessThanOrEqual(1);
      expect(Math.abs(item.height - firstHeight)).toBeLessThanOrEqual(1);
    }

    // Verify zero horizontal page overflow at desktop widths
    const hasOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
    );
    expect(hasOverflow).toBe(false);

    // Verify 3-card grids form 3 equal columns side-by-side at >= 1024px
    const threeColGrids = page.locator("main section .ws-pillar-grid");
    const gridCount = await threeColGrids.count();
    for (let g = 0; g < gridCount; g++) {
      const cards = threeColGrids.nth(g).locator("> *");
      const cardCount = await cards.count();
      if (cardCount === 3 && width >= 1024) {
        const boxes = await cards.evaluateAll((els) =>
          els.map((e) => {
            const r = e.getBoundingClientRect();
            return { top: r.top, left: r.left, width: r.width };
          }),
        );
        expect(Math.abs(boxes[0]!.top - boxes[1]!.top)).toBeLessThanOrEqual(2);
        expect(Math.abs(boxes[1]!.top - boxes[2]!.top)).toBeLessThanOrEqual(2);
        expect(Math.abs(boxes[0]!.width - boxes[1]!.width)).toBeLessThanOrEqual(2);
        expect(Math.abs(boxes[1]!.width - boxes[2]!.width)).toBeLessThanOrEqual(2);
        expect(boxes[1]!.left).toBeGreaterThan(boxes[0]!.left);
        expect(boxes[2]!.left).toBeGreaterThan(boxes[1]!.left);
      }
    }
  }

  // Verify single H1 on page
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Connect your business. Unlock its intelligence.");
});

test("mobile public navigation reaches Marketplace without exposing operator routes", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const menu = page.getByTestId("mobile-nav-toggle");
  for (const width of [1024, 1200, 390]) {
    await page.setViewportSize({ width, height: 844 });
    await expect(menu).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  }
  await menu.click();
  const nav = page.getByRole("navigation", { name: "Mobile navigation" });
  await expect(nav.getByRole("link", { name: "Log in", exact: true })).toHaveAttribute("href", /\/login$/);
  await expect(nav.getByRole("link", { name: "Get started", exact: true })).toHaveAttribute("href", "/get-started");
  await expect(nav.getByRole("link", { name: /operator|control board|deployments|secrets/i })).toHaveCount(0);
  await nav.getByRole("link", { name: "Marketplace", exact: true }).click();
  await expect(page).toHaveURL(/\/marketplace$/);
  await expect(nav).toHaveCount(0);
});
