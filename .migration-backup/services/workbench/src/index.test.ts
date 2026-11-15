import { describe, expect, it, vi } from "vitest";
import {
  bootstrapPayload,
  handleWorkbenchRequest,
  proxyToGateway,
  type WorkbenchEnv,
} from "./index.js";
import type { WorkbenchRelationalStore } from "../../../packages/context-contracts/src/workbench-route-assembly";

function req(path: string, init?: RequestInit): Request {
  return new Request(`https://workbench.spineworkspace.com${path}`, init);
}

describe("Workbench Edge BFF", () => {
  it("serves /health without Gateway", async () => {
    const res = await handleWorkbenchRequest(req("/health"), {});
    expect(res.status).toBe(200);
    const body = (await res.json()) as { ok: boolean; service: string };
    expect(body.ok).toBe(true);
    expect(body.service).toBe("spineworkspace-workbench");
    expect(res.headers.get("X-Spine-Edge")).toBe("workbench");
    expect(res.headers.get("X-Content-Type-Options")).toBe("nosniff");
  });

  it("bootstrap advertises edge seam and does not mint session authority", () => {
    const payload = bootstrapPayload({ GATEWAY: {} as Fetcher }, "req-1");
    expect(payload.edge).toBe("workbench");
    expect(payload.session).toBeNull();
    expect(payload.workspace).toBeNull();
    expect(payload.capabilities).toEqual([]);
    expect(payload.rule).toContain("Workbench Edge");
  });

  it("returns 503 for /api/* when GATEWAY is unbound", async () => {
    const res = await handleWorkbenchRequest(req("/api/v1/projections/compose"), {});
    expect(res.status).toBe(503);
    const body = (await res.json()) as { error: string };
    expect(body.error).toBe("gateway_unbound");
  });

  it("proxies /api/* through GATEWAY Service Binding", async () => {
    let forwarded: Request | undefined;
    const env: WorkbenchEnv = {
      GATEWAY: {
        fetch: async (input: RequestInfo | URL, init?: RequestInit) => {
          forwarded = input instanceof Request ? input : new Request(input, init);
          return Response.json({ proxied: true }, { status: 200 });
        },
      } as unknown as Fetcher,
    };
    const res = await proxyToGateway(
      req("/api/v1/workbench/capabilities/x/invoke", {
        method: "POST",
        body: JSON.stringify({}),
        headers: { "content-type": "application/json" },
      }),
      env,
      "corr-9"
    );
    expect(res.status).toBe(200);
    expect(forwarded).toBeDefined();
    expect(new URL(forwarded!.url).pathname).toBe(
      "/api/v1/workbench/capabilities/x/invoke"
    );
    expect(forwarded!.headers.get("X-Request-Id")).toBe("corr-9");
    expect(forwarded!.headers.get("X-Spine-Edge")).toBe("workbench");
    const body = (await res.json()) as { proxied: boolean };
    expect(body.proxied).toBe(true);
  });

  it("serves ASSETS for non-API paths (SPA shell)", async () => {
    const fetchMock = vi.fn(async () =>
      new Response("<html>shell</html>", {
        status: 200,
        headers: { "content-type": "text/html" },
      })
    );
    const res = await handleWorkbenchRequest(req("/workspace/work/tickets"), {
      ASSETS: { fetch: fetchMock } as unknown as Fetcher,
    });
    expect(res.status).toBe(200);
    expect(await res.text()).toContain("shell");
    expect(fetchMock).toHaveBeenCalledOnce();
  });

  it("assembles My Work from RelationalStoreAdapter after one Gateway identity binding", async () => {
    const store: WorkbenchRelationalStore = {
      async query<T = unknown>(sql: string, params?: unknown[]): Promise<T[]> {
        if (sql.includes("spine.work_records")) {
          return [
            {
              work_id: "work-9",
              work_type: "task",
              title: "Follow up renewal",
              objective: "Call the account",
              status: "in_progress",
              priority: "high",
              due_at: "2026-10-08T00:00:00.000Z",
              owner_id: params?.[1],
              related_entity_ids: [],
            },
          ] as T[];
        }
        return [] as T[];
      },
    };
    const gatewayCalls: string[] = [];
    const env: WorkbenchEnv = {
      GATEWAY: {
        fetch: async (input: RequestInfo | URL) => {
          const url = input instanceof Request ? input.url : String(input);
          gatewayCalls.push(url);
          return Response.json({
            profile: {
              projectionId: "personal",
              dimensions: {
                tenantId: "tenant-a",
                workspaceId: "ws-a",
                principalId: "user-1",
              },
            },
          });
        },
      } as unknown as Fetcher,
    };
    const res = await handleWorkbenchRequest(
      req("/_workbench/assembled-route?route=my-work&hydration=operational"),
      env,
      { store }
    );
    expect(res.status).toBe(200);
    expect(gatewayCalls).toHaveLength(1);
    expect(gatewayCalls[0]).toContain("/api/v1/projections/profile");
    const body = (await res.json()) as {
      clientRestHydrationCalls: number;
      work: { data: Array<{ title: string }> };
    };
    expect(body.clientRestHydrationCalls).toBe(0);
    expect(body.work.data[0]?.title).toBe("Follow up renewal");
    expect(res.headers.get("X-Workbench-Assembly") ?? res.headers.get("x-workbench-assembly")).toBe(
      "route.v1"
    );
  });

  it("keeps capability invoke on the Gateway mutation path", async () => {
    let forwarded: Request | undefined;
    const env: WorkbenchEnv = {
      GATEWAY: {
        fetch: async (input: RequestInfo | URL, init?: RequestInit) => {
          forwarded = input instanceof Request ? input : new Request(input, init);
          return Response.json({ governed: true }, { status: 200 });
        },
      } as unknown as Fetcher,
    };
    const res = await proxyToGateway(
      req("/api/v1/workbench/capabilities/x/invoke", {
        method: "POST",
        body: JSON.stringify({ intent: "crm.account.update" }),
        headers: { "content-type": "application/json" },
      }),
      env,
      "corr-write"
    );
    expect(res.status).toBe(200);
    expect(new URL(forwarded!.url).pathname).toBe("/api/v1/workbench/capabilities/x/invoke");
  });

  it("does not treat Edge as a business-capability authority surface", async () => {
    const res = await handleWorkbenchRequest(req("/bootstrap"), {
      GATEWAY: { fetch: vi.fn() } as unknown as Fetcher,
    });
    const body = (await res.json()) as {
      capabilities: unknown[];
      session: unknown;
    };
    expect(body.capabilities).toEqual([]);
    expect(body.session).toBeNull();
  });
});
