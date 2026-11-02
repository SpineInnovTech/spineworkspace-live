import { NextRequest } from "next/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { marketingPublicRequestOrigin, marketingRequestHost } from "./public-request-origin";
import { domainDoorContent } from "./domain-door-content";

const requestHeaders = vi.hoisted(() => ({ value: new Headers() }));
vi.mock("next/headers", () => ({ headers: async () => requestHeaders.value }));
vi.mock("next/font/google", () => ({
  Atkinson_Hyperlegible: () => ({ variable: "--font-body" }),
  Inter: () => ({ variable: "--font-inter" }),
  Fraunces: () => ({ variable: "--font-heading" }),
  IBM_Plex_Mono: () => ({ variable: "--font-code" }),
}));

afterEach(() => { vi.unstubAllEnvs(); vi.resetModules(); });

function headersFor(host: string) {
  return new Headers({ host: "[::1]:33845", "x-forwarded-host": host, "x-forwarded-proto": "https" });
}

describe("Marketing host ownership behind Vercel Services", () => {
  it.each(["account-success", "sales"] as const)("keeps %s content, metadata and redirects on the public domain", async label => {
    vi.stubEnv("SPINE_VERCEL_SERVICES", "1");
    vi.stubEnv("NEXT_PUBLIC_SPINE_VERCEL_PREVIEW", "0");
    const host = `${label}.spineworkspace.com`;
    requestHeaders.value = headersFor(host);
    const { middleware } = await import("../proxy");
    const { default: Home, generateMetadata } = await import("../app/page");
    const request = (path: string) => new NextRequest(`http://localhost:33845${path}`, { headers: requestHeaders.value });
    expect(marketingRequestHost(requestHeaders.value)).toBe(host);
    expect(middleware(request("/")).headers.get("location")).toBeNull();
    const page = await Home();
    expect(page.props).toMatchObject({ id: label });
    const metadata = await generateMetadata();
    expect(metadata.title).toBe(domainDoorContent(label).hero.title);
    expect(metadata.alternates?.canonical).toBe(`https://${host}/`);
    expect(middleware(request("/unrecognized")).headers.get("location")).toBe(`https://${host}/`);
    const login = new URL(middleware(request("/login")).headers.get("location")!);
    expect(login.origin).toBe("https://app.spineworkspace.com");
    expect(login.searchParams.get("entry_domain")).toBe(label);
  });

  it("serves the dev environment host as the apex experience", async () => {
    vi.stubEnv("SPINE_VERCEL_SERVICES", "1");
    vi.stubEnv("NEXT_PUBLIC_SPINE_VERCEL_PREVIEW", "0");
    requestHeaders.value = headersFor("dev.spineworkspace.com");
    const { middleware } = await import("../proxy");
    const response = middleware(new NextRequest("http://localhost:33845/", { headers: requestHeaders.value }));
    expect(marketingRequestHost(requestHeaders.value)).toBe("dev.spineworkspace.com");
    expect(response.status).not.toBe(404);
    expect(response.headers.get("location")).toBeNull();
    for (const host of ["dev.spineworkspace.com.attacker.example", "xdev.spineworkspace.com"]) {
      expect(marketingPublicRequestOrigin(headersFor(host), { SPINE_VERCEL_SERVICES: "1", NODE_ENV: "production" })).toBeNull();
    }
  });

  it("never accepts an arbitrary or ambiguous forwarded host", () => {
    const env = { SPINE_VERCEL_SERVICES: "1", NODE_ENV: "production", VERCEL_URL: "current.vercel.app" };
    for (const host of ["attacker.example", "other.vercel.app", "sales.spineworkspace.com.attacker.example", "sales.spineworkspace.com, attacker.example"]) {
      expect(marketingPublicRequestOrigin(headersFor(host), env)).toBeNull();
      expect(marketingRequestHost(headersFor(host), env)).toBe("");
    }
    expect(marketingPublicRequestOrigin(headersFor("current.vercel.app"), env)).toBe("https://current.vercel.app");
  });

  it("preserves Cloudflare Host handling when Services is disabled", () => {
    const headers = new Headers({ host: "sales.spineworkspace.com", "x-forwarded-host": "other.example" });
    expect(marketingRequestHost(headers, {})).toBe("sales.spineworkspace.com");
  });
});
