import { expect, test } from "@playwright/test";

test("all thirteen Solutions links lead directly to canonical hosts", async ({ page, request }) => {
  await page.goto("/?token=should-not-propagate");
  await page.getByRole("navigation", { name: "Primary", exact: true }).getByRole("button", { name: "Solutions", exact: true }).click();
  const links = page.getByRole("region", { name: "Solutions navigation" }).getByRole("link");
  const hosts = ["founderops", "sales", "revops", "cs", "support", "marketing", "finance", "operations", "product", "engineering", "humanresources", "legal", "platform"].map(slug => `https://${slug}.spineworkspace.com`);
  expect((await links.evaluateAll(nodes => nodes.map(node => node.getAttribute("href")))).sort()).toEqual(hosts.sort());
  for (const [path, target] of [["/solutions", "/#solutions"], ["/solutions/sales", "https://sales.spineworkspace.com/"], ["/solutions/founders", "https://founderops.spineworkspace.com/"]]) {
    const response = await request.get(path, { maxRedirects: 0, headers: { host: "spineworkspace.com" } });
    expect(response.status()).toBe(302);
    expect(response.headers().location).toContain(target);
  }
});

test("canonical pages and sitemap use current root and domain destinations", async ({ page, request }) => {
  for (const path of ["/", "/platform/workbench", "/connections"]) {
    await page.goto(path);
    expect(new URL(await page.locator('link[rel="canonical"]').getAttribute("href") ?? "").href).toBe(new URL(path, "https://spineworkspace.com").href);
    await expect(page.locator('meta[property="og:image"]').first()).toHaveAttribute("content", /opengraph-image\.png/);
  }
  const response = await request.get("/sitemap.xml"), xml = await response.text();
  expect(response.status()).toBe(200);
  expect(xml).toContain("https://founderops.spineworkspace.com");
  expect(xml).toContain("https://cs.spineworkspace.com");
  expect(xml).not.toContain("/solutions/");
  expect(xml).not.toContain("/thank-you");
});

test("pricing inquiries preserve editable domain context and validate honestly", async ({ page }) => {
  await page.goto("/contact?topic=pricing&domain=founderops");
  await expect(page.locator('select[name="topic"]')).toHaveValue("Pricing");
  const message = page.locator('textarea[name="message"]');
  await expect(message).toHaveValue(/Pricing for FounderOps/);
  await message.fill("Please discuss our workspace configuration.");
  await page.getByRole("button", { name: "Send inquiry", exact: true }).click();
  await expect(page.locator(".ws-form-error")).toBeVisible();
  await expect(message).toHaveValue("Please discuss our workspace configuration.");
  await expect(page).not.toHaveURL(/thank-you/);
});
