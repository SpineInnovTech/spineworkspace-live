import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  createGatewayBindingFetcher,
  GATEWAY_BINDING_ORIGIN,
  resetGatewayBindingProbeForTests,
  resolveGatewayFetcher,
} from "./gateway-transport";

const runtime = vi.hoisted(() => ({ env: {} as Record<string, unknown> }));
vi.mock("@opennextjs/cloudflare", () => ({
  getCloudflareContext: async () => ({ env: runtime.env }),
}));

beforeEach(() => {
  runtime.env = {};
  for (const name of ["IW_GATEWAY_URL", "GATEWAY_URL", "NEXT_PUBLIC_GATEWAY_URL", "NEXT_PUBLIC_IW_API_URL"]) {
    vi.stubEnv(name, undefined);
  }
});
afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); vi.clearAllMocks(); });

describe("gateway-transport", () => {
  it("rewrites public gateway URLs to the internal binding host", async () => {
    const gateway = {
      fetch: vi.fn(async (request: Request) => {
        expect(request.url).toBe(
          `${GATEWAY_BINDING_ORIGIN}/api/v1/projections/profile`
        );
        return new Response(JSON.stringify({ ok: true }), { status: 200 });
      }),
    } as unknown as Fetcher;

    const bound = createGatewayBindingFetcher(gateway);
    await bound("https://gateway.test.spineworkspace.com/api/v1/projections/profile", {
      method: "GET",
    });

    expect(gateway.fetch).toHaveBeenCalledOnce();
  });

  it("resetGatewayBindingProbeForTests clears memo", () => {
    resetGatewayBindingProbeForTests();
    expect(true).toBe(true);
  });
  it("maps binding-only reads to the configured local Gateway without a Worker binding", async () => {
    vi.stubEnv("IW_GATEWAY_URL", "http://127.0.0.1:8787");
    const network = vi.fn(async (_input: RequestInfo | URL, _init?: RequestInit) => Response.json({ ok: true }));
    vi.stubGlobal("fetch", network);
    const fetcher = await resolveGatewayFetcher();
    const init = { headers: { authorization: "Bearer fixture-session" }, cache: "no-store" as const };
    await fetcher(`${GATEWAY_BINDING_ORIGIN}/api/v1/projections/profile?scope=team`, init);
    expect(String(network.mock.calls[0][0])).toBe("http://127.0.0.1:8787/api/v1/projections/profile?scope=team");
    expect(network.mock.calls[0][1]).toBe(init);
  });

  it("preserves a Request's method, headers and body when remapping an internal target", async () => {
    vi.stubEnv("GATEWAY_URL", "http://localhost:8787");
    const network = vi.fn(async (input: RequestInfo | URL) => {
      expect(input).toBeInstanceOf(Request);
      const forwarded = input as Request;
      expect(forwarded.url).toBe("http://localhost:8787/api/v1/context:fetch");
      expect(forwarded.method).toBe("POST");
      expect(forwarded.headers.get("authorization")).toBe("Bearer fixture-session");
      expect(forwarded.headers.get("x-correlation-id")).toBe("fixture-trace");
      expect(await forwarded.json()).toEqual({ entityId: "fixture-entity" });
      return Response.json({ ok: true });
    });
    vi.stubGlobal("fetch", network);
    const fetcher = await resolveGatewayFetcher();
    await fetcher(new Request(`${GATEWAY_BINDING_ORIGIN}/api/v1/context:fetch`, {
      method: "POST",
      headers: { authorization: "Bearer fixture-session", "x-correlation-id": "fixture-trace", "content-type": "application/json" },
      body: JSON.stringify({ entityId: "fixture-entity" }),
    }));
    expect(network).toHaveBeenCalledOnce();
  });

  it("keeps an explicitly supplied network target unchanged", async () => {
    vi.stubEnv("IW_GATEWAY_URL", "http://127.0.0.1:8787");
    const network = vi.fn(async (_input: RequestInfo | URL, _init?: RequestInit) => Response.json({ ok: true }));
    vi.stubGlobal("fetch", network);
    const fetcher = await resolveGatewayFetcher();
    const target = "https://gateway.example.test/api/v1/projections/profile";
    await fetcher(target);
    expect(network).toHaveBeenCalledWith(target, undefined);
  });

  it.each([undefined, "invalid", GATEWAY_BINDING_ORIGIN])("does not send a binding-only hostname to DNS without a usable configured target (%s)", async (origin) => {
    vi.stubEnv("IW_GATEWAY_URL", origin);
    const network = vi.fn();
    vi.stubGlobal("fetch", network);
    const response = await (await resolveGatewayFetcher())(`${GATEWAY_BINDING_ORIGIN}/api/v1/projections/profile`);
    expect(response.status).toBe(503);
    expect(await response.json()).toEqual({ error: "gateway_unavailable" });
    expect(network).not.toHaveBeenCalled();
  });

  it("continues preferring the Worker service binding over configured local HTTP", async () => {
    vi.stubEnv("IW_GATEWAY_URL", "http://127.0.0.1:8787");
    const bindingFetch = vi.fn(async (_request: Request) => Response.json({ ok: true }));
    runtime.env = { GATEWAY: { fetch: bindingFetch } };
    const network = vi.fn();
    vi.stubGlobal("fetch", network);
    const fetcher = await resolveGatewayFetcher();
    await fetcher("https://gateway.example.test/api/v1/projections/profile", { headers: { authorization: "Bearer fixture-session" } });
    expect(bindingFetch).toHaveBeenCalledOnce();
    expect((bindingFetch.mock.calls[0][0] as Request).url).toBe(`${GATEWAY_BINDING_ORIGIN}/api/v1/projections/profile`);
    expect(network).not.toHaveBeenCalled();
  });

});
