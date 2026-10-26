import { expect, test } from "@playwright/test";

test("home hero preview stays contained across mobile, tablet, and desktop widths", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);

  for (const width of [320, 390, 560, 768, 980, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    const preview = page.locator("[aria-label='Account context in Spine Fabric']");
    await expect(preview).toBeVisible();

    const metrics = await preview.evaluate((el) => {
      const rect = el.getBoundingClientRect();
      return {
        left: rect.left,
        right: rect.right,
        viewportWidth: window.innerWidth,
        docOverflow: document.documentElement.scrollWidth > document.documentElement.clientWidth,
      };
    });

    expect(metrics.left, `preview left bound at ${width}px`).toBeGreaterThanOrEqual(-1);
    expect(metrics.right, `preview right bound at ${width}px`).toBeLessThanOrEqual(metrics.viewportWidth + 1);
    expect(metrics.docOverflow, `document horizontal overflow at ${width}px`).toBe(false);
  }
});

test("phone navigation drawer exposes domain discovery and evaluation CTAs without generic sign-in", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);
  await page.setViewportSize({ width: 390, height: 844 });

  const toggle = page.getByTestId("mobile-nav-toggle");
  await expect(toggle).toBeVisible();
  const toggleBox = await toggle.boundingBox();
  expect(toggleBox!.height).toBeGreaterThanOrEqual(40);
  expect(toggleBox!.width).toBeGreaterThanOrEqual(40);

  await toggle.click();
  const mobileNav = page.getByRole("navigation", { name: "Mobile navigation" });
  await expect(mobileNav).toBeVisible();
  await expect(mobileNav.getByRole("link", { name: "Explore Solutions", exact: true })).toHaveAttribute("href", "/solutions");
  await expect(mobileNav.getByRole("link", { name: "Contact for evaluation", exact: true })).toHaveAttribute("href", "/contact");
  await expect(mobileNav.getByRole("link", { name: /^Sign in$/i })).toHaveCount(0);
  await expect(mobileNav.getByRole("link", { name: /^Sign up$/i })).toHaveCount(0);
});

test("shared Magic UI page components fit narrow, tablet, and desktop screens with clean heading spacing", async ({ page }) => {
  for (const path of ["/platform/workbench", "/connections", "/why", "/contact"]) {
    await page.goto(path);
    await page.evaluate(() => document.fonts.ready);

    await expect(page.locator("h1")).toHaveCount(1);

    for (const width of [320, 780, 1024]) {
      await page.setViewportSize({ width, height: 900 });
      const layout = await page.locator(".ws-page-hero").evaluate((hero) => {
        const title = hero.querySelector("h1");
        const lead = hero.querySelector(".ws-page-lead");
        if (!title || !lead) throw new Error("Page introduction is missing");
        const overflow = [...document.querySelectorAll(".ws-page-hero, .ws-page-hero-copy, footer")]
          .filter((element) => {
            const rect = element.getBoundingClientRect();
            return rect.width > 0 && (rect.left < -1 || rect.right > window.innerWidth + 1);
          })
          .map((element) => element.tagName + ":" + element.className);
        return {
          overflow,
          docOverflow: document.documentElement.scrollWidth > document.documentElement.clientWidth,
          gap: lead.getBoundingClientRect().top - title.getBoundingClientRect().bottom,
        };
      });
      expect(layout.overflow, `${path} element bounds at ${width}px`).toEqual([]);
      expect(layout.docOverflow, `${path} scrollWidth at ${width}px`).toBe(false);
      expect(layout.gap, `${path} heading spacing at ${width}px`).toBeGreaterThanOrEqual(16);
    }
  }
});
