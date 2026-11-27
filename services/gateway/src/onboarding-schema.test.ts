import { describe, expect, it, vi } from "vitest";
import { handleOnboardingSchema, type OnboardingSchemaDeps } from "./onboarding-schema";

const scope = { tenantId: "tenant-a", actorId: "member-1" };
const cors = "https://platform.spineworkspace.com";

function schemaAi(response: Response | (() => never)) {
  const calls: { url: string; init: RequestInit }[] = [];
  const fetcher = {
    fetch: vi.fn(async (url: string, init: RequestInit) => {
      calls.push({ url, init });
      if (typeof response === "function") return response();
      return response;
    }),
  } as unknown as Fetcher;
  return { fetcher, calls };
}

function deps(overrides: Partial<OnboardingSchemaDeps> = {}): OnboardingSchemaDeps {
  return {
    schemaAi: schemaAi(Response.json({ record: { version: 1 } })).fetcher,
    internalToken: "internal-token",
    resolveWorkspaceId: async (tenantId) => `ws-${tenantId}`,
    ...overrides,
  };
}

describe("handleOnboardingSchema", () => {
  it("reads the current version from Schema AI with the session's tenant, workspace and actor", async () => {
    const upstream = schemaAi(Response.json({ record: { version: 2 } }));
    const res = await handleOnboardingSchema(
      new Request("https://gateway/api/v1/onboarding/schema"),
      scope,
      deps({ schemaAi: upstream.fetcher }),
      cors
    );

    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ record: { version: 2 } });
    expect(res.headers.get("Cache-Control")).toBe("no-store");
    expect(res.headers.get("Access-Control-Allow-Origin")).toBe(cors);
    expect(upstream.calls).toHaveLength(1);
    expect(upstream.calls[0].url).toBe("https://schema-ai/schema/versions/current");
    expect(upstream.calls[0].init.method).toBe("GET");
    expect(upstream.calls[0].init.headers).toMatchObject({
      "x-iw-internal-token": "internal-token",
      "x-iw-tenant-id": "tenant-a",
      "x-iw-workspace-id": "ws-tenant-a",
      "x-iw-actor-id": "member-1",
    });
  });

  it("forwards only the schema to apply; the body cannot choose the tenant or workspace", async () => {
    const upstream = schemaAi(Response.json({ idempotent: false, record: { version: 1 } }));
    const schema = { entityTypes: ["account"], domains: ["sales"], capabilities: [] };
    const res = await handleOnboardingSchema(
      new Request("https://gateway/api/v1/onboarding/schema", {
        method: "POST",
        body: JSON.stringify({ schema, tenantId: "tenant-b", workspaceId: "ws-other" }),
      }),
      scope,
      deps({ schemaAi: upstream.fetcher }),
      cors
    );

    expect(res.status).toBe(200);
    expect(upstream.calls[0].url).toBe("https://schema-ai/schema/versions/apply");
    expect(JSON.parse(String(upstream.calls[0].init.body))).toEqual({ schema });
    expect(upstream.calls[0].init.headers).toMatchObject({
      "x-iw-tenant-id": "tenant-a",
      "x-iw-workspace-id": "ws-tenant-a",
    });
  });

  it("passes Schema AI's validation answer through unchanged", async () => {
    const issues = { error: "schema_invalid", validation: { valid: false, issues: ["entityTypes must not be empty"] } };
    const res = await handleOnboardingSchema(
      new Request("https://gateway/api/v1/onboarding/schema", { method: "POST", body: "{}" }),
      scope,
      deps({ schemaAi: schemaAi(Response.json(issues, { status: 422 })).fetcher }),
      cors
    );
    expect(res.status).toBe(422);
    expect(await res.json()).toEqual(issues);
  });

  it.each([
    ["the binding", { schemaAi: undefined }],
    ["the internal token", { internalToken: undefined }],
  ])("answers 503 schema_service_unavailable without %s", async (_label, missing) => {
    const res = await handleOnboardingSchema(
      new Request("https://gateway/api/v1/onboarding/schema"),
      scope,
      deps(missing as Partial<OnboardingSchemaDeps>),
      cors
    );
    expect(res.status).toBe(503);
    expect(await res.json()).toEqual({ error: "schema_service_unavailable", retryable: true });
  });

  it("answers 503 when Schema AI cannot be reached", async () => {
    const res = await handleOnboardingSchema(
      new Request("https://gateway/api/v1/onboarding/schema"),
      scope,
      deps({
        schemaAi: schemaAi(() => {
          throw new Error("connection refused");
        }).fetcher,
      }),
      cors
    );
    expect(res.status).toBe(503);
    expect(await res.json()).toEqual({ error: "schema_service_unavailable", retryable: true });
  });

  it("reports a rejected internal token as a misconfiguration (502), not as the member's error", async () => {
    const res = await handleOnboardingSchema(
      new Request("https://gateway/api/v1/onboarding/schema"),
      scope,
      deps({ schemaAi: schemaAi(Response.json({ error: "forbidden" }, { status: 403 })).fetcher }),
      cors
    );
    expect(res.status).toBe(502);
    expect(await res.json()).toEqual({ error: "schema_service_misconfigured" });
  });

  it("requires a tenant and refuses other methods", async () => {
    const noTenant = await handleOnboardingSchema(
      new Request("https://gateway/api/v1/onboarding/schema"),
      { tenantId: null, actorId: "member-1" },
      deps(),
      cors
    );
    expect(noTenant.status).toBe(409);

    const del = await handleOnboardingSchema(
      new Request("https://gateway/api/v1/onboarding/schema", { method: "DELETE" }),
      scope,
      deps(),
      cors
    );
    expect(del.status).toBe(405);
  });

  it("answers 503 when the workspace cannot be resolved", async () => {
    const res = await handleOnboardingSchema(
      new Request("https://gateway/api/v1/onboarding/schema"),
      scope,
      deps({
        resolveWorkspaceId: async () => {
          throw new Error("workspace_store_unavailable");
        },
      }),
      cors
    );
    expect(res.status).toBe(503);
    expect(await res.json()).toEqual({ error: "workspace_unavailable", retryable: true });
  });
});
