import { describe, expect, it, vi, afterEach } from "vitest";

import { GET } from "./route";

process.env.IW_GATEWAY_URL = "https://gateway.test";

function spineResponse(body: Record<string, unknown>, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

function businessContextRequest(path: string, cookie = "") {
  return new Request(`https://app.spineworkspace.com/api/spine/business-context${path}`, {
    headers: cookie ? { cookie } : {},
  });
}

describe("Business Context API BFF", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("returns 400 for an unknown projection domain", async () => {
    const response = await GET(businessContextRequest("?domain=unknown"));
    expect(response.status).toBe(400);
    expect(await response.json()).toMatchObject({ error: "unknown_projection_domain" });
  });

  it("propagates 403 when the canonical work read is unauthorized", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(spineResponse({ data: [] })) // kpis
      .mockResolvedValueOnce(spineResponse({ data: [] })) // signals
      .mockResolvedValueOnce(new Response(JSON.stringify({ error: "forbidden" }), { status: 403 })); // work
    vi.stubGlobal("fetch", fetchMock);

    const response = await GET(businessContextRequest("?mine=true"));
    expect(response.status).toBe(403);
    expect(await response.json()).toMatchObject({ error: "projection_not_authorized" });
  });

  it("normalizes canonical work, signal, and kpi rows", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(
        spineResponse({
          data: [
            {
              kpi_id: "kpi-1",
              metric_name: "ARR",
              metric_key: "arr",
              value: 100000,
              unit: "USD",
              status: "on_track",
              domain: "sales",
            },
          ],
        })
      )
      .mockResolvedValueOnce(
        spineResponse({
          data: [
            {
              signal_id: "sig-1",
              signal_type: "renewal_risk",
              status: "active",
              severity: "high",
              metadata: { explanation: "Renewal risk detected" },
              domain: "sales",
            },
          ],
        })
      )
      .mockResolvedValueOnce(
        spineResponse({
          data: [
            {
              work_id: "work-1",
              title: "Review renewal",
              status: "ready",
              work_type: "task",
              priority: "high",
              owner_id: "usr-1",
              objective: "Review renewal terms",
              department: "sales",
            },
          ],
        })
      );
    vi.stubGlobal("fetch", fetchMock);

    const response = await GET(businessContextRequest("?mine=true"));
    expect(response.status).toBe(200);
    const json = (await response.json()) as Record<string, unknown>;
    const businessContext = json.businessContext as Record<string, unknown[]>;

    expect(businessContext.work).toHaveLength(1);
    expect(businessContext.work[0].id).toBe("work-1");
    expect(businessContext.work[0].name).toBe("Review renewal");

    expect(businessContext.signals).toHaveLength(1);
    expect(businessContext.signals[0].id).toBe("sig-1");
    expect(businessContext.signals[0].name).toBe("Renewal Risk");

    expect(businessContext.kpis).toHaveLength(1);
    expect(businessContext.kpis[0].id).toBe("kpi-1");
    expect(businessContext.kpis[0].name).toBe("ARR");

    expect(json.source).toBe("spine");
    expect(json.degraded).toBe(false);
  });

  it("marks degraded when a canonical read fails", async () => {
    const fetchMock = vi
      .fn()
      .mockRejectedValueOnce(new Error("kpis down"))
      .mockResolvedValueOnce(spineResponse({ data: [] }))
      .mockResolvedValueOnce(spineResponse({ data: [] }));
    vi.stubGlobal("fetch", fetchMock);

    const response = await GET(businessContextRequest("?mine=true"));
    expect(response.status).toBe(200);
    const json = (await response.json()) as Record<string, unknown>;
    expect(json.degraded).toBe(true);
    expect(json.source).toBe("empty");
  });
});
