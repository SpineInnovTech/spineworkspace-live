import { expect, test } from "@playwright/test";

test("company and workspace destinations remain clear on desktop and phone", async ({ page }) => {
  await page.goto("/?next=https://evil.example&token=should-not-propagate");
  for (const width of [320, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    if (width < 980) await page.locator(".ws-menu summary").click();
    const nav = width < 980 ? page.getByRole("navigation", { name: "Mobile navigation" }) : page.locator(".ws-bar-actions");
    await expect(nav.getByRole("link", { name: "Open workspace", exact: true }))
      .toHaveAttribute("href", "https://app.spineworkspace.com/workspace/my-work");
    if (width < 980) await page.locator(".ws-menu summary").click();
  }
  const company = page.locator(".ws-footer-base").getByRole("link", { name: "Spine InnovTech", exact: true });
  const href = new URL(await company.getAttribute("href") ?? "");
  expect(href.origin).toBe("https://spineinnovtech.spineworkspace.com");
  expect(href.searchParams.get("utm_source")).toBe("spineworkspace");
  expect(href.searchParams.has("token")).toBe(false);
});

test("product canonicals and sitemap stay on the product host", async ({ page, request }) => {
  for (const path of ["/", "/product/workbench", "/connect/hosts"]) {
    await page.goto(path);
    const canonical = page.locator('link[rel="canonical"]');
    await expect(canonical).toHaveCount(1);
    expect(new URL(await canonical.getAttribute("href") ?? "").href)
      .toBe(new URL(`https://spineworkspace.com${path}`).href);
  }
  const sitemap = await request.get("/sitemap.xml");
  expect(sitemap.status()).toBe(200);
  expect(sitemap.headers()["content-type"]).toContain("xml");
  const xml = await sitemap.text();
  expect(xml).toContain("https://spineworkspace.com/product/workbench");
  expect(xml).not.toContain("spineinnovtech");
  expect(xml).not.toContain("app.spineworkspace.com");
  const robots = await request.get("/robots.txt");
  expect(await robots.text()).toContain("Sitemap: https://spineworkspace.com/sitemap.xml");
});
