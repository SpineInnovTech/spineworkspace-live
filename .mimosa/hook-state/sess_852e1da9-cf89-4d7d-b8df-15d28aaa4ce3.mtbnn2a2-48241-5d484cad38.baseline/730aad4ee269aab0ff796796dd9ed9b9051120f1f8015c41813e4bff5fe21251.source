import { beforeEach, describe, expect, it, vi } from "vitest";

const { gatewayFetch, TestGatewayError } = vi.hoisted(() => ({
  gatewayFetch: vi.fn(),
  TestGatewayError: class TestGatewayError extends Error {
    constructor(
      message: string,
      public status: number,
      public path: string
    ) {
      super(message);
    }
  },
}));

vi.mock("@/lib/gateway/proxy", () => ({
  gatewayFetch,
  GatewayError: TestGatewayError,
}));

import { POST } from "./route";

describe("Twin BFF authority and execution", () => {
  beforeEach(() => gatewayFetch.mockReset());

  it("does not execute a browser-supplied proposal without governed bindings and receipts", async () => {
    const response = await POST(
      new Request("https://sales.spineworkspace.com/api/twin", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ action: "execute", proposal: { id: "proposal-1" } }),
      })
    );

    expect(response.status).toBe(503);
    expect(await response.json()).toMatchObject({
      error: "governed_twin_execution_unavailable",
      state: "unavailable",
    });
    expect(gatewayFetch).not.toHaveBeenCalled();
  });

  it("fails closed when One Access omits a projection dimension", async () => {
    gatewayFetch.mockResolvedValueOnce({
      tenant: { id: "tenant-1" },
      user: { id: "user-1", role: "sales-rep" },
    });
    const response = await POST(
      new Request("https://sales.spineworkspace.com/api/twin", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ action: "analyze", prompt: "Review pipeline" }),
      })
    );

    expect(response.status).toBe(502);
    expect(gatewayFetch).toHaveBeenCalledTimes(1);
  });

  it("uses only the trusted Gateway profile for an analysis request", async () => {
    gatewayFetch
      .mockResolvedValueOnce({
        tenant: { id: "tenant-1" },
        user: { id: "user-1", department: "sales", role: "sales-rep" },
      })
      .mockResolvedValueOnce({ response: "Grounded analysis" });

    const response = await POST(
      new Request("https://sales.spineworkspace.com/api/twin", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          action: "analyze",
          prompt: "Review pipeline",
          context: { tenantId: "attacker", userId: "attacker", department: "admin" },
        }),
      })
    );

    expect(response.status).toBe(200);
    expect(gatewayFetch).toHaveBeenNthCalledWith(2, "/api/v1/cognitive/twin/ask", {
      method: "POST",
      body: {
        query: "Review pipeline",
        context: {
          tenantId: "tenant-1",
          userId: "user-1",
          department: "sales",
          role: "sales-rep",
        },
      },
    });
  });
});
