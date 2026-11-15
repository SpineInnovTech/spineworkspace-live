import { describe, expect, it } from "vitest";

import { isDemoRouteAllowed, isDemoSession, isMockAuthEnabled } from "./mock-auth";

/**
 * Regression tests for the mock-authentication bypass (P0-1), final state.
 *
 * Requirement: demo/mock authentication is REMOVED. Descope is the only
 * authentication path. Every gate fails closed unconditionally — no
 * environment, flag, or cookie may re-enable mock auth. These tests pin that
 * invariant so a future "just re-enable it for the demo" change fails loudly.
 */

const ENVIRONMENTS: Array<[string | undefined, string | undefined]> = [
  ["production", "true"],
  ["production", undefined],
  ["development", "true"],
  ["development", undefined],
  ["test", "true"],
  ["test", undefined],
  [undefined, undefined],
];

function setEnv(nodeEnv: string | undefined, demoFlag: string | undefined) {
  if (nodeEnv === undefined) delete process.env.NODE_ENV;
  else process.env.NODE_ENV = nodeEnv;
  if (demoFlag === undefined) delete process.env.DEMO_AUTH_ENABLED;
  else process.env.DEMO_AUTH_ENABLED = demoFlag;
}

describe("mock auth is removed — every gate fails closed unconditionally", () => {
  it("isMockAuthEnabled() is false in every environment, including opted-in non-production", () => {
    for (const [nodeEnv, flag] of ENVIRONMENTS) {
      setEnv(nodeEnv, flag);
      expect(isMockAuthEnabled(), `NODE_ENV=${nodeEnv} DEMO_AUTH_ENABLED=${flag}`).toBe(false);
    }
  });

  it("isDemoSession() ignores the demo_session cookie entirely", () => {
    for (const [nodeEnv, flag] of ENVIRONMENTS) {
      setEnv(nodeEnv, flag);
      expect(isDemoSession("demo_session=true")).toBe(false);
      expect(isDemoSession("demo_session=true; other=1")).toBe(false);
      expect(isDemoSession(null)).toBe(false);
      expect(isDemoSession("")).toBe(false);
    }
  });

  it("isDemoRouteAllowed() denies every route in every environment", () => {
    for (const [nodeEnv, flag] of ENVIRONMENTS) {
      setEnv(nodeEnv, flag);
      for (const path of ["/", "/dashboard", "/demo", "/api/auth/demo-login"]) {
        const verdict = isDemoRouteAllowed(path);
        expect(verdict.allowed, `path=${path} NODE_ENV=${nodeEnv}`).toBe(false);
      }
    }
  });

  it("exports no demo credentials or demo identities", async () => {
    const mod = await import("./mock-auth");
    expect("DEMO_CREDENTIALS" in mod).toBe(false);
    expect("MOCK_USER" in mod).toBe(false);
    expect("MOCK_SESSION" in mod).toBe(false);
  });
});
