import { afterEach, describe, expect, it, vi } from "vitest";

afterEach(() => { vi.unstubAllEnvs(); vi.resetModules(); });

describe("cross-site entry links", () => {
  it("shows a Platform sign-in link only for an explicitly configured origin", async () => {
    vi.stubEnv("NEXT_PUBLIC_PLATFORM_ORIGIN", "");
    const { platformReadinessSignInUrl, SITE_LINKS } = await import("./site-links");
    expect(platformReadinessSignInUrl()).toBeNull();
    expect(platformReadinessSignInUrl("https://platform.example.test/")).toBe(
      "https://platform.example.test/login?next=%2Freadiness"
    );
    expect(platformReadinessSignInUrl("http://127.0.0.1:3101")).toBe(
      "http://127.0.0.1:3101/login?next=%2Freadiness"
    );
    for (const origin of ["/login", "http://example.test", "https://platform.example.test/path", "https://platform.example.test?next=/other", "https://user@example.test/"]) {
      expect(platformReadinessSignInUrl(origin)).toBeNull();
    }
    expect(new URL(SITE_LINKS.signup).searchParams.get("next")).toBe("/workspace/my-work");
  });

  it("keeps preview auth and solution navigation on the same deployment", async () => {
    vi.stubEnv("NEXT_PUBLIC_SPINE_VERCEL_PREVIEW", "1");
    const { SITE_LINKS, appAuthUrl } = await import("./site-links");
    const { launchSolutionHref, launchSolutionById } = await import("./launch-solutions");
    expect(SITE_LINKS.app).toBe("");
    expect(SITE_LINKS.workspace).toBe("/workspace/my-work");
    expect(appAuthUrl("signup", { next: "/workspace/work/account-success/dashboard", entryDomain: "account-success" })).toBe("/signup?next=%2Fworkspace%2Fwork%2Faccount-success%2Fdashboard&entry_domain=account-success");
    expect(launchSolutionHref(launchSolutionById("account-success"))).toBe("/solutions/account-success?preview=1");
    expect(() => appAuthUrl("signup", { next: "//attacker.example/workspace" })).toThrow();
  });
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

  it("keeps human auth links on app while retaining the API auth origin", async () => {
    vi.stubEnv("AUTH_ORIGIN", "https://auth.spineworkspace.com/");
    vi.stubEnv("WEB_APP_URL", "https://app.spineworkspace.com/");
    const { SITE_LINKS, oneAccessAuthUrl } = await import("./site-links");

    expect(SITE_LINKS.auth).toBe("https://auth.spineworkspace.com");
    expect(SITE_LINKS.app).toBe("https://app.spineworkspace.com");
    expect(SITE_LINKS.authLogin).toBe(SITE_LINKS.login);
    expect(SITE_LINKS.authSignup).toBe(SITE_LINKS.signup);

    const authUrl = new URL(oneAccessAuthUrl("login", { returnTo: "/workspace/my-work", entryDomain: "sales" }));
    expect(authUrl.origin).toBe("https://app.spineworkspace.com");
    expect(authUrl.pathname).toBe("/login");
    expect(authUrl.searchParams.get("next")).toBe("/workspace/my-work");
    expect(authUrl.searchParams.get("entry_domain")).toBe("sales");
  });
});
