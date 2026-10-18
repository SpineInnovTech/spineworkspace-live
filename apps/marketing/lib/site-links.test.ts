import { afterEach, describe, expect, it, vi } from "vitest";

afterEach(() => { vi.unstubAllEnvs(); vi.resetModules(); });

describe("cross-site entry links", () => {
  it("uses the compiled corporate binding rather than a second hardcoded company host", async () => {
    vi.stubEnv("SPINE_INNOVLABS_SITE", "https://company.example.test/");
    const { COMPANY_SITE } = await import("./product-paths");
    expect(COMPANY_SITE).toBe("https://company.example.test");
  });

  it("keeps signup, login and returning users on the same configured app origin", async () => {
    vi.stubEnv("WEB_APP_URL", "https://app.example.test/");
    const { SITE_LINKS } = await import("./site-links");
    expect(SITE_LINKS.workspace).toBe("https://app.example.test/workspace/my-work");
    for (const [target, href] of [["signup", SITE_LINKS.signup], ["login", SITE_LINKS.login]]) {
      const url = new URL(href);
      expect(url.origin).toBe("https://app.example.test");
      expect(url.pathname).toBe(`/${target}`);
      expect(url.searchParams.get("next")).toBe("/workspace/my-work");
    }
  });

  it("rejects external and non-workspace auth return paths", async () => {
    const { appAuthUrl } = await import("./site-links");
    for (const next of ["https://evil.example/", "//evil.example/", "/api/logout", "/workspace\\evil"]) {
      expect(() => appAuthUrl("login", { next })).toThrow();
    }
    expect(new URL(appAuthUrl("login", { next: "/workspace/my-work?projection=sales" })).searchParams.get("next"))
      .toBe("/workspace/my-work?projection=sales");
  });

  it("adds only explicit referral attribution to a known destination", async () => {
    const { referralUrl, SITE_LINKS } = await import("./site-links");
    const url = new URL(referralUrl(SITE_LINKS.corporate, "spineworkspace"));
    expect(url.searchParams.get("utm_source")).toBe("spineworkspace");
    expect(url.searchParams.get("utm_medium")).toBe("referral");
    expect([...url.searchParams.keys()]).toEqual(["utm_source", "utm_medium"]);
  });
});
