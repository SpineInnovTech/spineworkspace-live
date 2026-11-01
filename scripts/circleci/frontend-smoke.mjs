import { chromium } from "@playwright/test";
import { experimental_readRawConfig } from "wrangler";
import { solutionDoors, assertDomainAuth, assertDomainRedirect, assertNeonAuthSurface } from "./frontend-smoke-contract.mjs";
import { publicEntryFailure } from "./frontend-entry.mjs";

const target = process.argv[2];
const environment = process.argv[3] || "test";
if (!["--preflight", "web", "marketing"].includes(target) || !["test", "prod"].includes(environment))
  throw new Error("Expected --preflight|web|marketing [test|prod]");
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
    } else {
      await visit(apex);
      if (environment === "prod") await visit("https://www.spineworkspace.com");
      const { rawConfig } = experimental_readRawConfig({ config: "apps/marketing/wrangler.jsonc" });
      for (const { pattern, host, entry } of solutionDoors(rawConfig.env.prod)) {
        const url = environment === "prod" ? `https://${pattern}/`
          : `${apex}/solutions/${entry.publicSolutionSlug}?preview=1`;
        await visit(url);
        await page.locator("#workbench").waitFor();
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
