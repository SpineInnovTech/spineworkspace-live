import { defineConfig } from "@playwright/test";

const governedPlaywright = process.env.PLAYWRIGHT_GOVERNED === "1";

const webServer = [
  {
    command: "bash ../../.cursor/cloud-agent-start.sh",
    url: "http://127.0.0.1:8786/health",
    reuseExistingServer: true,
    timeout: 60 * 1000,
    env: governedPlaywright
      ? {
          IW_GOVERNED_GATEWAY_URL: "http://127.0.0.1:8789",
          GOVERNED_PLAYWRIGHT_GATEWAY_URL: "http://127.0.0.1:8789",
        }
      : undefined,
  },
  ...(governedPlaywright
    ? [
        {
          command: "bash ../../scripts/start-governed-playwright-gateway.sh",
          url: "http://127.0.0.1:8789/health",
          reuseExistingServer: true,
          timeout: 120 * 1000,
        },
      ]
    : []),
  {
    command:
      "APPROVAL_SIGNING_SECRET=dev-approval-signing-secret-local-min-32-chars ENABLE_LOCAL_GOVERNANCE_FALLBACK=true IW_GATEWAY_URL=http://127.0.0.1:8786 NEXT_PUBLIC_IW_API_URL=http://127.0.0.1:8786 pnpm --filter @spineworkspace/web dev",
    url: "http://localhost:3000",
    reuseExistingServer: true,
    timeout: 120 * 1000,
    env: {
      APPROVAL_SIGNING_SECRET: "dev-approval-signing-secret-local-min-32-chars",
      ENABLE_LOCAL_GOVERNANCE_FALLBACK: "true",
      IW_GATEWAY_URL: "http://127.0.0.1:8786",
      NEXT_PUBLIC_IW_API_URL: "http://127.0.0.1:8786",
      // Keep local browser acceptance isolated from ambient deployment credentials.
      // Empty strings also prevent Next from loading these values from local env files.
      CLOUDFLARE_API_TOKEN: "",
      CLOUDFLARE_D1_API_TOKEN: "",
      DATABASE_URL: "",
      DATABASE_URL_UNPOOLED: "",
      NEON_CZ_TEST_DATABASE_URL: "",
      GOVERN_SERVICE_SECRET: "",
      PIPELINE_SERVICE_SECRET: "",
    },
  },
];

export default defineConfig({
  testDir: "./suites",
  timeout: 60_000,
  retries: 0, // RC1 = zero flaky tolerance
  use: {
    baseURL: process.env.BASE_URL || "http://localhost:3000",
    launchOptions: { executablePath: process.env.PLAYWRIGHT_EXECUTABLE_PATH },
    extraHTTPHeaders: {
      "Content-Type": "application/json",
    },
  },
  projects: [
    { name: "api", testMatch: /.*\.api\.ts/ },
    { name: "ui", testMatch: /.*\.ui\.ts/, use: { browserName: "chromium" } },
  ],
  webServer,
});
