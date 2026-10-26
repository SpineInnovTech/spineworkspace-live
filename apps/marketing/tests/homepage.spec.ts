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
    await expect(page.locator(".ws-illustrative-label").or(page.getByText("Illustrative view"))).toBeVisible();
  }
});

test("modern hero preview renders unified entity context, permitted sources, and account anchor", async ({ page }) => {
  const preview = page.locator("[aria-label='Account context in Spine Fabric']");
  await expect(preview).toBeVisible();

  // Verify header context and link
  await expect(preview.getByText("Spine Fabric · Account context")).toBeVisible();
  const exploreWorkbench = preview.getByRole("link", { name: /Explore workbench/i });
  await expect(exploreWorkbench).toBeVisible();
  await expect(exploreWorkbench).toHaveAttribute("href", "/platform/workbench");

  // Verify Permitted Sources
  await expect(preview.getByText("Permitted sources")).toBeVisible();
  await expect(preview.getByText("CRM & Accounts")).toBeVisible();
  await expect(preview.getByText("Service & Support")).toBeVisible();
  await expect(preview.getByText("Contracts & Docs")).toBeVisible();
  await expect(preview.getByText("Finance & Billing")).toBeVisible();

  // Verify Unified Entity Context and Account Anchor
  await expect(preview.getByText("Unified entity context")).toBeVisible();
  await expect(preview.getByText("Anchor: account in context")).toBeVisible();
  await expect(preview.getByText("spine.account")).toBeVisible();

  // Verify Authoritative Systems & Security Guardrails
  await expect(preview.getByText("Source systems remain authoritative")).toBeVisible();
  await expect(preview.getByText("Role-scoped access verified")).toBeVisible();
});

test("platform layer links, workflow CTA, and mobile navigation remain usable", async ({ page }) => {
  for (const path of ["/platform/fabric", "/platform/workbench", "/platform/twin", "/platform/runtime"]) {
    await expect(page.locator(`a[href="${path}"]`).first()).toBeVisible();
  }
  const howItWorks = page.getByRole("link", { name: "See how it works", exact: true });
  await expect(howItWorks).toBeVisible();
  await howItWorks.click();
  await expect(page).toHaveURL(/\/how-it-works/);

  await page.setViewportSize({ width: 390, height: 844 });
  const toggle = page.getByRole("button", { name: /navigation/i }).or(page.locator("[data-testid='mobile-nav-toggle']"));
  await toggle.click();
  const mobileNav = page.getByRole("navigation", { name: "Mobile navigation" });
  await expect(mobileNav).toBeVisible();
  await expect(mobileNav.getByRole("link", { name: "Explore Solutions", exact: true })).toHaveAttribute(
    "href", "/solutions",
  );
});
