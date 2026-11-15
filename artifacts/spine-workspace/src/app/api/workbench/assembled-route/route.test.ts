import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { AssembleWorkbenchRouteInput } from "@spineworkspace/context-contracts";

const { gateway, assemble } = vi.hoisted(() => ({ gateway: vi.fn(), assemble: vi.fn() }));

vi.mock("@/lib/server/gateway-transport", () => ({
  resolveGatewayFetcher: async () => gateway,
}));
vi.mock("@spineworkspace/context-contracts", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@spineworkspace/context-contracts")>();
  return { ...actual, assembleWorkbenchRoute: assemble };
});

import { GET } from "./route";

const request = (headers: HeadersInit) => new Request(
  "https://app.spineworkspace.com/api/workbench/assembled-route?route=platform&section=integration-manager",
  { headers }
);

beforeEach(async () => {
  gateway.mockReset();
  assemble.mockReset();
  const actual = await vi.importActual<typeof import("@spineworkspace/context-contracts")>("@spineworkspace/context-contracts");
  assemble.mockImplementation(actual.assembleWorkbenchRoute);
  gateway.mockImplementation(async (input: RequestInfo | URL) => {
    const url = new URL(input instanceof Request ? input.url : String(input));
    if (url.pathname === "/api/v1/projections/profile") {
      return Response.json({ profile: { dimensions: { tenantId: "fixture-tenant", principalId: "fixture-principal" } } });
    }
    return Response.json({ data: [{ canonical_id: "fixture-connector", name: "Gmail", entity_type: "connector", status: "connected" }] });
  });
});
afterEach(() => { vi.restoreAllMocks(); vi.unstubAllEnvs(); });

it("carries the public Vercel routing origin into the profile and Fabric calls", async () => {
  vi.stubEnv("SPINE_VERCEL_SERVICES", "1");
  const response = await GET(new Request("http://localhost:36859/api/workbench/assembled-route?route=platform", {
    headers: { cookie: "iw_session=fixture-session", host: "[::1]:36859", "x-forwarded-host": "localhost:3000", "x-forwarded-proto": "http" },
  }));
  expect(response.status).toBe(200);
  expect(gateway).toHaveBeenCalled();
  for (const [, init] of gateway.mock.calls) expect(new Headers(init.headers).get("x-request-origin")).toBe("http://localhost:3000");
});

it("does not load an assembled route with an explicit cross-origin audience", async () => {
  vi.stubEnv("SPINE_VERCEL_SERVICES", "1");
  const response = await GET(new Request("http://localhost:36859/api/workbench/assembled-route", {
    headers: { cookie: "iw_session=fixture-session", origin: "https://evil.example", "x-forwarded-host": "localhost:3000", "x-forwarded-proto": "http" },
  }));
  expect(response.status).toBe(403);
  expect(gateway).not.toHaveBeenCalled();
});

describe("assembled-route Gateway transport", () => {
  it.each(["DS", "iw_session"])("promotes the %s session cookie for profile and Fabric reads", async (cookieName) => {
    const response = await GET(request({ cookie: `${cookieName}=fixture-session` }));
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.authorization).toBe("ok");
    expect(body.fabric.status).toBe("ready");
    expect(body.fabric.data).toEqual(expect.arrayContaining([expect.objectContaining({ id: "fixture-connector", title: "Gmail" })]));
    expect(gateway).toHaveBeenCalledTimes(3);
    for (const [target, init] of gateway.mock.calls) {
      expect(new URL(String(target)).origin).toBe("https://gateway.internal");
      expect(new Headers(init.headers).get("authorization")).toBe("Bearer fixture-session");
    }
  });

  it("keeps the explicit request credential authoritative over a session cookie", async () => {
    const response = await GET(request({ authorization: "Bearer fixture-explicit", cookie: "DS=fixture-cookie" }));

    expect(response.status).toBe(200);
    for (const [, init] of gateway.mock.calls) {
      expect(new Headers(init.headers).get("authorization")).toBe("Bearer fixture-explicit");
    }
  });

  it("preserves Request headers and overlays valid init headers", async () => {
    const actual = await vi.importActual<typeof import("@spineworkspace/context-contracts")>("@spineworkspace/context-contracts");
    assemble.mockImplementationOnce(async (input: AssembleWorkbenchRouteInput) => {
      await input.bindings!.GATEWAY!.fetch(
        new Request("https://internal/transport-probe", { headers: { "x-correlation-id": "fixture-trace", "x-probe": "original" } }),
        { headers: [["x-probe", "override"]] }
      );
      return actual.assembleWorkbenchRoute(input);
    });

    expect((await GET(request({ cookie: "DS=fixture-session" }))).status).toBe(200);
    const [, init] = gateway.mock.calls.find(([target]) => new URL(String(target)).pathname === "/transport-probe")!;
    const headers = new Headers(init.headers);
    expect(headers.get("x-correlation-id")).toBe("fixture-trace");
    expect(headers.get("x-probe")).toBe("override");
    expect(headers.get("authorization")).toBe("Bearer fixture-session");
  });

  it("ignores invalid unknown init headers while preserving the source Request", async () => {
    const actual = await vi.importActual<typeof import("@spineworkspace/context-contracts")>("@spineworkspace/context-contracts");
    assemble.mockImplementationOnce(async (input: AssembleWorkbenchRouteInput) => {
      await input.bindings!.GATEWAY!.fetch(
        new Request("https://internal/transport-probe", { headers: { "x-correlation-id": "fixture-trace" } }),
        { headers: 42 }
      );
      return actual.assembleWorkbenchRoute(input);
    });

    expect((await GET(request({ cookie: "DS=fixture-session" }))).status).toBe(200);
    const [, init] = gateway.mock.calls.find(([target]) => new URL(String(target)).pathname === "/transport-probe")!;
    expect(new Headers(init.headers).get("x-correlation-id")).toBe("fixture-trace");
  });

  it("returns an identity denial without reading Fabric when the profile denies access", async () => {
    gateway.mockResolvedValueOnce(Response.json({ error: "not_authorized" }, { status: 403 }));
    const response = await GET(request({ cookie: "DS=fixture-session" }));

    expect(response.status).toBe(401);
    expect(await response.json()).toEqual({ error: "identity_unavailable", authorization: "denied" });
    expect(gateway).toHaveBeenCalledOnce();
    expect(assemble).not.toHaveBeenCalled();
  });
  it("returns unavailable without assembling Fabric when the Gateway cannot be reached", async () => {
    gateway.mockRejectedValueOnce(new TypeError("fetch failed"));
    const response = await GET(request({ cookie: "DS=fixture-session" }));
    expect(response.status).toBe(503);
    expect(await response.json()).toEqual({ error: "identity_unavailable" });
    expect(gateway).toHaveBeenCalledOnce();
    expect(assemble).not.toHaveBeenCalled();
  });

});
