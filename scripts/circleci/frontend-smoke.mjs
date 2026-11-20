import { chromium } from "@playwright/test";
import { experimental_readRawConfig } from "wrangler";
import { solutionDoors, assertDomainAuth, assertDomainRedirect, assertNeonAuthSurface } from "./frontend-smoke-contract.mjs";
import { publicEntryFailure } from "./frontend-entry.mjs";
import { verifyAuthLayout } from "./frontend-auth-layout.mjs";
import { isSolutionActive } from "../../apps/marketing/lib/solution-availability.ts";

const target = process.argv[2];
const environment = process.argv[3] || "test";
if (!["--preflight", "web", "marketing", "platform"].includes(target) || !["test", "prod"].includes(environment))
  throw new Error("Expected --preflight|web|marketing|platform [test|prod]");
const app = `https://app.${environment === "test" ? "test." : ""}spineworkspace.com`;
const apex = environment === "test" ? "https://marketing-site.test.spineworkspace.com" : "https://spineworkspace.com";
const browser = await chromium.launch(process.env.PLAYWRIGHT_EXECUTABLE_PATH
  ? { executablePath: process.env.PLAYWRIGHT_EXECUTABLE_PATH } : {});
try {
  if (target !== "--preflight") {
    const page = await browser.newPage();
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    async function visit(url) {
      const response = await page.goto(url, { waitUntil: "domcontentloaded", timeout: 30000 });
      const failure = publicEntryFailure(url, response?.status() ?? null, page.url());
      if (failure) throw new Error(failure);
      await page.locator("h1").waitFor({ timeout: 15000 });
    }
    if (target === "web") {
      await visit(`${app}/login`);
      if (await page.getByRole("heading", { name: "Sign-in is temporarily unavailable", exact: true }).count())
        throw new Error("Identity is unavailable");
      await page.getByRole("heading", { name: "Sign in to your workspace", exact: true }).waitFor({ timeout: 15000 });
      await page.locator('[data-auth-provider="neon"]').waitFor({ state: "attached", timeout: 15000 });
      assertNeonAuthSurface(
        await page.locator('[data-auth-provider="neon"]').count(),
        await page.locator('descope-wc, script[src*="descope" i], iframe[src*="descope" i], [data-auth-provider="descope"]').count(),
      );
      await verifyAuthLayout(page);
      await visit(`${app}/signup`);
      await page.getByRole("button", { name: "Create account", exact: true }).waitFor();
      await verifyAuthLayout(page);
      const signin = new URL(await page.getByRole("link", { name: "Sign in", exact: true }).getAttribute("href"), app);
      if (signin.searchParams.get("entry_domain") || signin.searchParams.get("next") !== "/workspace/my-work")
        throw new Error("Generic signup unexpectedly selected a solution");
      const setup = "/workspace/setup?next=%2Fworkspace%2Fwork%2Faccount-success%2Fdashboard";
      await visit(`${app}${setup}`);
      const guarded = new URL(page.url());
      if (guarded.pathname !== "/login" || guarded.searchParams.get("next") !== setup)
        throw new Error("Guided setup did not preserve its authenticated entry boundary");
    } else if (target === "platform") {
      // ADR-2026-11-20-01: the Console signs administrators in on its own host.
      const consoleOrigin = process.env.PLATFORM_SMOKE_ORIGIN
        || `https://platform.${environment === "test" ? "test." : ""}spineworkspace.com`;
      for (const path of ["/overview", "/integrate", "/integrate/marketplace", "/control"]) {
        const response = await page.goto(`${consoleOrigin}${path}`, { waitUntil: "domcontentloaded", timeout: 30000 });
        const failure = publicEntryFailure(`${consoleOrigin}${path}`, response?.status() ?? null, page.url());
        if (failure) throw new Error(failure);
        await page.waitForURL((url) => url.pathname === "/login", { timeout: 15000 });
        const landed = new URL(page.url());
        if (landed.origin !== new URL(consoleOrigin).origin || landed.searchParams.get("next") !== path)
          throw new Error("Console entry did not keep the requested page on its own sign-in");
        await page.getByRole("heading", { name: "Welcome back", exact: true }).waitFor({ timeout: 15000 });
        if (await page.getByText(/Sign-in isn.t configured/).count()) throw new Error("Console sign-in is not configured");
        await page.locator('input[type="email"]').waitFor();
        await page.locator('input[type="password"]').waitFor();
      }
      const denied = await page.request.get(`${consoleOrigin}/api/v1/integration-manager/providers`);
      if (denied.status() !== 401) throw new Error("Platform integration API is not protected");
      const session = await page.request.get(`${consoleOrigin}/api/v1/auth/session`);
      if (session.status() !== 401) throw new Error("Console session API reported a session without sign-in");
    } else {
      await visit(apex);
      if (environment === "prod") await visit("https://www.spineworkspace.com");
      const { rawConfig } = experimental_readRawConfig({ config: "apps/marketing/wrangler.jsonc" });
      for (const { pattern, host, entry } of solutionDoors(rawConfig.env.prod)) {
        const url = environment === "prod" ? `https://${pattern}/`
          : `${apex}/solutions/${entry.publicSolutionSlug}?preview=1`;
        await visit(url);
        await page.locator("#workbench").waitFor();
        if (!isSolutionActive(host)) {
          if (!(await page.title()).includes("Coming soon")) throw new Error(`Coming-soon door ${host} has stale launch metadata`);
          await page.getByText(/Coming soon/, { exact: false }).first().waitFor();
          await page.getByRole("form", { name: /waitlist$/ }).waitFor();
          if (await page.locator("#pricing, #features").count()) throw new Error(`Coming-soon door ${host} advertises an active release`);
          console.log(JSON.stringify({ target, environment, domain: host, status: "coming_soon_entry_verified", authenticated_journey: false }));
          continue;
        }
        for (const action of ["login", "signup"]) {
          const link = page.locator(`a[href^="${app}/${action}?"]`).first();
          await link.waitFor({ timeout: 15000 });
          assertDomainAuth(await link.getAttribute("href"), app, action, host, entry);
          if (environment === "prod") {
            const redirect = await page.request.get(`https://${pattern}/${action}`, {
              maxRedirects: 0, timeout: 30000,
            });
            assertDomainRedirect(redirect.status(), redirect.headers().location, app, action, host, entry);
          }
        }
        console.log(JSON.stringify({ target, environment, domain: host, status: "rendered_entry_verified", authenticated_journey: false }));
      }
    }
    if (errors.length) throw new Error(`Frontend has ${errors.length} browser exceptions: ${errors.join("; ")}`);
    console.log(JSON.stringify({ target, environment, status: "rendered_entry_verified", authenticated_journey: false }));
  }
} finally {
  await browser.close();
}
