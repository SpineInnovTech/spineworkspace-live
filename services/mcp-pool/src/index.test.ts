import { describe, expect, it } from "vitest";
import app from "./index";

const okFetcher = {
  fetch: async () =>
    new Response(JSON.stringify({ status: "ok" }), {
      status: 200,
      headers: { "content-type": "application/json" },
    }),
} as unknown as Fetcher;

const completeEnv = {
  PROVIDER_MANAGEMENT: okFetcher,
  INTEGRATION_MANAGEMENT: okFetcher,
  TASK_MANAGEMENT: okFetcher,
  SPINE: okFetcher,
  ENVIRONMENT: "test",
};

describe("MCP Pool internal control-plane surface", () => {
  it("does not expose runtime registration mutation", async () => {
    const response = await app.request(
      "/register",
      {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          binding: "ARBITRARY_SERVICE",
          manifest: {
            id: "arbitrary-service",
            name: "Arbitrary Service",
            version: "1.0.0",
            visibility: "internal",
            capabilities: [{ name: "arbitrary.run", version: "1.0.0" }],
          },
        }),
      },
      completeEnv
    );

    expect(response.status).toBe(404);
  });

  it("does not expose runtime unregistration mutation in test or production", async () => {
    for (const envName of ["test", "production"] as const) {
      const response = await app.request(
        "/unregister",
        {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ serviceId: "spine" }),
        },
        { ...completeEnv, ENVIRONMENT: envName, MCP_POOL_API_KEY: "test-key" }
      );
      expect(response.status).toBe(404);
    }
  });

  it("filters operator and dev-mcp registry entries away from customer tenants and unscoped callers", async () => {
    const richEnv = {
      ...completeEnv,
      ENVIRONMENT: "production",
      MCP_POOL_API_KEY: "test-key",
      DEPLOYMENT: okFetcher,
      DEV_MCP: okFetcher,
    };

    const customerRes = await app.request(
      "/registry",
      {
        headers: {
          Authorization: "Bearer test-key",
          "x-tenant-id": "customer-tenant-1",
        },
      },
      richEnv
    );
    expect(customerRes.status).toBe(200);
    const customerBody = (await customerRes.json()) as {
      success: boolean;
      data: {
        controlPlane: string;
        capabilities: string[];
        services: Array<{ id: string }>;
        entries: Array<{ serverKey: string; version: string }>;
      };
    };
    expect(customerBody.data.controlPlane).toBe("mcp-registry");
    expect(customerBody.data.capabilities).not.toContain("deployment.create");
    expect(customerBody.data.capabilities).not.toContain("dev.code.read");
    expect(customerBody.data.services.map((s) => s.id)).not.toContain("deployment");
    expect(customerBody.data.services.map((s) => s.id)).not.toContain("dev-mcp");
    expect(customerBody.data.entries.every((e) => e.version === "mcp-registry-entry.v1")).toBe(true);

    const operatorRes = await app.request(
      "/registry",
      {
        headers: {
          Authorization: "Bearer test-key",
          "x-tenant-id": "iw-platform-operator",
        },
      },
      richEnv
    );
    expect(operatorRes.status).toBe(200);
    const operatorBody = (await operatorRes.json()) as {
      data: { services: Array<{ id: string }>; capabilities: string[] };
    };
    expect(operatorBody.data.services.map((s) => s.id)).toContain("deployment");
    expect(operatorBody.data.services.map((s) => s.id)).toContain("dev-mcp");
    expect(operatorBody.data.capabilities).toContain("deployment.create");
    expect(operatorBody.data.capabilities).toContain("dev.code.read");
  });

  it("rejects spoofed ingress context headers against /invoke body context with 403", async () => {
    const response = await app.request(
      "/invoke",
      {
        method: "POST",
        headers: {
          "content-type": "application/json",
          Authorization: "Bearer test-key",
          "x-tenant-id": "tenant-a",
          "x-user-id": "user-a",
        },
        body: JSON.stringify({
          capability: "spine.entity.get",
          args: { id: "e1" },
          context: {
            tenantId: "tenant-victim",
            userId: "user-a",
          },
        }),
      },
      { ...completeEnv, ENVIRONMENT: "production", MCP_POOL_API_KEY: "test-key" }
    );
    expect(response.status).toBe(403);
    expect(await response.json()).toMatchObject({
      success: false,
      error: "context_tenant_mismatch",
    });
  });

  it("blocks dev-mcp and deployment capability invocation from customer tenants with 403", async () => {
    const richEnv = {
      ...completeEnv,
      ENVIRONMENT: "production",
      MCP_POOL_API_KEY: "test-key",
      DEPLOYMENT: okFetcher,
      DEV_MCP: okFetcher,
    };
    for (const capability of ["deployment.create", "dev.code.read"]) {
      const response = await app.request(
        "/invoke",
        {
          method: "POST",
          headers: {
            "content-type": "application/json",
            Authorization: "Bearer test-key",
            "x-tenant-id": "customer-tenant-1",
            "x-user-id": "customer-user-1",
          },
          body: JSON.stringify({
            capability,
            args: {},
            context: {
              tenantId: "customer-tenant-1",
              userId: "customer-user-1",
            },
          }),
        },
        richEnv
      );
      expect(response.status).toBe(403);
    }
  });

  it("does not expose local LLM routes", async () => {
    const response = await app.request("/tools/local_llm_health", undefined, completeEnv);

    expect(response.status).toBe(404);
  });

  it("fails readiness when required internal bindings are missing", async () => {
    const response = await app.request("/ready", undefined, { ENVIRONMENT: "test" });
    const payload = (await response.json()) as {
      success: boolean;
      error?: string;
      data?: { missing?: string[] };
    };

    expect(response.status).toBe(503);
    expect(payload).toMatchObject({
      success: false,
      error: "required_bindings_missing",
    });
    expect(payload.data?.missing).toEqual([
      "PROVIDER_MANAGEMENT",
      "INTEGRATION_MANAGEMENT",
      "TASK_MANAGEMENT",
      "SPINE",
    ]);
  });

  it("reports ready only when every required binding is present", async () => {
    const response = await app.request("/ready", undefined, completeEnv);
    const payload = (await response.json()) as { success: boolean };

    expect(response.status).toBe(200);
    expect(payload.success).toBe(true);
  });

  it("reports ready in production without TASK_MANAGEMENT when other required bindings are present", async () => {
    const prodEnv = {
      PROVIDER_MANAGEMENT: okFetcher,
      INTEGRATION_MANAGEMENT: okFetcher,
      SPINE: okFetcher,
      ENVIRONMENT: "production",
    };
    const response = await app.request("/ready", undefined, prodEnv);
    const payload = (await response.json()) as { success: boolean };

    expect(response.status).toBe(200);
    expect(payload.success).toBe(true);
  });
});
