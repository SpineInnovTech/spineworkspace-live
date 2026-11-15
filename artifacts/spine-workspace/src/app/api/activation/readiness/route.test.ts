import { beforeEach, describe, expect, it, vi } from "vitest";

const { bearer } = vi.hoisted(() => ({ bearer: vi.fn() }));

vi.mock("@/lib/session", () => ({ bearerFromRequestHeaders: bearer }));
vi.mock("@/lib/trace", () => ({ getCorrelationId: () => "corr-test" }));
// The route's responsibility is deriving stages from Gateway responses. Transport
// resolution has its own tests; here it would otherwise take the private-binding
// path and 503 before reaching the stubbed fetch.
vi.mock("@/lib/server/gateway-transport", () => ({
  resolveGatewayFetcher: async () => (input: RequestInfo | URL, init?: RequestInit) =>
    fetch(input, init),
}));

import { GET } from "./route";

const fetchMock = vi.fn();
vi.stubGlobal("fetch", fetchMock);

function req(headers: Record<string, string> = {}) {
  return new Request("https://app.spineworkspace.com/api/activation/readiness", { headers });
}

function gatewayResponse(path: string): Record<string, unknown> {
  if (path === "/api/v1/auth/me") return { tenant: { id: "tnt_1", name: "Acme" } };
  if (path === "/api/v1/workbench/connected-ecosystem") {
    return {
      providers: [{ id: "github" }],
      integrations: [{ provider: "github", health: "connected" }],
    };
  }
  if (path === "/api/v1/integrations/host-estate") {
    return { hosts: [{ id: "devin", state: "reported" }, { id: "cursor", state: "not_reported" }] };
  }
  if (path === "/api/v1/spine/organization/profile") {
    return { profile: { profile_id: "opp_tnt_1_v1", primary_category: "product" } };
  }
  return { total: 3 };
}

describe("GET /api/activation/readiness", () => {
  beforeEach(() => {
    bearer.mockReset();
    fetchMock.mockReset();
  });

  it("requires a session credential", async () => {
    bearer.mockReturnValue(null);
    const res = await GET(req() as never);
    expect(res.status).toBe(401);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("derives stages from persisted evidence", async () => {
    bearer.mockReturnValue("Bearer tok");
    fetchMock.mockImplementation(async (url: string) => {
      const path = new URL(url).pathname;
      return new Response(JSON.stringify(gatewayResponse(path)), { status: 200 });
    });
    const res = await GET(req() as never);
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.source).toBe("persisted");
    const byId = Object.fromEntries(body.stages.map((s: { id: string }) => [s.id, s]));
    expect(byId.authentication.status).toBe("complete");
    expect(byId.authentication.detail).toContain("Acme");
    expect(byId["provider-workspace"].status).toBe("complete");
    expect(byId["spine-binding"].status).toBe("complete");
    expect(byId["operating-profile"].status).toBe("complete");
    expect(byId.operational.status).toBe("pending");
    expect(body.discoveredSources.map((s: { id: string }) => s.id)).toEqual([
      "src_github",
      "host_devin",
    ]);
  });

  it("reports honest pending when nothing is persisted", async () => {
    bearer.mockReturnValue("Bearer tok");
    fetchMock.mockImplementation(async (url: string) => {
      const path = new URL(url).pathname;
      if (path === "/api/v1/auth/me") {
        return new Response(JSON.stringify({ tenant: { id: "tnt_1" } }), { status: 200 });
      }
      if (path === "/api/v1/pipeline/entities") {
        return new Response(JSON.stringify({ total: 0, entities: [] }), { status: 200 });
      }
      return new Response(JSON.stringify({}), { status: 200 });
    });
    const res = await GET(req() as never);
    const body = await res.json();
    const byId = Object.fromEntries(body.stages.map((s: { id: string }) => [s.id, s]));
    expect(byId.authentication.status).toBe("complete");
    expect(byId["provider-workspace"].status).toBe("pending");
    expect(byId["provider-workspace"].detail).toMatch(/not.*reported|nothing persisted/i);
    expect(byId["initial-sync"].status).toBe("pending");
    expect(body.discoveredSources).toEqual([]);
  });

  it("degrades honestly when gateway calls fail", async () => {
    bearer.mockReturnValue("Bearer tok");
    fetchMock.mockRejectedValue(new Error("network"));
    const res = await GET(req() as never);
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.source).toBe("unauthenticated");
    expect(body.stages.every((s: { status: string }) => s.status === "pending")).toBe(true);
  });

  function withHydration(loadStatus: string) {
    return async (url: string) => {
      const path = new URL(url).pathname;
      if (path === "/api/v1/onboarding/schema") {
        return new Response(
          JSON.stringify({ record: { version: 2, status: "validated", validation: { valid: true } } }),
          { status: 200 }
        );
      }
      if (path === "/api/v1/onboarding/activation") {
        return new Response(
          JSON.stringify({ record: { version: 3, status: "active", config: { agents: [{ id: "twin" }] } } }),
          { status: 200 }
        );
      }
      if (path === "/api/v1/connectors/sync-status") {
        return new Response(
          JSON.stringify({
            tenantId: "tnt_1",
            connectors: { github: { initial_load: { status: loadStatus } } },
          }),
          { status: 200 }
        );
      }
      return new Response(JSON.stringify(gatewayResponse(path)), { status: 200 });
    };
  }

  it("reaches operational completion when every stage reports complete", async () => {
    bearer.mockReturnValue("Bearer tok");
    fetchMock.mockImplementation(withHydration("completed"));
    const res = await GET(req() as never);
    const body = await res.json();
    const byId = Object.fromEntries(body.stages.map((s: { id: string }) => [s.id, s]));
    expect(byId["initial-sync"].status).toBe("complete");
    expect(byId["schema-validation"].status).toBe("complete");
    expect(byId["agent-activation"].status).toBe("complete");
    expect(byId.operational.status).toBe("complete");
  });

  it("keeps operational pending while hydration is still running", async () => {
    bearer.mockReturnValue("Bearer tok");
    fetchMock.mockImplementation(withHydration("running"));
    const res = await GET(req() as never);
    const body = await res.json();
    const byId = Object.fromEntries(body.stages.map((s: { id: string }) => [s.id, s]));
    expect(byId["initial-sync"].status).toBe("in-progress");
    expect(byId.operational.status).toBe("pending");
  });
});
