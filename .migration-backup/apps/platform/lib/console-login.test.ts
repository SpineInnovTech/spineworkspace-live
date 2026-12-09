import { describe, expect, it } from "vitest";
import { CONSOLE_SIGNUP_RETURN_COOKIE, readSignupReturn, signupReturnCookie } from "./console-login";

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
