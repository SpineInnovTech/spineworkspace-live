import { afterEach, describe, expect, it, vi } from "vitest";
import { sharedSessionCookieDomain } from "./shared-session-cookie";

afterEach(() => vi.unstubAllEnvs());

describe("sharedSessionCookieDomain", () => {
  it("shares only across configured product hosts", () => {
    vi.stubEnv("AUTH_COOKIE_DOMAIN", ".test.spineworkspace.com");
    expect(sharedSessionCookieDomain("https://app.test.spineworkspace.com")).toBe("test.spineworkspace.com");
    expect(sharedSessionCookieDomain("https://platform.test.spineworkspace.com")).toBe("test.spineworkspace.com");
    expect(sharedSessionCookieDomain("https://eviltest.spineworkspace.com")).toBeUndefined();
  });

  it("keeps localhost and unrecognized domains host-only", () => {
    vi.stubEnv("AUTH_COOKIE_DOMAIN", "spineworkspace.com");
    expect(sharedSessionCookieDomain("http://localhost:3000")).toBeUndefined();
    expect(sharedSessionCookieDomain("https://app.test.spineworkspace.com")).toBeUndefined();
    vi.stubEnv("AUTH_COOKIE_DOMAIN", "example.com");
    expect(sharedSessionCookieDomain("https://app.spineworkspace.com")).toBeUndefined();
  });
});
