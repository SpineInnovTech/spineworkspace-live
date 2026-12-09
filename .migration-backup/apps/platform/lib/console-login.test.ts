import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  CONSOLE_SIGNUP_RETURN_COOKIE,
  boundedConsolePath,
  consoleDestination,
  consoleLoginPath,
  readSignupReturn,
  signupReturnCookie,
} from "./console-login";
import { consolePath } from "./console-path";

describe("Console signup return cookie", () => {
  it("preserves a bounded readiness return, percent-encoded, for ten minutes", () => {
    expect(signupReturnCookie("/readiness?step=connectors")).toEqual({
      name: CONSOLE_SIGNUP_RETURN_COOKIE,
      value: encodeURIComponent("/readiness?step=connectors"),
      maxAge: 600,
    });
    const stored = signupReturnCookie("/readiness?step=connectors")?.value;
    expect(readSignupReturn(stored)).toBe("/readiness?step=connectors");
    expect(readSignupReturn("/readiness")).toBe("/readiness");
    expect(readSignupReturn(encodeURIComponent("/readiness"))).toBe("/readiness");
  });
  it.each([
    undefined,
    null,
    "",
    "/",
    "//evil.test/readiness",
    "/login",
    "/govern?token=secret",
    "/readiness#token=secret",
    "https://evil.test/readiness",
  ])("refuses to store an unbounded return %s", (value) => {
    expect(signupReturnCookie(value)).toBeNull();
  });
  it.each([
    undefined,
    "",
    "//evil.test/readiness",
    "/login",
    "/govern?token=secret",
    encodeURIComponent("//evil.test"),
    encodeURIComponent("/govern?token=secret"),
    encodeURIComponent("/readiness#token=secret"),
    "%E0%A4%A",
    "javascript:alert(1)",
  ])("refuses to restore an unsafe return %s", (value) => {
    expect(readSignupReturn(value)).toBeNull();
  });
  it("round-trips a query-bearing return without mangling encoded characters", () => {
    const path = "/readiness?label=a%2Fb";
    const stored = signupReturnCookie(path)?.value;
    expect(stored).toBe(encodeURIComponent(path));
    expect(readSignupReturn(stored)).toBe(path);
  });
});

describe("mounted Console authentication navigation", () => {
  beforeEach(() => vi.stubEnv("NEXT_PUBLIC_CONSOLE_BASE_PATH", "/platform-console"));
  afterEach(() => vi.unstubAllEnvs());

  it("keeps the return path local and adds the mount once", () => {
    expect(consoleLoginPath("/platform-console/members?tab=pending#invites")).toBe(
      `/platform-console/login?${new URLSearchParams({ next: "/members?tab=pending#invites" })}`,
    );
    expect(consolePath("/api/v1/auth/session")).toBe("/platform-console/api/v1/auth/session");
    expect(consolePath("/platform-console/overview")).toBe("/platform-console/overview");
  });

  it("keeps Next redirects unprefixed and browser destinations prefixed", () => {
    expect(consoleDestination("/platform-console/members")).toBe("/members");
    expect(consolePath(consoleDestination(undefined))).toBe("/platform-console/");
  });

  it("rejects the retired control board even behind a mount prefix or encoding", () => {
    expect(consoleDestination("/platform-console/control/tenants")).toBe("/");
    expect(consoleDestination("/platform-console/%63ontrol/tenants")).toBe("/");
  });

  it.each([
    "//attacker.test/path", "https://attacker.test/path", "/platform-console/login",
    "/platform-console/api/v1/auth/session", "/platform-console/overview?token=secret",
    "/platform-console/overview#credential=secret", "/platform-console/%2f%2fattacker.test",
    "/platform-console/%5cattacker.test", "/platform-console/%252fapi",
    "/platform-console/../login", "/platform-console/control\\anything",
  ])("rejects unsafe returns: %s", (path) => {
    expect(boundedConsolePath(path)).toBeNull();
    expect(consoleLoginPath(path)).toBe("/platform-console/login");
  });

  it("also works on a dedicated Console hostname", () => {
    vi.stubEnv("NEXT_PUBLIC_CONSOLE_BASE_PATH", "");
    expect(consoleLoginPath("/overview")).toBe("/login?next=%2Foverview");
    expect(consolePath("/api/v1/auth/session")).toBe("/api/v1/auth/session");
  });
});
