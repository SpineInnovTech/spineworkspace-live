import { defineConfig } from "@playwright/test";

const fixtureEnv = {
  PLAYWRIGHT_REPO_ROOT: process.cwd(),
  IW_MOCK_GATEWAY_FORCE_RESTART: "1",
  IW_GATEWAY_URL: "http://127.0.0.1:8786",
  GATEWAY_URL: "http://127.0.0.1:8786",
  NEXT_PUBLIC_IW_API_URL: "http://127.0.0.1:8786",
  NEXT_PUBLIC_GATEWAY_URL: "http://127.0.0.1:8786",
  MOCK_GATEWAY_CONSOLE_JWT: "1",
  IW_ONBOARDING_SECRET: "console-dev-session-secret-32chars-min",
  PLATFORM_CONSOLE_FIXTURE_SECRET: process.env.PLATFORM_CONSOLE_FIXTURE_SECRET ?? "console-dev-fixture-secret-32chars-min",
  PLATFORM_CONSOLE_LOCAL_FIXTURE: "1",
  NEON_AUTH_URL:
    process.env.NEON_AUTH_URL ??
    "https://ep-aged-tooth-awmhna1n.neonauth.c-12.us-east-1.aws.neon.tech/neondb/auth",
  NEXT_PUBLIC_NEON_AUTH_URL:
    process.env.NEXT_PUBLIC_NEON_AUTH_URL ??
    process.env.NEON_AUTH_URL ??
    "https://ep-aged-tooth-awmhna1n.neonauth.c-12.us-east-1.aws.neon.tech/neondb/auth",
};

const webServer = [
  {
    command: "bash ../../.cursor/cloud-agent-start.sh",
    url: "http://127.0.0.1:8786/health",
    reuseExistingServer: !process.env.CI,
    timeout: 60 * 1000,
    env: fixtureEnv,
  },
  {
    command: "bash ../../scripts/platform-console-dev-server.sh",
    url: "http://127.0.0.1:3002/login",
    reuseExistingServer: !process.env.CI,
    timeout: 240 * 1000,
    env: fixtureEnv,
  },
];

if (process.env.PLAYWRIGHT_MARKETING_ENTRY === "1") {
  webServer.push({
    command: "corepack pnpm --dir apps/marketing exec next dev --webpack --hostname 127.0.0.1 --port 5127",
    cwd: process.cwd(),
    url: "http://127.0.0.1:5127/",
    reuseExistingServer: false,
    timeout: 120_000,
    env: { ...fixtureEnv, NEXT_PUBLIC_PLATFORM_ORIGIN: "http://127.0.0.1:3002" },
  });
}

for (const [key, value] of Object.entries(fixtureEnv)) {
  if (value !== undefined && process.env[key] === undefined) process.env[key] = value;
}

export default defineConfig({
  globalSetup: require.resolve("./platform-console-global-setup.ts"),
  testDir: "./suites",
  timeout: 90_000,
  retries: 0,
  use: {
    baseURL: process.env.PLATFORM_BASE_URL || "http://127.0.0.1:3002",
    launchOptions: { executablePath: process.env.PLAYWRIGHT_EXECUTABLE_PATH },
  },
  projects: [{ name: "platform-ui", testMatch: /15-platform-console-local-proofs\.ui\.ts/, use: { browserName: "chromium" } }],
  webServer,
});
