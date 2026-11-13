import { defineConfig } from "@playwright/test";

const port = Number(process.env.MARKETING_PORT ?? 5127);
if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error("MARKETING_PORT must be an integer between 1 and 65535");
}

const baseURL = process.env.MARKETING_BASE_URL ?? `http://127.0.0.1:${port}`;

export default defineConfig({
  testDir: "./tests",
  testMatch: "*.spec.ts",
  outputDir: ".next/test-results/marketing",
  workers: 1,
  retries: 0,
  timeout: 30_000,
  reporter: "list",
  use: {
    baseURL,
    browserName: "chromium",
    channel: process.env.PLAYWRIGHT_CHANNEL,
    launchOptions: { executablePath: process.env.PLAYWRIGHT_EXECUTABLE_PATH },
    screenshot: "only-on-failure",
    trace: "retain-on-failure",
  },
  webServer: process.env.MARKETING_BASE_URL
    ? undefined
    : {
        command: `pnpm exec next dev --webpack --hostname 127.0.0.1 --port ${port}`,
        url: baseURL,
        reuseExistingServer: !process.env.CI,
        timeout: 120_000,
      },
});
