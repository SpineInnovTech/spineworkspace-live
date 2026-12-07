import { expect, test } from "@playwright/test";

test("corporate referral, apex auth redirects, and solution discovery remain clean on desktop and phone", async ({
  page,
  request,
}) => {
  await page.goto("/?next=https://evil.example&token=should-not-propagate");
  await page.evaluate(() => document.fonts.ready);

  for (const width of [320, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    const isMobile = width < 1280;
    if (isMobile) {
      await page.getByTestId("mobile-nav-toggle").click();
    }
    const nav = isMobile
      ? page.getByRole("navigation", { name: "Mobile navigation" })
      : page.getByTestId("header-actions");
    await expect(nav.getByRole("link", { name: "Get started", exact: true })).toHaveAttribute(
      "href",
      "/get-started"
    );
    await expect(nav.getByRole("link", { name: "Log in", exact: true })).toHaveAttribute(
      "href",
      /\/login$/
    );
    await expect(nav.getByRole("link", { name: /^Sign in$/i })).toHaveCount(0);
    if (isMobile) {
      await page.getByTestId("mobile-nav-toggle").click();
    }
  }

  const company = page
    .locator(".ws-footer-base")
    .getByRole("link", { name: "Spine InnovTech", exact: true });
  const href = new URL((await company.getAttribute("href")) ?? "");
  expect(href.origin).toBe("https://spineinnovtech.com");
  expect(href.searchParams.get("utm_source")).toBe("spineworkspace");
  expect(href.searchParams.has("token")).toBe(false);

  // Public shortcuts enter the canonical Web identity flow with a bounded workspace return.
  const loginRes = await request.get("/login", { maxRedirects: 0 });
  expect(loginRes.status()).toBe(302);
  const login = new URL(loginRes.headers()["location"]);
  expect(login.origin).toBe("https://app.spineworkspace.com");
  expect(login.pathname).toBe("/login");
  expect(login.searchParams.get("next")).toBe("/workspace/my-work");

  const signupRes = await request.get("/signup", { maxRedirects: 0 });
  expect(signupRes.status()).toBe(302);
  const signup = new URL(signupRes.headers()["location"]);
  expect(signup.origin).toBe(login.origin);
  expect(signup.pathname).toBe("/signup");
  expect(signup.searchParams.get("next")).toBe("/workspace/my-work");
});

test("subdomain Host headers serve DomainDoors with dynamic canonical metadata and scoped auth redirects", async ({
  request,
}) => {
  for (const domain of [
    { host: "sales.spineworkspace.com", slug: "sales", label: "Sales" },
    { host: "marketing.spineworkspace.com", slug: "marketing", label: "Marketing" },
    { host: "revops.spineworkspace.com", slug: "revops", label: "RevOps" },
  ]) {
    const res = await request.get("/", { headers: { host: domain.host } });
    expect(res.status()).toBe(200);
    const html = await res.text();
    expect(html).toMatch(
      new RegExp(`rel="canonical" href="https://${domain.host.replace(/\./g, "\\.")}/?"`)
    );
    expect(html).toContain(`${domain.label} — Coming soon`);
    expect(html).toContain(`${domain.label} waitlist`);
    expect(html).not.toContain(`https://app.spineworkspace.com/signup?`);

    const loginRedirect = await request.get("/login", {
      headers: { host: domain.host },
      maxRedirects: 0,
    });
    expect(loginRedirect.status()).toBe(302);
    expect(loginRedirect.headers()["location"]).toContain(`entry_domain=${domain.slug}`);
  }
});

for (const path of ["/", "/platform/workbench", "/connections", "/why", "/pricing"]) {
  test(`canonical for ${path} stays on the product host`, async ({ page }) => {
    await page.goto(path);
    const canonical = page.locator('link[rel="canonical"]');
    await expect(canonical).toHaveCount(1);
    expect(new URL((await canonical.getAttribute("href")) ?? "").href).toBe(
      new URL(`https://spineworkspace.com${path}`).href
    );
  });
}

test("sitemap and robots stay on the product host", async ({ request }) => {
  const sitemap = await request.get("/sitemap.xml");
  expect(sitemap.status()).toBe(200);
  expect(sitemap.headers()["content-type"]).toContain("xml");
  const xml = await sitemap.text();
  expect(xml).toContain("https://spineworkspace.com/platform/workbench");
  expect(xml).toContain("https://spineworkspace.com/connections");
  expect(xml).not.toContain("spineinnovtech");
  expect(xml).not.toContain("app.spineworkspace.com");
  const robots = await request.get("/robots.txt");
  expect(await robots.text()).toContain("Sitemap: https://spineworkspace.com/sitemap.xml");
});
