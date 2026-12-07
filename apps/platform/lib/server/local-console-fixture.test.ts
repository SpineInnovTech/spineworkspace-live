import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import {
  LOCAL_CONSOLE_FIXTURE_KID,
  allowFixtureProofSessionPost,
  mintLocalConsoleFixtureJwt,
  verifyLocalConsoleFixtureJwt,
} from "./local-console-fixture";

const BASE = "https://auth.example.test/neondb/auth";
const mintCli = fileURLToPath(new URL("../../../../scripts/mint-platform-console-fixture-jwt.mjs", import.meta.url));

function runMintCli(env: Record<string, string | undefined> = {}) {
  return spawnSync(process.execPath, [mintCli], { encoding: "utf8", env: { ...process.env, ...env } });
}

beforeEach(() => {
  vi.stubEnv("NODE_ENV", "development");
  vi.stubEnv("PLATFORM_CONSOLE_LOCAL_FIXTURE", "1");
  vi.stubEnv("PLATFORM_CONSOLE_FIXTURE_SECRET", "console-test-secret-0123456789");
  vi.stubEnv("IW_GATEWAY_URL", "http://127.0.0.1:8786");
  vi.stubEnv("NEON_AUTH_URL", BASE);
});

afterEach(() => vi.unstubAllEnvs());

describe("local console fixture JWT", () => {
  it("accepts the Playwright minter's token even when the session-cookie key differs", async () => {
    const mint = runMintCli({ IW_ONBOARDING_SECRET: "a-different-session-cookie-key" });
    expect(mint.status).toBe(0);
    await expect(verifyLocalConsoleFixtureJwt(mint.stdout.trim(), { NEON_AUTH_URL: BASE })).resolves.toMatchObject({
      sub: "principal-demo",
      tenantId: "tenant-demo",
    });
  });

  it.each([
    { NODE_ENV: "production" },
    { IW_GATEWAY_URL: "https://untrusted.example.test" },
    { PLATFORM_CONSOLE_LOCAL_FIXTURE: "0" },
    { PLATFORM_CONSOLE_FIXTURE_SECRET: "", IW_ONBOARDING_SECRET: "not-a-fixture-key-never-use" },
  ])("refuses to mint outside the explicit local boundary: %j", (env) => {
    const mint = runMintCli(env);
    expect(mint.status).toBe(1);
    expect(mint.stdout).toBe("");
  });

  it("mints and verifies a bounded HS256 session credential", async () => {
    const now = Math.floor(Date.now() / 1000);
    const token = await mintLocalConsoleFixtureJwt(BASE, { now, ttlSeconds: 600 });
    expect(token?.split(".")).toHaveLength(3);
    const claims = await verifyLocalConsoleFixtureJwt(token!, {
      NEON_AUTH_URL: BASE,
    });
    expect(claims).toMatchObject({
      sub: "principal-demo",
      tenantId: "tenant-demo",
      membershipTenantIds: ["tenant-demo"],
    });
  });

  it("rejects a token with the wrong kid", async () => {
    const now = Math.floor(Date.now() / 1000);
    const token = await mintLocalConsoleFixtureJwt(BASE, { now });
    expect(token).toBeTruthy();
    const [headerB64, payloadB64, sig] = token!.split(".");
    const header = JSON.parse(Buffer.from(headerB64.replace(/-/g, "+").replace(/_/g, "/"), "base64").toString());
    header.kid = "other";
    const badHeader = Buffer.from(JSON.stringify(header)).toString("base64url");
    const bad = `${badHeader}.${payloadB64}.${sig}`;
    expect(
      await verifyLocalConsoleFixtureJwt(bad, { NEON_AUTH_URL: BASE }),
    ).toBeNull();
  });

  it("is disabled outside development fixture mode", async () => {
    vi.stubEnv("PLATFORM_CONSOLE_LOCAL_FIXTURE", "0");
    expect(await mintLocalConsoleFixtureJwt(BASE)).toBeNull();
  });

  it("uses a stable fixture kid for operators", () => {
    expect(LOCAL_CONSOLE_FIXTURE_KID).toContain("platform-local-fixture");
  });

  it("allows loopback fixture session posts without browser Origin", () => {
    const request = new Request("http://127.0.0.1:3002/api/v1/auth/session", {
      method: "POST",
      headers: { "sec-fetch-site": "cross-site" },
    });
    expect(allowFixtureProofSessionPost(request)).toBe(true);
  });
  it("never signs with the production session secret", async () => {
    vi.stubEnv("PLATFORM_CONSOLE_FIXTURE_SECRET", "");
    vi.stubEnv("IW_ONBOARDING_SECRET", "production-session-secret-0123456789");
    const now = Math.floor(Date.now() / 1000);
    expect(await mintLocalConsoleFixtureJwt(BASE, { now, ttlSeconds: 600 })).toBeNull();
  });
});
