import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { POST as authorize } from "@/app/api/connections/vercel-connect/authorize/route";
import { GET as callback } from "@/app/api/connections/vercel-connect/callback/route";
import { POST as sync } from "@/app/api/connections/vercel-connect/sync/route";
import { GET as marketplace } from "@/app/api/marketplace/connectors/route";

const network = vi.fn();
beforeEach(() => {
  network.mockReset();
  vi.stubGlobal("fetch", network);
  vi.stubEnv("VERCEL_CONNECT_CONNECTORS", "linear/operator=linear");
  vi.stubEnv("VERCEL_TOKEN", "operator-token-must-not-be-used");
  vi.stubEnv("VERCEL_OIDC_TOKEN", "project-token-must-not-be-used");
});
afterEach(() => { vi.unstubAllGlobals(); vi.unstubAllEnvs(); });

const endpoints = [
  { name: "authorization", path: "/api/connections/vercel-connect/authorize", method: "POST", handler: authorize, replacement: "/api/connect/authorize" },
  { name: "callback", path: "/api/connections/vercel-connect/callback", method: "GET", handler: callback, replacement: "/api/connect/authorize" },
  { name: "sync", path: "/api/connections/vercel-connect/sync", method: "POST", handler: sync, replacement: "/api/connect/providers" },
  { name: "marketplace", path: "/api/marketplace/connectors", method: "GET", handler: marketplace, replacement: "/api/connect/providers" },
];

describe("retired connection routes cannot invoke the old token or host-report runtime", () => {
  it.each(endpoints)("returns 410 from $name without probing credentials or reporting a connection", async ({ path, method, handler, replacement }) => {
    const req = new NextRequest(`https://app.spineworkspace.com${path}`, {
      method,
      headers: { cookie: "iw_session=private-session", authorization: "Bearer private-session", origin: "https://attacker.test" },
      ...(method === "POST" ? { body: JSON.stringify({ connector: "linear/operator", returnTo: "//attacker.test", token: "private-input" }) } : {}),
    });
    const response = await (handler as (request?: NextRequest) => Promise<Response>)(req);
    expect(response.status).toBe(410);
    expect(response.headers.get("cache-control")).toBe("no-store");
    expect(response.headers.has("location")).toBe(false);
    const text = await response.text();
    expect(JSON.parse(text)).toMatchObject({ error: "legacy_connection_route_retired", replacement, manageConnections: "/platform/connector-marketplace" });
    expect(text).not.toMatch(/private-session|private-input|operator-token|project-token|linear\/operator/);
    expect(JSON.parse(text)).not.toHaveProperty("reported");
    expect(JSON.parse(text)).not.toHaveProperty("connectors");
    expect(network).not.toHaveBeenCalled();
  });

  it.each(["/\n/foreign.example/", "/\t/foreign.example/", "//foreign.example/", "https://foreign.example/", "/\\foreign.example/"])("never redirects an old callback return path %j", async (returnTo) => {
    const url = new URL("https://app.spineworkspace.com/api/connections/vercel-connect/callback");
    url.searchParams.set("return", returnTo);
    url.searchParams.set("verifier", "private-verifier");
    const response = await (callback as (request?: NextRequest) => Promise<Response>)(new NextRequest(url));
    expect(response.status).toBe(410);
    expect(response.headers.has("location")).toBe(false);
    expect(await response.text()).not.toMatch(/foreign\.example|private-verifier/);
    expect(network).not.toHaveBeenCalled();
  });
});
