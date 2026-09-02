import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

const { gatewayFetch } = vi.hoisted(() => ({ gatewayFetch: vi.fn() }));

vi.mock("@/lib/gateway/proxy", () => ({
  gatewayFetch,
  GatewayError: class GatewayError extends Error {},
}));

import { POST } from "./route";

describe("Spine entity write boundary", () => {
  beforeEach(() => gatewayFetch.mockReset());

  it("does not turn a browser payload into canonical Spine truth", async () => {
    const response = await POST(
      new NextRequest("https://sales.spineworkspace.com/api/spine/entities", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ type: "opportunity", name: "Unsafe write", data: {} }),
      })
    );
    const body = await response.json();

    expect(response.status).toBe(503);
    expect(body).toMatchObject({
      error: "governed_spine_write_unavailable",
      state: "unavailable",
    });
    expect(gatewayFetch).not.toHaveBeenCalled();
  });
});
