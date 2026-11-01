import { afterEach, describe, expect, it, vi } from "vitest";
import { resolveNeonConnectionString } from "./authority-store";

const SPINE = "postgres://spine.example/neondb";
const CZ = "postgres://cz.example/neondb";
const AUTH_INTEGRATION = "postgres://auth-integration.example/neondb";

function setEnv(env: Record<string, string | undefined>) {
  for (const key of [
    "VERCEL",
    "VERCEL_ENV",
    "ENVIRONMENT",
    "SPINE_DATABASE_URL",
    "NEON_CZ_TEST_DATABASE_URL",
    "DATABASE_URL",
    "DATABASE_URL_UNPOOLED",
  ]) {
    vi.stubEnv(key, env[key] ?? "");
  }
}

describe("resolveNeonConnectionString", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("prefers SPINE_DATABASE_URL over every other source", () => {
    setEnv({ SPINE_DATABASE_URL: SPINE, NEON_CZ_TEST_DATABASE_URL: CZ, DATABASE_URL: AUTH_INTEGRATION });
    expect(resolveNeonConnectionString()).toBe(SPINE);
  });

  it("uses DATABASE_URL on Cloudflare, where it is the spine database secret", () => {
    setEnv({ DATABASE_URL: SPINE });
    expect(resolveNeonConnectionString()).toBe(SPINE);
  });

  it("ignores the Neon integration DATABASE_URL on Vercel", () => {
    setEnv({ VERCEL: "1", DATABASE_URL: AUTH_INTEGRATION, DATABASE_URL_UNPOOLED: AUTH_INTEGRATION });
    expect(resolveNeonConnectionString()).toBeNull();
  });

  it("still honours explicit spine sources on Vercel", () => {
    setEnv({ VERCEL: "1", NEON_CZ_TEST_DATABASE_URL: CZ, DATABASE_URL: AUTH_INTEGRATION });
    expect(resolveNeonConnectionString()).toBe(CZ);
  });

  it("never uses the CZ test database in a Vercel production deployment", () => {
    setEnv({ VERCEL: "1", VERCEL_ENV: "production", NEON_CZ_TEST_DATABASE_URL: CZ });
    expect(resolveNeonConnectionString()).toBeNull();
  });

  it("falls through to the spine secret instead of the CZ test database on Cloudflare production", () => {
    setEnv({ ENVIRONMENT: "production", NEON_CZ_TEST_DATABASE_URL: CZ, DATABASE_URL: SPINE });
    expect(resolveNeonConnectionString()).toBe(SPINE);
  });

  it("treats ENVIRONMENT=prod as production and keeps the CZ test database for dev", () => {
    setEnv({ ENVIRONMENT: "prod", NEON_CZ_TEST_DATABASE_URL: CZ });
    expect(resolveNeonConnectionString()).toBeNull();
    setEnv({ ENVIRONMENT: "dev", NEON_CZ_TEST_DATABASE_URL: CZ });
    expect(resolveNeonConnectionString()).toBe(CZ);
  });
});
