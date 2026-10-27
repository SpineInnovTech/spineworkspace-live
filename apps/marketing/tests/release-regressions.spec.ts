import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { LAUNCH_SOLUTIONS } from "../lib/launch-solutions";
import { SITE_LINKS } from "../lib/site-links";

for (const domain of LAUNCH_SOLUTIONS) {
  test(`${domain.id}: actual host preserves signup context and offers optional contact`, async ({ page, baseURL }) => {
    const local = new URL(baseURL!);
    const apex = new URL(SITE_LINKS.product);
    // Test the host middleware while every GET stays on the local server.
    // Never follow auth destinations or submit forms to a live service.
    await page.route("**/*", async (route) => {
      const request = route.request(), url = new URL(request.url());
      if (request.method() !== "GET" || ![local.origin, apex.origin].includes(url.origin)) return route.abort();
      const response = await route.fetch({ url: new URL(url.pathname + url.search, local).href,
        headers: { ...request.headers(), host: url.origin === apex.origin ? apex.host : `${domain.hostLabel}.${apex.hostname}` }, maxRedirects: 0 });
      await route.fulfill({ response });
    });
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    const grid = page.getByRole("list", { name: "Included workbench views" });
    await expect(grid).toHaveCSS("display", "grid");
    expect(await grid.evaluate((e) => getComputedStyle(e).gridTemplateColumns.split(" ").length)).toBeGreaterThan(1);
    await expect(page.getByRole("list", { name: "Included workbench views" }).locator("li").first()).toHaveCSS("border-top-width", "1px");
    await expect(page.locator('a[href^="/"]')).toHaveCount(0);
    for (const action of ["login", "signup"]) {
      const href = await page.locator(`header a[href^="${SITE_LINKS.app}/${action}?"]`).first().getAttribute("href");
      const auth = new URL(href!);
      expect(auth.searchParams.get("entry_domain")).toBe(domain.hostLabel);
      expect(auth.searchParams.get("next")).toBe(domain.id === "personal"
        ? "/workspace/personal/notes"
        : `/workspace/work/${domain.id}/${domain.id === "founderops" ? "company-overview" : "dashboard"}`);
    }
    const evaluation = page.getByRole("link", { name: "Talk to us", exact: true });
    const destination = new URL((await evaluation.getAttribute("href"))!);
    expect(destination.origin).toBe(apex.origin);
    expect(["/get-started", "/contact"]).toContain(destination.pathname);
    await evaluation.click();
    await expect(page).toHaveURL(destination.href);
    await expect(page.locator("form")).toBeVisible();
    await page.waitForLoadState("networkidle");
  });
}

test("desktop and mobile Escape restore trigger focus", async ({ page }) => {
  await page.goto("/");
  const trigger = page.getByRole("button", { name: "Platform", exact: true });
  await trigger.focus(); await page.keyboard.press("Enter"); await page.keyboard.press("Tab"); await page.keyboard.press("Escape");
  await expect(trigger).toBeFocused(); await expect(trigger).toHaveAttribute("aria-expanded", "false");
  await page.keyboard.press("Enter"); await expect(trigger).toHaveAttribute("aria-expanded", "true"); await page.keyboard.press("Escape");
  await page.setViewportSize({ width: 390, height: 844 });
  const mobile = page.getByTestId("mobile-nav-toggle"); await mobile.click();
  await page.getByTestId("mobile-nav").locator("a").first().focus(); await page.keyboard.press("Escape");
  await expect(mobile).toBeFocused(); await expect(mobile).toHaveAttribute("aria-expanded", "false");
});

test("pricing exposes keyboard billing, named sliders and toggle state", async ({ page }) => {
  await page.goto("/solutions/account-success?preview=1");
  const annual = page.getByRole("radio", { name: /Annual billing/ }), monthly = page.getByRole("radio", { name: "Monthly billing" });
  await annual.focus(); await page.keyboard.press("ArrowLeft"); await expect(monthly).toBeChecked();
  await page.keyboard.press("ArrowRight"); await expect(annual).toBeChecked();
  const estimator = page.locator("summary").filter({ hasText: "Estimate your team’s capacity" });
  await estimator.focus(); await page.keyboard.press("Enter");
  const seats = page.getByRole("slider", { name: "Team Seats" });
  await seats.focus(); await page.keyboard.press("ArrowRight"); await expect(seats).toHaveValue("6");
  await page.keyboard.press("ArrowLeft"); await expect(seats).toHaveValue("5");
  await expect(page.getByRole("slider", { name: "Active Sync Streams" })).toBeVisible();
  await expect(page.getByRole("slider", { name: "Additional AI Proposal Packs" })).toBeVisible();
  const system = page.getByRole("group", { name: "Systems to discuss" }).getByRole("button").first();
  const initial = await system.getAttribute("aria-pressed"); await system.click();
  await expect(system).toHaveAttribute("aria-pressed", initial === "true" ? "false" : "true");
  await system.click(); await expect(system).toHaveAttribute("aria-pressed", initial!);
  await expect(page.getByText(/Selecting a system does not connect it or confirm support/)).toBeVisible();
});

test("platform navigation has one usable link per destination", async ({ page }) => {
  await page.goto("/");
  const region = page.getByRole("region", { name: "Parts of the workspace" });
  await expect(region.getByRole("link")).toHaveCount(5);
  for (const name of ["Fabric", "Workbench", "Twin", "Runtime", "Spine Network"]) {
    const link = region.getByRole("link", { name, exact: true });
    await link.focus(); await expect(link).toBeFocused();
    await expect(link).toBeVisible();
  }
  await region.getByRole("link", { name: "Fabric", exact: true }).click();
  await expect(page).toHaveURL(/\/platform\/fabric$/);
});

test("reduced motion disables hero blur and skip link focuses content", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript(() => {
    const original = Element.prototype.animate; (window as any).__qaBlurDurations = [];
    Element.prototype.animate = function (frames, options) {
      if (JSON.stringify(frames).includes("blur(")) (window as any).__qaBlurDurations.push(typeof options === "number" ? options : options?.duration ?? 0);
      return original.call(this, frames, options);
    };
  });
  await page.goto("/product"); await expect(page.locator("h1")).toBeVisible(); await page.waitForTimeout(600);
  expect(await page.evaluate(() => (window as any).__qaBlurDurations.some((d: number) => d > 0))).toBe(false);
  await page.keyboard.press("Tab"); await page.keyboard.press("Enter"); await expect(page.locator("main#content")).toBeFocused();
});

test("public pages and all canonical domains pass automated WCAG A/AA checks", async ({ page }) => {
  test.setTimeout(180_000); await page.emulateMedia({ reducedMotion: "reduce" }); await page.setViewportSize({ width: 390, height: 900 });
  const routes = ["/", "/product", "/platform", "/pricing", "/contact", "/get-started", "/solutions", "/security", "/connections",
    ...LAUNCH_SOLUTIONS.map((domain) => `/solutions/${domain.id}?preview=1`)];
  for (const route of routes) {
    await page.goto(route);
    // Match the existing visual-suite adapter for axe/playwright Page type skew.
    // Both installed versions expose the runtime API used by AxeBuilder.
    const results = await new AxeBuilder({ page: page as never }).withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
    expect(results.violations, `${route}: ${JSON.stringify(results.violations.map((v) => ({ id: v.id, nodes: v.nodes.map((n) => n.target) })))}`).toEqual([]);
  }
});

test("evaluation keeps optional context and input through a failed submission", async ({ page }) => {
  let accepted = false;
  const payloads: Record<string, unknown>[] = [];
  await page.route("**/api/v1/public/contact", async (route) => {
    if (route.request().method() === "OPTIONS") return route.fulfill({ status: 204, headers: { "access-control-allow-origin": "*", "access-control-allow-headers": "content-type" } });
    payloads.push(route.request().postDataJSON());
    return route.fulfill({ status: accepted ? 201 : 503, headers: { "access-control-allow-origin": "*" }, json: accepted ? { success: true, id: "local-test" } : { error: "unavailable" } });
  });
  await page.goto("/contact?topic=evaluation&workflow=account-success");
  await expect(page.getByLabel("What would you like to evaluate?")).toHaveValue("Account Success");
  expect((await page.getByLabel("Your name", { exact: true }).boundingBox())!.y).toBeLessThan(500);
  await expect(page.getByLabel("Your role or responsibility")).toBeHidden();
  await page.getByText("Add more context", { exact: false }).focus();
  await page.keyboard.press("Enter");
  await page.getByLabel("Your role or responsibility").fill("Account lead");
  await page.getByLabel("Which tools or environments are involved?").fill("Example CRM");
  await page.getByLabel("Your name", { exact: true }).fill("Sample User");
  await page.getByLabel("Work email").fill("sample@example.com");
  await page.getByLabel("Company or organization").fill("Example workspace");
  await page.getByLabel("What decision or handoff would you like to improve?").fill("Prepare the next account review.");
  await page.getByRole("button", { name: "Request an evaluation" }).click();
  await expect(page.getByText("Your request could not be sent. Please try again.")).toBeVisible();
  await expect(page.getByLabel("Your name", { exact: true })).toHaveValue("Sample User");
  await expect(page.getByLabel("Your role or responsibility")).toHaveValue("Account lead");
  accepted = true;
  await page.getByRole("button", { name: "Request an evaluation" }).click();
  await expect(page).toHaveURL(/\/thank-you$/);
  expect(payloads).toHaveLength(2);
  expect(payloads[1]).toEqual(payloads[0]);
  expect(payloads[0].metadata).toMatchObject({ responsibility: "Account lead", environment: "Example CRM" });
});
