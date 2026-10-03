import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { GET } from "./route";

const GATEWAY = "http://127.0.0.1:8786";

function mockSpineFetch() {
  return vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = typeof input === "string" ? input : input.toString();
    const auth = init?.headers
      ? new Headers(init.headers as HeadersInit).get("authorization")
      : null;
    if (auth === "Bearer denied-token") {
      return new Response(JSON.stringify({ error: "projection_not_authorized" }), {
        status: 403,
        headers: { "content-type": "application/json" },
      });
    }
    if (url.includes("/api/v1/spine/work?mine=true")) {
      return new Response(
        JSON.stringify({
          data: [
            {
              work_id: "work-mock-task-1",
              title: "Confirm renewal owner",
              status: "in_progress",
              work_type: "task",
              priority: "urgent",
              objective: "Owner must be named.",
              owner_id: "principal-demo",
              updated_at: "2026-10-03T12:00:00.000Z",
            },
          ],
        }),
        { status: 200, headers: { "content-type": "application/json" } }
      );
    }
    if (url.includes("/api/v1/spine/kpis")) {
      return new Response(JSON.stringify({ data: [{ kpi_id: "k1", metric_name: "NRR", domain: "Sales" }] }), {
        status: 200,
        headers: { "content-type": "application/json" },
      });
    }
    if (url.includes("/api/v1/spine/signals")) {
      return new Response(JSON.stringify({ data: [{ signal_id: "s1", signal_type: "risk", severity: "high" }] }), {
        status: 200,
        headers: { "content-type": "application/json" },
      });
    }
    return new Response(JSON.stringify({ data: [] }), {
      status: 404,
      headers: { "content-type": "application/json" },
    });
  });
}

describe("GET /api/spine/business-context (gateway spine reads)", () => {
  const prevGateway = process.env.IW_GATEWAY_URL;

  beforeEach(() => {
    process.env.IW_GATEWAY_URL = GATEWAY;
    vi.stubGlobal("fetch", mockSpineFetch());
  });

  afterEach(() => {
    process.env.IW_GATEWAY_URL = prevGateway;
    vi.unstubAllGlobals();
  });

  it("returns canonical work rows for mine=true without degraded flag", async () => {
    const res = await GET(new Request("http://localhost/api/spine/business-context?mine=true"));
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.degraded).toBe(false);
    expect(body.source).toBe("spine");
    expect(body.businessContext.work).toHaveLength(1);
    expect(body.businessContext.work[0].name).toBe("Confirm renewal owner");
    expect(body.businessContext.work[0].data.work_type).toBe("task");
  });

  it("propagates spine 403 as projection_not_authorized", async () => {
    const res = await GET(
      new Request("http://localhost/api/spine/business-context?mine=true", {
        headers: { cookie: "iw_session=denied-token" },
      })
    );
    expect(res.status).toBe(403);
    const body = await res.json();
    expect(body.error).toBe("projection_not_authorized");
  });

  it("fails closed on unknown domain query", async () => {
    const res = await GET(new Request("http://localhost/api/spine/business-context?domain=not-a-domain"));
    expect(res.status).toBe(400);
    const body = await res.json();
    expect(body.error).toBe("unknown_projection_domain");
  });
});
