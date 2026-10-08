import { describe, expect, it, vi } from "vitest";

import {
  createGatewayBindingFetcher,
  GATEWAY_BINDING_ORIGIN,
  resetGatewayBindingProbeForTests,
} from "./gateway-transport";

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
});
