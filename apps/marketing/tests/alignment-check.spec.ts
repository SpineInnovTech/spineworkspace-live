import { expect, test } from "@playwright/test";

test("diagnose header and layout alignment", async ({ page }) => {
  for (const width of [1024, 1200, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    await page.evaluate(() => document.fonts.ready);

    const header = await page.locator(".ws-bar").boundingBox();
    const barInner = await page.locator(".ws-bar-inner").boundingBox();
    const logo = await page.locator(".ws-bar .ws-logo").boundingBox();
    const navLinks = await page.locator(".ws-bar-links").boundingBox();
    const actions = await page.locator(".ws-bar-actions").boundingBox();

    console.log(`\n=== Viewport: ${width}px ===`);
    console.log("Bar Inner:", { left: barInner?.x, width: barInner?.width, right: (barInner?.x ?? 0) + (barInner?.width ?? 0) });
    console.log("Logo:", { left: logo?.x, width: logo?.width });
    console.log("Nav Links:", { left: navLinks?.x, width: navLinks?.width, right: (navLinks?.x ?? 0) + (navLinks?.width ?? 0) });
    console.log("Actions:", { left: actions?.x, width: actions?.width });

    // Check individual nav item vertical alignments
    const items = await page.locator(".ws-bar-links > *").evaluateAll((elements) =>
      elements.map((el) => {
        const rect = el.getBoundingClientRect();
        return {
          tag: el.tagName,
          text: el.textContent?.trim().slice(0, 15),
          top: rect.top,
          height: rect.height,
          bottom: rect.bottom,
        };
      })
    );
    console.log("Nav items geometry:", items);

    // Open each dropdown and check dropdown panel bounds
    const triggers = page.locator(".ws-nav-trigger");
    const count = await triggers.count();
    for (let i = 0; i < count; i++) {
      const trigger = triggers.nth(i);
      const label = await trigger.locator("span").first().textContent();
      await trigger.click();
      const panel = page.locator(".ws-mega-panel");
      if (await panel.isVisible()) {
        const panelBox = await panel.boundingBox();
        console.log(`Dropdown [${label}] box:`, {
          x: panelBox?.x,
          width: panelBox?.width,
          right: (panelBox?.x ?? 0) + (panelBox?.width ?? 0),
          overflowRight: (panelBox?.x ?? 0) + (panelBox?.width ?? 0) > width,
          overflowLeft: (panelBox?.x ?? 0) < 0,
        });
      }
      await trigger.click(); // close
    }

    // Verify header items do not overflow bar-inner
    expect((actions?.x ?? 0) + (actions?.width ?? 0)).toBeLessThanOrEqual((barInner?.x ?? 0) + (barInner?.width ?? 0) + 1);

    // Verify all nav items share exact vertical alignment
    const firstTop = items[0]?.top;
    const firstHeight = items[0]?.height;
    for (const item of items) {
      expect(item.top).toBeCloseTo(firstTop, 0);
      expect(item.height).toBeCloseTo(firstHeight, 0);
    }

    // Check main content sections alignment with header
    const sections = await page.locator("main > section").evaluateAll((elements) =>
      elements.map((el) => {
        const rect = el.getBoundingClientRect();
        return {
          className: el.className.split(" ")[0],
          left: rect.left,
          width: rect.width,
          right: rect.right,
        };
      })
    );
    console.log("Main sections:", sections);

    // Verify 3-card pillar grids form 3 equal columns side-by-side at >= 1024px
    const pillarGrids = page.locator(".ws-pillar-grid:not(.ws-pillar-featured-grid)");
    const gridCount = await pillarGrids.count();
    for (let g = 0; g < gridCount; g++) {
      const cards = pillarGrids.nth(g).locator(".ws-pillar-card");
      const cardCount = await cards.count();
      if (cardCount === 3 && width >= 1024) {
        const boxes = await cards.evaluateAll((els) =>
          els.map((e) => {
            const r = e.getBoundingClientRect();
            return { top: r.top, left: r.left, width: r.width };
          })
        );
        // All 3 cards should be on the same row (same top)
        expect(boxes[0].top).toBeCloseTo(boxes[1].top, 1);
        expect(boxes[1].top).toBeCloseTo(boxes[2].top, 1);
        // Widths should be approximately equal
        expect(boxes[0].width).toBeCloseTo(boxes[1].width, 1);
        expect(boxes[1].width).toBeCloseTo(boxes[2].width, 1);
        // Left positions should be strictly increasing
        expect(boxes[1].left).toBeGreaterThan(boxes[0].left);
        expect(boxes[2].left).toBeGreaterThan(boxes[1].left);
      }
    }
  }

  // Verify single H1 on page
  await expect(page.locator("h1")).toHaveCount(1);
});
