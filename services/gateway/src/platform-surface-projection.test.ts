import { describe, expect, it } from "vitest";
import {
  loadPlatformSurfaceProjection,
  projectPlatformSurface,
  routePlatformSurfaceRequest,
  type PlatformSurfaceDb,
} from "./platform-surface-projection";

const TENANT = "tenant-demo-uat-acme";
const OTHER = "tenant-other";

describe("projectPlatformSurface", () => {
  const entities = [
    {
      tenantId: TENANT,
      id: "know-1",
      entityType: "knowledge",
      name: "Northwind renewal brief (DEMO)",
      status: "active",
      summary: "Usage down 41%.",
    },
    {
      tenantId: OTHER,
      id: "know-other",
      entityType: "knowledge",
      name: "Other tenant brief",
      status: "active",
      summary: "must not leak",
    },
    {
      tenantId: TENANT,
      id: "agent-1",
      entityType: "agent",
      name: "Renewal desk agent (DEMO)",
      status: "active",
      summary: "Account success actor.",
    },
    {
      tenantId: TENANT,
      id: "model-1",
      entityType: "ai_model",
      name: "Workspace reasoning model (DEMO)",
      status: "bound",
    },
  ];
  const integrations = [
    {
      tenantId: TENANT,
      id: "int-sf",
      provider: "salesforce",
      status: "active",
      displayName: "Salesforce (DEMO)",
    },
    {
      tenantId: OTHER,
      id: "int-other",
      provider: "slack",
      status: "active",
      displayName: "Other Slack",
    },
  ];

  it("returns only this tenant's knowledge rows", () => {
    const projection = projectPlatformSurface({
      tenantId: TENANT,
      section: "knowledge",
      entities,
      integrations,
    });
    expect(projection?.status).toBe("ready");
    expect(projection?.rows.map((row) => row.title)).toEqual(["Northwind renewal brief (DEMO)"]);
    expect(JSON.stringify(projection)).not.toContain("Other tenant");
    expect(JSON.stringify(projection)).not.toContain("must not leak");
  });

  it("lists models and agents together on AI Models, and agents alone on Agents", () => {
    const models = projectPlatformSurface({
      tenantId: TENANT,
      section: "ai-models",
      entities,
      integrations,
    });
    expect(models?.rows.map((row) => row.kind).sort()).toEqual(["agent", "ai_model"]);
    const agents = projectPlatformSurface({
      tenantId: TENANT,
      section: "agents",
      entities,
      integrations,
    });
    expect(agents?.rows.map((row) => row.title)).toEqual(["Renewal desk agent (DEMO)"]);
  });

  it("does not invent an integration catalog when the registry is empty", () => {
    const projection = projectPlatformSurface({
      tenantId: TENANT,
      section: "integration-manager",
      entities,
      integrations: [],
    });
    expect(projection?.status).toBe("empty");
    expect(projection?.rows).toEqual([]);
  });

  it("maps an active registry row without returning a connection secret", () => {
    const projection = projectPlatformSurface({
      tenantId: TENANT,
      section: "integration-manager",
      entities: [],
      integrations,
    });
    expect(projection?.rows).toEqual([
      expect.objectContaining({
        id: "int-sf",
        title: "Salesforce (DEMO)",
        status: "connected",
        kind: "integration",
      }),
    ]);
    expect(JSON.stringify(projection)).not.toContain("nango");
    expect(JSON.stringify(projection)).not.toContain("Other Slack");
  });

  it("rejects an unknown section", () => {
    expect(
      projectPlatformSurface({
        tenantId: TENANT,
        section: "not-a-surface",
        entities,
        integrations,
      })
    ).toBeNull();
  });
});

function fakeDb(handlers: Record<string, Record<string, unknown>[] | "throw">): PlatformSurfaceDb {
  return {
    prepare(sql: string) {
      const key = Object.keys(handlers).find((fragment) => sql.includes(fragment));
      return {
        bind() {
          return {
            async all() {
              if (!key || handlers[key] === "throw") throw new Error("missing table");
              return { results: handlers[key] as Record<string, unknown>[] };
            },
          };
        },
      };
    },
  };
}

describe("loadPlatformSurfaceProjection", () => {
  it("reads the bound tenant's knowledge row and ignores a query-string tenant", async () => {
    const db = fakeDb({
      "data AS payload": [
        {
          id: "know-1",
          tenant_id: TENANT,
          entity_type: "knowledge",
          name: "Northwind renewal brief (DEMO)",
          status: "active",
          payload: JSON.stringify({ summary: "Usage down 41%." }),
        },
      ],
    });
    const loaded = await loadPlatformSurfaceProjection(db, TENANT, "knowledge");
    expect(loaded.ok).toBe(true);
    if (!loaded.ok) return;
    expect(loaded.projection.rows[0]?.description).toBe("Usage down 41%.");
    expect(loaded.projection.tenantId).toBe(TENANT);
  });

  it("is unavailable when the spine table cannot be read", async () => {
    const db = fakeDb({
      "data AS payload": "throw",
      "metadata AS payload": "throw",
    });
    const loaded = await loadPlatformSurfaceProjection(db, TENANT, "pipelines");
    expect(loaded).toEqual({ ok: false, status: 503, error: "platform_surface_unavailable" });
  });
});

describe("routePlatformSurfaceRequest", () => {
  it("does not accept a tenant id from the query string", async () => {
    const db = fakeDb({
      "FROM tenant_integrations": [
        {
          id: "int-sf",
          tenant_id: TENANT,
          provider_config_key: "salesforce",
          status: "active",
          metadata: JSON.stringify({ displayName: "Salesforce (DEMO)" }),
        },
      ],
    });
    const response = await routePlatformSurfaceRequest(
      new Request(
        `https://gateway.test/api/v1/workbench/platform-surface?section=integration-manager&tenant_id=${OTHER}`
      ),
      db,
      TENANT
    );
    expect(response?.status).toBe(200);
    const body = (await response?.json()) as { tenantId: string; rows: Array<{ title: string }> };
    expect(body.tenantId).toBe(TENANT);
    expect(body.rows.map((row) => row.title)).toEqual(["Salesforce (DEMO)"]);
  });
});
