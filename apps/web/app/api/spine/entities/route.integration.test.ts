import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { GET } from "./route";

const GATEWAY = "http://127.0.0.1:8786";

function mockPipelineEntitiesFetch() {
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
    if (url.includes("/api/v1/pipeline/entities")) {
      return new Response(
        JSON.stringify({
          entities: [
            {
              id: "ticket-cz-001",
              type: "ticket",
              name: "Renewal API latency regression",
              metadata: { ticket_number: "SUP-1042", status: "OPEN" },
              updatedAt: "2026-10-03T08:00:00.000Z",
            },
          ],
          total: 1,
          creamy: false,
          limit: 50,
        }),
        { status: 200, headers: { "content-type": "application/json" } }
      );
    }
    return new Response(JSON.stringify({ error: "not_found" }), {
      status: 404,
      headers: { "content-type": "application/json" },
    });
  });
}

describe("GET /api/spine/entities (gateway pipeline reads)", () => {
  const prevGateway = process.env.IW_GATEWAY_URL;

  beforeEach(() => {
    process.env.IW_GATEWAY_URL = GATEWAY;
    vi.stubGlobal("fetch", mockPipelineEntitiesFetch());
  });

  afterEach(() => {
    process.env.IW_GATEWAY_URL = prevGateway;
    vi.unstubAllGlobals();
  });

  it("returns mapped ticket rows for type=ticket", async () => {
    const res = await GET(
      new NextRequest("http://localhost/api/spine/entities?type=ticket&limit=50")
    );
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.data).toHaveLength(1);
    expect(body.data[0].metadata.ticket_number).toBe("SUP-1042");
  });

  it("forwards iw_session as Bearer and propagates spine 403", async () => {
    const res = await GET(
      new NextRequest("http://localhost/api/spine/entities?type=ticket", {
        headers: { cookie: "iw_session=denied-token" },
      })
    );
    expect(res.status).toBe(403);
    const body = await res.json();
    expect(body.error).toBe("projection_not_authorized");
  });
});
