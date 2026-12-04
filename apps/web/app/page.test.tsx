import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { webRootDestination } from "@/lib/root-entry";
import { resolvePlatformSection } from "@/lib/platform/section-routes";
import { proxy } from "../proxy";
import Home from "./page";
import MarketplaceEntry from "./marketplace/page";

const { requestHeaders, redirect } = vi.hoisted(() => ({
  requestHeaders: vi.fn(),
  redirect: vi.fn((path: string) => { throw new Error(`redirect:${path}`); }),
}));
vi.mock("next/headers", () => ({ headers: requestHeaders }));
vi.mock("next/navigation", () => ({ redirect }));

const destinations = [
  ["platform.spineworkspace.com", "/platform"],
  ["connector.spineworkspace.com", "/platform/integration-manager"],
  ["marketplace.spineworkspace.com", "/marketplace"],
  ["onboarding.spineworkspace.com", "/onboarding"],
  ["activation.spineworkspace.com", "/onboarding"],
  ["auth.spineworkspace.com", "/login"],
  ["mcp.spineworkspace.com", "/platform/mcp-pool"],
  ["admin.spineworkspace.com", "/admin"],
] as const;

beforeEach(() => {
  vi.clearAllMocks();
  vi.stubEnv("NODE_ENV", "production");
  vi.stubEnv("VERCEL", undefined);
  vi.stubEnv("SPINE_VERCEL_SERVICES", undefined);
});
afterEach(() => vi.unstubAllEnvs());

describe("named frontend root entry", () => {
  it.each(destinations)("opens the existing %s surface on Cloudflare", async (host, destination) => {
    requestHeaders.mockResolvedValue(new Headers({ host }));
    await expect(Home()).rejects.toThrow(`redirect:${destination}`);
    expect(redirect).toHaveBeenCalledWith(destination);
  });

  it.each(destinations)("uses the validated public %s host behind Vercel Services", async (host, destination) => {
    vi.stubEnv("VERCEL", "1");
    requestHeaders.mockResolvedValue(new Headers({
      host: "internal.service:3000", "x-forwarded-host": host, "x-forwarded-proto": "https",
    }));
    await expect(Home()).rejects.toThrow(`redirect:${destination}`);
  });

  it.each([
    ["https://account-success.spineworkspace.com", "/workspace/work/account-success/dashboard"],
    ["https://cs.spineworkspace.com", "/workspace/work/account-success/dashboard"],
    ["https://sales.spineworkspace.com", "/workspace/work/sales/dashboard"],
    ["https://businessops.spineworkspace.com", "/workspace/work/operations/dashboard"],
    ["https://engineering.spineworkspace.com", "/workspace/work/productengineering/dashboard"],
    ["https://executive.spineworkspace.com", "/workspace/work/founderops/dashboard"],
    ["https://people.spineworkspace.com", "/workspace/work/humanresources/dashboard"],
    ["https://marketing-workbench.spineworkspace.com", "/workspace/work/marketing/dashboard"],
    ["https://marketing.spineworkspace.com", "/workspace/work/marketing/dashboard"],
    ["https://revops.spineworkspace.com", "/workspace/work/revops/dashboard"],
    ["https://finance.spineworkspace.com", "/workspace/work/finance/dashboard"],
    ["https://operations.spineworkspace.com", "/workspace/work/operations/dashboard"],
    ["https://product.spineworkspace.com", "/workspace/work/product/dashboard"],
    ["https://legal.spineworkspace.com", "/workspace/work/legal/dashboard"],
    ["https://support.spineworkspace.com", "/workspace/work/support/dashboard"],
  ])("opens the domain Workbench for %s", (origin, destination) => {
    expect(webRootDestination(origin)).toBe(destination);
  });

  it.each([
    null, "https://app.spineworkspace.com",
    "https://spine-preview.vercel.app", "http://localhost:3000", "https://unknown.spineworkspace.com",
    "https://account-success.spineworkspace.com.evil.example",
    "https://connector.spineworkspace.com.evil.example", "http://connector.spineworkspace.com",
    "https://connector.spineworkspace.com:444", "https://connector.spineworkspace.com/path",
  ])("keeps generic My Work entry for %s", (origin) => {
    expect(webRootDestination(origin)).toBe("/workspace/my-work");
  });

  it.each([
    { "x-forwarded-host": "connector.spineworkspace.com" },
    { "x-forwarded-host": "connector.spineworkspace.com,evil.example", "x-forwarded-proto": "https" },
    { "x-forwarded-host": "connector.spineworkspace.com", "x-forwarded-proto": "http" },
  ])("does not choose a named entry from rejected forwarding metadata %j", async (forwarded) => {
    vi.stubEnv("VERCEL", "1");
    requestHeaders.mockResolvedValue(new Headers({ host: "internal.service:3000", ...forwarded }));
    await expect(Home()).rejects.toThrow("redirect:/workspace/my-work");
  });

  it("ignores forwarded and domain hints outside Vercel", async () => {
    requestHeaders.mockResolvedValue(new Headers({
      host: "app.spineworkspace.com", "x-forwarded-host": "connector.spineworkspace.com",
      "x-forwarded-proto": "https", "x-iw-domain": "connector", origin: "https://connector.spineworkspace.com",
    }));
    await expect(Home()).rejects.toThrow("redirect:/workspace/my-work");
  });

  it("keeps the customer marketplace alias on the existing guarded evidence surface", () => {
    expect(() => MarketplaceEntry()).toThrow("redirect:/platform/connector-marketplace");
    expect(resolvePlatformSection("connector-marketplace")).toBe("connector-marketplace");
    expect(resolvePlatformSection("integration-manager")).toBe("integration-manager");
  });

  it.each([
    ["platform.spineworkspace.com", "/platform"],
    ["connector.spineworkspace.com", "/platform/integration-manager"],
    ["marketplace.spineworkspace.com", "/platform/connector-marketplace"],
  ])("still requires sign-in at the %s destination", async (host, path) => {
    const response = await proxy(new NextRequest(`https://${host}${path}`, { headers: { host } }));
    const location = new URL(response.headers.get("location")!);
    expect(location.origin).toBe(`https://${host}`);
    expect(location.pathname).toBe("/login");
    expect(location.searchParams.get("next")).toBe(path);
  });
});
