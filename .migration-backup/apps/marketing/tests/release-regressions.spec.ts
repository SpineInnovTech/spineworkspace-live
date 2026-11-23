import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { LAUNCH_SOLUTIONS } from "../lib/launch-solutions";
import { isSolutionActive } from "../lib/solution-availability";
import { SITE_LINKS } from "../lib/site-links";

for (const domain of LAUNCH_SOLUTIONS) {
  test(`${domain.id}: actual host shows the correct availability and entry`, async ({ page, baseURL }) => {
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
    const active = isSolutionActive(domain.id);
    const grid = page.getByRole("list", { name: active ? "Included workbench views" : "Planned workbench views" });
    await expect(grid).toHaveCSS("display", "grid");
    expect(await grid.evaluate((e) => getComputedStyle(e).gridTemplateColumns.split(" ").length)).toBeGreaterThan(1);
    await expect(grid.locator("li").first()).toHaveCSS("border-top-width", "1px");
    await expect(page.locator('a[href^="/"]')).toHaveCount(0);
    await expect(page.locator("#pricing")).toHaveCount(0);
    await expect(page.getByText(/99\.9%|SAML SSO|SCIM/)).toHaveCount(0);
    if (!active) {
      await expect(page).toHaveTitle(/Coming soon/);
      await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", /coming soon.*join the waitlist/);
      await expect(page.getByText(`${domain.navLabel} · Coming soon`, { exact: true })).toBeVisible();
      await expect(page.getByRole("form", { name: `${domain.navLabel} waitlist` })).toBeVisible();
      await expect(page.locator("#features")).toHaveCount(0);
      await expect(page.locator(`a[href^="${SITE_LINKS.app}/signup"]`)).toHaveCount(0);
      await expect(page.locator(`header a[href="${SITE_LINKS.app}/login"]`).first()).toBeVisible();
      await page.setViewportSize({ width: 390, height: 844 });
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      return;
    }
    for (const action of ["login", "signup"]) {
      const href = await page.locator(`a[href^="${SITE_LINKS.app}/${action}?"]`).first().getAttribute("href");
      const auth = new URL(href!);
      expect(auth.searchParams.get("entry_domain")).toBe("account-success");
      expect(auth.searchParams.get("next")).toBe("/workspace/work/account-success/dashboard");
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

for (const [domain, formName, button, topic] of [
  ["account-success", "Account Success design partner application", "Apply as a design partner", "Design partner: Account Success"],
  ["sales", "Sales waitlist", "Join the waitlist", "Waitlist: Sales"],
]) {
  test(`${domain}: interest form preserves input on failure and confirms only accepted requests`, async ({ page }) => {
    let accepted = false;
    const payloads: Record<string, unknown>[] = [];
    await page.route("**/api/v1/public/contact", async (route) => {
      if (route.request().method() === "OPTIONS") return route.fulfill({ status: 204, headers: { "access-control-allow-origin": "*", "access-control-allow-headers": "content-type" } });
      payloads.push(route.request().postDataJSON());
      await new Promise((resolve) => setTimeout(resolve, 100));
      return route.fulfill({ status: accepted ? 201 : 503, headers: { "access-control-allow-origin": "*" }, json: accepted ? { success: true, id: "local-test" } : { error: "unavailable" } });
    });
    await page.goto(`/solutions/${domain}?preview=1`);
    const form = page.getByRole("form", { name: formName });
    await form.getByLabel("Name", { exact: true }).fill("Sample User");
    await form.getByLabel("Email", { exact: true }).fill("sample@example.invalid");
    await form.getByRole("button", { name: button }).click();
    await expect(form.getByRole("alert")).toBeVisible();
    await expect(form.getByRole("status")).toHaveCount(0);
    await expect(form.getByLabel("Email", { exact: true })).toHaveValue("sample@example.invalid");
    accepted = true;
    await form.getByRole("button", { name: button }).focus();
    await page.keyboard.press("Enter");
    await expect(form.getByRole("status")).toBeVisible();
    await expect(form.getByRole("button")).toBeDisabled();
    expect(payloads).toHaveLength(2);
    expect(payloads[1]).toEqual(payloads[0]);
    expect(payloads[0].metadata).toMatchObject({ topic });
  });
}

test("generic entry offers Account Success signup and fifteen explicit waitlists", async ({ page }) => {
  await page.goto("/get-started");
  const choices = page.getByRole("region", { name: "Choose your workspace" });
  await expect(choices.getByRole("link", { name: /Coming soon/ })).toHaveCount(15);
  const active = choices.getByRole("link", { name: /Account Success Available for design partners/ });
  const target = new URL((await active.getAttribute("href"))!);
  expect(target.searchParams.get("entry_domain")).toBe("account-success");
  for (const link of await choices.getByRole("link", { name: /Coming soon/ }).all()) {
    expect(new URL((await link.getAttribute("href"))!).hash).toBe("#waitlist");
  }
});

test("platform navigation has one usable link per destination", async ({ page }) => {
  await page.goto("/");
  const region = page.getByRole("navigation", { name: "Parts of the workspace" });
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
