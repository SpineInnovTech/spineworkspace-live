import { afterEach, describe, expect, it } from "vitest";

import {
  DEMO_CREDENTIALS,
  isDemoRouteAllowed,
  isDemoSession,
  isMockAuthEnabled,
} from "./mock-auth";

/**
 * Regression tests for the mock-authentication bypass (P0-1).
 *
 * Requirement: production must never permit authentication or authorization
 * bypass through mock or demonstration code. Mock auth is disabled by default,
 * unavailable in production, and restricted to explicitly authorized test
 * environments.
 */

const ORIGINAL_NODE_ENV = process.env.NODE_ENV;
const ORIGINAL_DEMO_FLAG = process.env.DEMO_AUTH_ENABLED;

function setEnv(nodeEnv: string | undefined, demoFlag: string | undefined) {
  if (nodeEnv === undefined) delete process.env.NODE_ENV;
  else process.env.NODE_ENV = nodeEnv;
  if (demoFlag === undefined) delete process.env.DEMO_AUTH_ENABLED;
  else process.env.DEMO_AUTH_ENABLED = demoFlag;
}

afterEach(() => {
  setEnv(ORIGINAL_NODE_ENV, ORIGINAL_DEMO_FLAG);
});

describe("isMockAuthEnabled — fail-closed gate", () => {
  it("is disabled in production even when the demo flag is set", () => {
    setEnv("production", "true");
    expect(isMockAuthEnabled()).toBe(false);
  });

  it("is disabled by default (no explicit opt-in)", () => {
    setEnv("development", undefined);
    expect(isMockAuthEnabled()).toBe(false);

    setEnv("test", undefined);
    expect(isMockAuthEnabled()).toBe(false);
  });

  it("is disabled in non-production when the flag is not exactly 'true'", () => {
    setEnv("development", "false");
    expect(isMockAuthEnabled()).toBe(false);
    setEnv("development", "1");
    expect(isMockAuthEnabled()).toBe(false);
    setEnv("development", "");
    expect(isMockAuthEnabled()).toBe(false);
  });

  it("is enabled only in an explicitly authorized non-production environment", () => {
    setEnv("development", "true");
    expect(isMockAuthEnabled()).toBe(true);
    setEnv("test", "true");
    expect(isMockAuthEnabled()).toBe(true);
  });
});

describe("isDemoSession — never authenticates by default", () => {
  it("returns false in production even with a demo_session cookie", () => {
    setEnv("production", "true");
    expect(isDemoSession("demo_session=true")).toBe(false);
  });

  it("returns false when mock auth is not explicitly enabled", () => {
    setEnv("test", undefined);
    expect(isDemoSession("demo_session=true")).toBe(false);
  });

  it("returns false without the demo_session cookie even when enabled", () => {
    setEnv("test", "true");
    expect(isDemoSession(null)).toBe(false);
    expect(isDemoSession("")).toBe(false);
    expect(isDemoSession("other=1")).toBe(false);
    expect(isDemoSession("demo_session=false")).toBe(false);
  });

  it("returns true only when enabled AND the cookie is present", () => {
    setEnv("test", "true");
    expect(isDemoSession("demo_session=true")).toBe(true);
    expect(isDemoSession("a=1; demo_session=true; b=2")).toBe(true);
  });
});

describe("isDemoRouteAllowed — denied in production", () => {
  it("denies every route when mock auth is off", () => {
    setEnv("production", "true");
    expect(isDemoRouteAllowed("/workspace/home")).toEqual({
      allowed: false,
      viewOnly: true,
    });
    expect(isDemoRouteAllowed("/")).toEqual({ allowed: false, viewOnly: true });
  });

  it("grants view-only access when explicitly enabled", () => {
    setEnv("test", "true");
    expect(isDemoRouteAllowed("/workspace/home")).toEqual({
      allowed: true,
      viewOnly: true,
    });
  });
});

describe("demo credentials are inert", () => {
  it("does not carry a production authority path", () => {
    // The demo identity is a fixed, well-known placeholder. It must never map
    // to a real tenant, and the correct domain is spineworkspace.com.
    expect(DEMO_CREDENTIALS.email).toBe("demo@spineworkspace.com");
    expect(DEMO_CREDENTIALS.email).not.toContain("spineworkspace.online");
  });
});
