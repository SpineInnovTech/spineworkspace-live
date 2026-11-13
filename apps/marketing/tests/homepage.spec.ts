import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);
});

test("hero stays inside its content column and separates the heading from the lead", async ({
  page,
}) => {
  for (const width of [320, 375, 390, 560, 720, 768, 979, 980, 1280, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    const bounds = await page.locator(".ws-page-hero-copy").evaluate((copy) => {
      const title = copy.querySelector("h1");
      const lead = copy.querySelector("p");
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

test("phone gallery stays usable with real screenshot imagery", async ({ page }) => {
  for (const width of [320, 390, 560]) {
    await page.setViewportSize({ width, height: 844 });
    await expect(page.getByRole("tablist", { name: "Workbench views" })).toBeVisible();
    const panel = page.getByRole("tabpanel");
    await expect(panel.locator("img")).toHaveAttribute("src", /\/images\/workbench\//);
    expect(
      await panel
        .locator("img")
        .evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0)
    ).toBe(true);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)
    ).toBe(true);
  }
});

test("product gallery supports keyboard tabs and full-size viewing", async ({ page }) => {
  const tabs = page.getByRole("tablist", { name: "Workbench views" }).getByRole("tab");
  await expect(tabs).toHaveText(["Account health", "Workspace setup", "Source review"]);
  await tabs.first().focus();
  await page.keyboard.press("ArrowRight");
  await expect(tabs.nth(1)).toBeFocused();
  await expect(tabs.nth(1)).toHaveAttribute("aria-selected", "true");
  const enlarge = page.getByRole("button", { name: /^Enlarge/ });
  await enlarge.click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toBeHidden();
  await expect(enlarge).toBeFocused();
});

test("homepage actions reach the wired entry, explanation, platform, and tour routes", async ({
  page,
}) => {
  test.setTimeout(90_000);
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);

  const getStarted = page
    .locator(".ws-page-hero-copy")
    .getByRole("link", { name: "Get started", exact: true });
  await Promise.all([page.waitForURL(/\/get-started$/, { timeout: 20_000 }), getStarted.click()]);
  const choices = page.getByRole("region", { name: "Choose your workspace" });
  const active = choices.getByRole("link", {
    name: /Account Success Available for design partners/,
  });
  const signup = new URL((await active.getAttribute("href")) ?? "");
  expect(signup.origin).toBe("https://app.spineworkspace.com");
  expect(signup.pathname).toBe("/signup");
  expect(signup.searchParams.get("entry_domain")).toBe("account-success");
  expect(signup.searchParams.get("next")).toBe("/workspace/work/account-success/dashboard");

  await page.goto("/");
  await Promise.all([
    page.waitForURL(/\/how-it-works$/, { timeout: 20_000 }),
    page.getByRole("link", { name: "See how it works", exact: true }).click(),
  ]);
  await expect(
    page.getByRole("heading", { level: 1, name: "From sign-in to your next step." }),
  ).toBeVisible();

  for (const [name, path] of [
    ["Fabric", "/platform/fabric"],
    ["Workbench", "/platform/workbench"],
    ["Twin", "/platform/twin"],
    ["Runtime", "/platform/runtime"],
    ["Spine Network", "/platform/spine-network"],
  ] as const) {
    await page.goto("/");
    await Promise.all([
      page.waitForURL(new RegExp(`${path}$`), { timeout: 20_000 }),
      page.getByRole("navigation", { name: "Parts of the workspace" }).getByRole("link", { name, exact: true }).click(),
    ]);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  }

  await page.goto("/");
  await Promise.all([
    page.waitForURL(/\/demo$/, { timeout: 20_000 }),
    page.getByRole("link", { name: "Take a product tour", exact: true }).click(),
  ]);
  await expect(
    page.getByRole("heading", { level: 1, name: "One workspace. Every team's work." }),
  ).toBeVisible();
});

test("platform layer links, workflow CTA, and mobile navigation remain usable", async ({
  page,
}) => {
  for (const path of [
    "/platform/fabric",
    "/platform/workbench",
    "/platform/twin",
    "/platform/runtime",
  ]) {
    await expect(page.locator(`a[href="${path}"]`).first()).toBeVisible();
  }
  const howItWorks = page.getByRole("link", { name: "See how it works", exact: true });
  await expect(howItWorks).toBeVisible();
  await howItWorks.click();
  await expect(page).toHaveURL(/\/how-it-works/);

  await page.setViewportSize({ width: 390, height: 844 });
  const toggle = page
    .getByRole("button", { name: /navigation/i })
    .or(page.locator("[data-testid='mobile-nav-toggle']"));
  await toggle.click();
  const mobileNav = page.getByRole("navigation", { name: "Mobile navigation" });
  await expect(mobileNav).toBeVisible();
  await expect(mobileNav.getByRole("link", { name: "Get started", exact: true })).toHaveAttribute(
    "href",
    "/get-started"
  );
});
