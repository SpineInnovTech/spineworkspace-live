import { describe, expect, it } from "vitest";

import { ALLOWED_DESTINATIONS, clerkSignInUrl, DEFAULT_DESTINATION, resolveDestination } from "./destinations";

describe("one auth destinations", () => {
  it("accepts every registered origin, with its path", () => {
    for (const origin of ALLOWED_DESTINATIONS) {
      expect(resolveDestination(`${origin}/workspace/x?y=1`)).toBe(`${origin}/workspace/x?y=1`);
    }
  });

  it("falls back instead of echoing an unregistered destination", () => {
    const hostile = [
      "https://evil.test/",
      "https://cs.spineworkspace.com.evil.test/",
      "https://cs.spineworkspace.com@evil.test/",
      "http://cs.spineworkspace.com/",
      "//evil.test/",
      "javascript:alert(1)",
      "/workspace/my-work",
      "",
    ];
    for (const value of hostile) expect(resolveDestination(value)).toBe(DEFAULT_DESTINATION);
    expect(resolveDestination(null)).toBe(DEFAULT_DESTINATION);
  });

  it("does not treat a registered origin with crafted userinfo as registered", () => {
    expect(resolveDestination("https://user:pw@cs.spineworkspace.com/")).toBe(DEFAULT_DESTINATION);
  });

  it("builds a Clerk sign-in URL that carries the destination encoded", () => {
    const url = clerkSignInUrl("https://clerk.spineworkspace.com/", "https://cs.spineworkspace.com/a?b=1");
    expect(url).toBe("https://clerk.spineworkspace.com/sign-in?redirect_url=https%3A%2F%2Fcs.spineworkspace.com%2Fa%3Fb%3D1");
  });
});
