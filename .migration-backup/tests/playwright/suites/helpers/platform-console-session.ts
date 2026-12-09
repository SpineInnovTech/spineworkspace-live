import { execFileSync } from "node:child_process";
import type { BrowserContext, Page } from "@playwright/test";

function fixtureOrigin(baseURL: string): string {
  const url = new URL(baseURL);
  if (!["http:", "https:"].includes(url.protocol) || !["127.0.0.1", "localhost"].includes(url.hostname)) {
    throw new Error("Console fixture credentials cannot be sent outside loopback");
  }
  return url.origin;
}

function mintFixtureJwt(): string {
  const cwd = process.env.PLAYWRIGHT_REPO_ROOT || process.cwd();
  return execFileSync("node", ["scripts/mint-platform-console-fixture-jwt.mjs"], {
    encoding: "utf8",
    cwd,
    env: process.env,
  }).trim();
}

export async function openConsoleFixtureSession(
  page: Page,
  options: { baseURL?: string; path?: string } = {},
): Promise<void> {
  const baseURL = options.baseURL ?? "http://127.0.0.1:3002";
  const origin = fixtureOrigin(baseURL);
  const credential = mintFixtureJwt();
  await page.goto(`${baseURL}/login`, { waitUntil: "domcontentloaded" });
  const response = await page.request.post(`${origin}/api/v1/auth/session`, {
    maxRedirects: 0,
    headers: {
      origin,
      referer: `${origin}/login`,
      "content-type": "application/json",
      "sec-fetch-site": "same-origin",
      "sec-fetch-mode": "cors",
    },
    data: { credential },
  });
  if (!response.ok()) {
    throw new Error(`Console fixture sign-in failed: ${response.status()} ${await response.text()}`);
  }
  if (options.path) await page.goto(`${baseURL}${options.path}`, { waitUntil: "domcontentloaded" });
}

export async function openConsoleFixtureSessionOnContext(context: BrowserContext, baseURL = "http://127.0.0.1:3002") {
  const origin = fixtureOrigin(baseURL);
  const credential = mintFixtureJwt();
  const response = await context.request.post(`${origin}/api/v1/auth/session`, {
    maxRedirects: 0,
    headers: { origin, "content-type": "application/json" },
    data: { credential },
  });
  if (!response.ok()) {
    throw new Error(`Console fixture sign-in failed: ${response.status()} ${await response.text()}`);
  }
}
