import { fileURLToPath } from "node:url";
import { defineConfig, devices } from "@playwright/test";

/**
 * Playwright config for the visual QA suite.
 *
 * Captures screenshots at 4 breakpoints for each Workbench surface and Account
 * state, and asserts the Workbench Visual Contract DOM invariants. Separate
 * from the behavioral tests/playwright config — this suite produces artifacts
 * (screenshots) that are consumed by the vision-review runner.
 *
 * Usage:
 *   npx playwright test --config=tests/visual/playwright.config.ts
 */
export default defineConfig({
  testDir: ".",
  testMatch: /.*\.ui\.ts$/,
  timeout: 60_000,
  retries: 0,
  // The release gate (release-gate.mjs) reads last-run.json to verify which
  // checks actually passed rather than treating them as pending.
  reporter: [
    ["list"],
    ["json", { outputFile: fileURLToPath(new URL("./reports/last-run.json", import.meta.url)) }],
  ],
  expect: {
    // Visual regression threshold (pixel diff). Tightened for release gates.
    toHaveScreenshot: { maxDiffPixelRatio: 0.01 },
  },
  use: {
    baseURL: process.env.BASE_URL || "http://localhost:3000",
    channel: "chrome",
    extraHTTPHeaders: {
      "x-workbench-qa": "true",
    },
    screenshot: "on",
    trace: "retain-on-failure",
  },
  projects: [
    {
      name: "desktop",
      use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } },
    },
    {
      name: "laptop",
      use: { ...devices["Desktop Chrome"], viewport: { width: 1280, height: 800 } },
    },
    {
      name: "tablet",
      use: { ...devices["Desktop Chrome"], viewport: { width: 1024, height: 768 } },
    },
    {
      name: "mobile",
      use: { ...devices["Pixel 5"], viewport: { width: 390, height: 844 } },
    },
  ],
  webServer: {
    command: "pnpm --filter @spineworkspace/web dev",
    url: "http://localhost:3000",
    reuseExistingServer: true,
    timeout: 120 * 1000,
  },
  outputDir: "./test-results",
});
