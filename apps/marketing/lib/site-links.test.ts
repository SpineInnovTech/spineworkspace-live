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

  it("resolves canonical spineinnovtech.com when CANONICAL_REDIRECTS_ENABLED or SPINE_INNOVTECH_CANONICAL_LIVE is enabled", async () => {
    vi.stubEnv("SPINE_INNOVTECH_CANONICAL_LIVE", "true");
    const { COMPANY_SITE } = await import("./product-paths");
    expect(COMPANY_SITE).toBe("https://spineinnovtech.com");

    const { SITE_LINKS } = await import("./site-links");
    expect(SITE_LINKS.corporate).toBe("https://spineinnovtech.com");
  });

  it("exposes dedicated auth, app, and oneAccessAuthUrl targeting auth.spineworkspace.com", async () => {
    vi.stubEnv("AUTH_ORIGIN", "https://auth.spineworkspace.com/");
    vi.stubEnv("WEB_APP_URL", "https://app.spineworkspace.com/");
    const { SITE_LINKS, oneAccessAuthUrl } = await import("./site-links");

    expect(SITE_LINKS.auth).toBe("https://auth.spineworkspace.com");
    expect(SITE_LINKS.app).toBe("https://app.spineworkspace.com");
    expect(SITE_LINKS.authLogin).toBe("https://auth.spineworkspace.com/login");
    expect(SITE_LINKS.authSignup).toBe("https://auth.spineworkspace.com/signup");

    const authUrl = new URL(oneAccessAuthUrl("login", { returnTo: "/workspace/my-work", entryDomain: "sales" }));
    expect(authUrl.origin).toBe("https://auth.spineworkspace.com");
    expect(authUrl.pathname).toBe("/login");
    expect(authUrl.searchParams.get("next")).toBe("/workspace/my-work");
    expect(authUrl.searchParams.get("entry_domain")).toBe("sales");
  });
});
