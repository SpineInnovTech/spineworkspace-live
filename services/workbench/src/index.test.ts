import { describe, expect, it, vi } from "vitest";
import {
  bootstrapPayload,
  handleWorkbenchRequest,
  proxyToGateway,
  type WorkbenchEnv,
} from "./index.js";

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
