import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./suites",
  timeout: 60_000,
  retries: 0, // RC1 = zero flaky tolerance
  use: {
    baseURL: process.env.BASE_URL || "http://localhost:3000",
    extraHTTPHeaders: {
      "Content-Type": "application/json",
    },
  },
  projects: [
    { name: "api", testMatch: /.*\.api\.ts/ },
    { name: "ui", testMatch: /.*\.ui\.ts/, use: { browserName: "chromium" } },
  ],
  webServer: {
    command: "pnpm --filter @integratewise/web start",
    url: "http://localhost:3000",
    reuseExistingServer: true,
    timeout: 60 * 1000,
  },
});
