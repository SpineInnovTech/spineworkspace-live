#!/usr/bin/env node
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import path from "node:path";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const gatewayUrl = "http://127.0.0.1:8786";
const platformUrl = process.env.PLATFORM_BASE_URL || "http://127.0.0.1:3002";

const fixtureEnv = {
  ...process.env,
  IW_GATEWAY_URL: gatewayUrl,
  GATEWAY_URL: gatewayUrl,
  MOCK_GATEWAY_CONSOLE_JWT: "1",
  IW_ONBOARDING_SECRET: process.env.IW_ONBOARDING_SECRET || "console-dev-fixture-secret-32chars-min",
  PLATFORM_CONSOLE_LOCAL_FIXTURE: "1",
  NEON_AUTH_URL:
    process.env.NEON_AUTH_URL ??
    "https://ep-aged-tooth-awmhna1n.neonauth.c-12.us-east-1.aws.neon.tech/neondb/auth",
  NEXT_PUBLIC_NEON_AUTH_URL:
    process.env.NEXT_PUBLIC_NEON_AUTH_URL ??
    process.env.NEON_AUTH_URL ??
    "https://ep-aged-tooth-awmhna1n.neonauth.c-12.us-east-1.aws.neon.tech/neondb/auth",
};

function curlOk(url) {
  return spawnSync("curl", ["-sf", url], { encoding: "utf8" }).status === 0;
}

if (!curlOk(`${gatewayUrl}/health`)) {
  spawnSync("bash", [path.join(repoRoot, ".cursor/cloud-agent-start.sh")], {
    cwd: repoRoot,
    env: fixtureEnv,
    stdio: "inherit",
  });
}
if (!curlOk(`${gatewayUrl}/health`)) {
  console.error(`FAIL platform-console-local: mock gateway not reachable at ${gatewayUrl}`);
  process.exit(1);
}
if (!curlOk(platformUrl)) {
  console.warn(
    `WARN platform-console-local: Console not reachable at ${platformUrl}; start with bash .cursor/cloud-agent-platform-dev.sh`,
  );
  console.log("OK platform-console-local: mock gateway only (browser suite needs :3002)");
  process.exit(0);
}

const vitest = spawnSync(
  "pnpm",
  ["--filter", "./apps/platform", "exec", "vitest", "run", "lib/server/local-console-fixture.test.ts"],
  { cwd: repoRoot, env: fixtureEnv, stdio: "inherit" },
);
if (vitest.status !== 0) process.exit(vitest.status ?? 1);

const playwright = spawnSync(
  "pnpm",
  ["exec", "playwright", "test", "--config", "tests/playwright/platform-console.config.ts"],
  { cwd: repoRoot, env: fixtureEnv, stdio: "inherit" },
);
if (playwright.status !== 0) process.exit(playwright.status ?? 1);

console.log(`OK platform-console-local: fixture JWT + Playwright against ${platformUrl}`);