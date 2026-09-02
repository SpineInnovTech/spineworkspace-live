import { describe, expect, it } from "vitest";
import { InvocationRouter } from "./invocation-router";
import { Registry } from "./registry";
import type { InvocationRequest, MCPServiceManifest } from "./types";

const manifest: MCPServiceManifest = {
  id: "scoped-service",
  name: "Scoped Service",
  version: "1.0.0",
  visibility: "internal",
  capabilities: [
    {
      name: "records.list",
      version: "1.0.0",
      plane: "operational",
    },
  ],
};

const request: InvocationRequest = {
  capability: "records.list",
  args: { limit: 10 },
  context: {
    tenantId: "tenant-a",
    userId: "user-a",
    plane: "operational",
    correlationId: "corr-1",
  },
};

function registeredRegistry(): Registry {
  const registry = new Registry();
  registry.register(manifest, "SCOPED_SERVICE", ["tenant-a"], ["user-a"]);
  return registry;
}

describe("MCP Pool invocation routing", () => {
  it("returns a typed error when the service binding is unavailable", async () => {
    const router = new InvocationRouter(registeredRegistry());

    const result = await router.invoke(request, () => undefined);

    expect(result).toMatchObject({
      status: "error",
      code: "binding_unavailable",
      targetService: "scoped-service",
      correlationId: "corr-1",
    });
  });

  it("bounds a stalled downstream invocation", async () => {
    const router = new InvocationRouter(registeredRegistry(), 5);
    const stalledFetcher = {
      fetch: (downstreamRequest: Request) =>
        new Promise<Response>((_resolve, reject) => {
          downstreamRequest.signal.addEventListener("abort", () => {
            reject(new DOMException("Request timed out", "AbortError"));
          });
        }),
    } as unknown as Fetcher;

    const result = await router.invoke(request, () => stalledFetcher);

    expect(result).toMatchObject({
      status: "error",
      code: "downstream_timeout",
      targetService: "scoped-service",
      correlationId: "corr-1",
    });
  });

  it("returns routing metadata for a successful invocation", async () => {
    const router = new InvocationRouter(registeredRegistry());
    const fetcher = {
      fetch: async () =>
        new Response(JSON.stringify({ success: true, data: { records: [] } }), {
          status: 200,
          headers: { "content-type": "application/json" },
        }),
    } as unknown as Fetcher;

    const result = await router.invoke(request, () => fetcher);

    expect(result).toMatchObject({
      status: "success",
      data: { success: true, data: { records: [] } },
      targetService: "scoped-service",
      correlationId: "corr-1",
    });
  });

  it("classifies governance denial without calling a downstream service", async () => {
    const router = new InvocationRouter(registeredRegistry());
    let called = false;

    const result = await router.invoke(
      {
        ...request,
        context: { ...request.context, tenantId: "tenant-b" },
      },
      () => {
        called = true;
        return undefined;
      }
    );

    expect(called).toBe(false);
    expect(result).toMatchObject({
      status: "error",
      code: "governance_denied",
      correlationId: "corr-1",
    });
  });
});
