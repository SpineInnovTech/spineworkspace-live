import { chromium } from "@playwright/test";
import { experimental_readRawConfig } from "wrangler";
import { solutionDoors, assertDomainAuth } from "./frontend-smoke-contract.mjs";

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
    async function waitForEdgeOrigin(url, maxAttempts = 15, delayMs = 3000) {
      const targetOrigin = new URL(url).origin;
      for (let attempt = 1; attempt <= maxAttempts; attempt++) {
        try {
          const probe = await fetch(url, {
            redirect: "manual",
            signal: AbortSignal.timeout(10000),
          });
          if (probe.status === 200) return;
          const location = probe.headers.get("location");
          const isStaleOriginRedirect =
            Boolean(location) && new URL(location, url).origin !== targetOrigin;
          const isEdgePropagating =
            isStaleOriginRedirect
            || [404, 502, 503, 504, 521, 522, 523, 524, 525, 526, 530].includes(probe.status);
          if (!isEdgePropagating || attempt === maxAttempts) return;
        } catch {
          if (attempt === maxAttempts) return;
        }
        await new Promise(resolveDelay => setTimeout(resolveDelay, delayMs));
      }
    }
    async function visit(url) {
      await waitForEdgeOrigin(url);
      const response = await page.goto(url, { waitUntil: "domcontentloaded", timeout: 30000 });
      if (response?.status() !== 200 || new URL(page.url()).origin !== new URL(url).origin)
        throw new Error("Unexpected frontend response or environment redirect");
      await page.locator("h1").waitFor({ timeout: 15000 });
    }
    if (target === "web") {
      await visit(`${app}/login`);
      if (await page.getByRole("heading", { name: "Sign-in is temporarily unavailable", exact: true }).count())
        throw new Error("Identity is unavailable");
      await page.getByRole("heading", { name: "Sign in to your workspace", exact: true }).waitFor({ timeout: 15000 });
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
        }
        console.log(JSON.stringify({ target, environment, domain: host, status: "rendered_entry_verified", authenticated_journey: false }));
      }
    }
    if (errors.length) throw new Error(`Frontend has ${errors.length} browser exceptions`);
    console.log(JSON.stringify({ target, environment, status: "rendered_entry_verified", authenticated_journey: false }));
  }
} finally {
  await browser.close();
}
