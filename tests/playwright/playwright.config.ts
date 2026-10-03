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
    command:
      "IW_GATEWAY_URL=http://127.0.0.1:8786 NEXT_PUBLIC_IW_API_URL=http://127.0.0.1:8786 pnpm --filter @spineworkspace/web dev",
    url: "http://localhost:3000",
    reuseExistingServer: true,
    timeout: 120 * 1000,
  },
});
