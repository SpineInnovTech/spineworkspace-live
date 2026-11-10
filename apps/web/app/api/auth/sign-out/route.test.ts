import { NextRequest } from "next/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { GET, POST } from "./route";

afterEach(() => vi.unstubAllEnvs());

describe("sign-out public origin", () => {
  it.each([GET, POST])("clears host-only cookies and returns to the public host behind Vercel", async (handler) => {
    vi.stubEnv("VERCEL", "1");
    vi.stubEnv("NODE_ENV", "production");
    const response = await handler(new NextRequest("http://[::1]:51234/api/auth/sign-out", {
      headers: { host: "[::1]:51234", "x-forwarded-host": "app.spineworkspace.com", "x-forwarded-proto": "https" },
    }));
    expect(response.status).toBe(302);
    expect(response.headers.get("location")).toBe("https://app.spineworkspace.com/login");
    for (const cookie of ["iw_session", "iw_onboarding", "iw_tenant_selection"]) {
      expect(response.cookies.get(cookie)?.value).toBe("");
    }
    expect(response.headers.get("set-cookie")).toContain("Max-Age=0");
    expect(response.headers.get("set-cookie")).toContain("Secure");
    expect(response.headers.get("set-cookie")).not.toContain("Domain=");
  });

  it.each(["evil.example", "app.spineworkspace.com,evil.example", "app.spineworkspace.com:8443"])("refuses an unsafe forwarded redirect host %s", async (host) => {
    vi.stubEnv("VERCEL", "1");
    vi.stubEnv("NODE_ENV", "production");
    const response = await GET(new NextRequest("http://[::1]:51234/api/auth/sign-out", {
      headers: { "x-forwarded-host": host, "x-forwarded-proto": "https", origin: "https://app.spineworkspace.com" },
    }));
    expect(response.status).toBe(403);
    expect(response.headers.get("location")).toBeNull();
    expect(response.headers.get("set-cookie")).toBeNull();
  });

  it("preserves the direct Cloudflare app origin", async () => {
    const response = await GET(new NextRequest("https://app.spineworkspace.com/api/auth/sign-out"));
    expect(response.headers.get("location")).toBe("https://app.spineworkspace.com/login");
  });

  it("clears the shared-domain session when that scope is configured", async () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("AUTH_COOKIE_DOMAIN", "spineworkspace.com");
    const response = await GET(new NextRequest("https://app.spineworkspace.com/api/auth/sign-out"));
    expect(response.cookies.get("iw_session")?.domain).toBe("spineworkspace.com");
    expect(response.cookies.get("iw_tenant_selection")?.domain).toBe("spineworkspace.com");
    expect(response.headers.get("set-cookie")).toContain("iw_session=; Path=/; Max-Age=0");
    expect(response.headers.get("set-cookie")).toContain("iw_tenant_selection=; Path=/; Max-Age=0");
  });
});
