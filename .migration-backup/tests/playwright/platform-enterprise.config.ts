import { defineConfig } from "@playwright/test";

const root = process.cwd();
const platform = "http://127.0.0.1:3012";
const gateway = "http://127.0.0.1:18786";
const fixture = {
  PLAYWRIGHT_REPO_ROOT: root,
  IW_MOCK_GATEWAY_PORT: "18786",
  IW_GATEWAY_URL: gateway,
  GATEWAY_URL: gateway,
  NEXT_PUBLIC_GATEWAY_URL: gateway,
  NEXT_PUBLIC_IW_API_URL: gateway,
  MOCK_GATEWAY_CONSOLE_JWT: "1",
  NEON_AUTH_URL: "https://one-auth.example.test/auth",
  NEXT_PUBLIC_NEON_AUTH_URL: "https://one-auth.example.test/auth",
  PLATFORM_CONSOLE_LOCAL_FIXTURE: "1",
  PLATFORM_CONSOLE_FIXTURE_SECRET: "console-dev-fixture-secret-32chars-min",
  IW_ONBOARDING_SECRET: "console-dev-session-secret-32chars-min",
};

Object.assign(process.env, fixture);

export default defineConfig({
  testDir: "./suites",
  testMatch: /16-platform-enterprise-ia\.ui\.ts/,
  timeout: 120_000,
  workers: 1,
  use: {
    baseURL: platform,
    browserName: "chromium",
    launchOptions: { executablePath: process.env.PLAYWRIGHT_EXECUTABLE_PATH },
    trace: "retain-on-failure",
  },
  webServer: [
    { command: "node .cursor/mock-gateway.mjs", url: `${gateway}/health`, cwd: root, env: fixture },
    {
      command:
        "corepack pnpm --dir apps/platform exec next dev --webpack --hostname 127.0.0.1 --port 3012",
      url: `${platform}/login`,
      cwd: root,
      env: fixture,
      timeout: 240_000,
    },
  ],
});
