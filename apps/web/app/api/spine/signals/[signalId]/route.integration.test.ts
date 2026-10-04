import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";

import { PATCH } from "./route";

describe("PATCH /api/spine/signals/[signalId]", () => {
  const originalFetch = global.fetch;

  beforeEach(() => {
    vi.stubEnv("IW_GATEWAY_URL", "http://127.0.0.1:8786");
  });

  afterEach(() => {
    global.fetch = originalFetch;
    vi.unstubAllEnvs();
  });

  it("loads signal then POSTs pipeline canonical upsert as acknowledged", async () => {
    global.fetch = vi.fn(async (input, init) => {
      const url = String(input);
      if (url.includes("/api/v1/spine/signals?")) {
        return new Response(
          JSON.stringify({
            tenant_id: "tenant-demo",
            data: [
              {
                signal_id: "sig-mock-1",
                signal_type: "renewal_risk",
                severity: "high",
                domain: "Sales",
                status: "active",
              },
            ],
          }),
          { status: 200 }
        );
      }
      if (url.includes("/api/v1/pipeline/v1/spine/signal/canonical")) {
        expect(init?.method).toBe("POST");
        const parsed = JSON.parse(String(init?.body)) as { signal?: { status?: string } };
        expect(parsed.signal?.status).toBe("acknowledged");
        return new Response(JSON.stringify({ success: true, signal_id: "sig-mock-1" }), {
          status: 200,
        });
      }
      throw new Error(url);
    }) as typeof fetch;

    const res = await PATCH(
      new Request("http://localhost/api/spine/signals/sig-mock-1", {
        method: "PATCH",
        headers: { Authorization: "Bearer ok", "Content-Type": "application/json" },
        body: JSON.stringify({ action: "acknowledge" }),
      }),
      { params: Promise.resolve({ signalId: "sig-mock-1" }) }
    );
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.ok).toBe(true);
    expect(json.status).toBe("acknowledged");
  });
});
