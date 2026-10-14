import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@descope/node-sdk", () => ({
  default: () => ({
    validateSession: async () => ({
      token: {
        sub: "principal-from-session",
        email: "owner@example.com",
        roles: ["owner"],
        tenants: { "tenant-from-principal": { roles: ["owner"] } },
        dct: "tenant-from-principal",
      },
    }),
  }),
}));

import { resetEffectiveConfigBootForTests } from "./effective-config-boot";
import type { Env } from "./index";
import { ProjectionCanvas } from "./projection-canvas";

/**
 * Fixture IdP only. The canvas boundary still resolves membership, audience,
 * and the tenant Spine read. This is not a live Descope or TEST deployment.
 */
const TENANT = "tenant-from-principal";
const PRINCIPAL = "principal-from-session";

const spineRows = [
  {
    id: "ver-current",
    canonical_id: "acct-acme",
    entity_type: "Account",
    tenant_id: TENANT,
    name: "Acme",
    status: "active",
    payload: JSON.stringify({ arr: 42000 }),
    source_tool: "hubspot",
    source_id: "hs-9",
    evidence_refs: JSON.stringify([
      {
        source_connector: "hubspot",
        source_field: "companies",
        observed_at: "2026-10-10T00:00:00.000Z",
        confidence: 0.9,
      },
    ]),
    valid_until: null,
  },
  {
    id: "ver-old",
    canonical_id: "acct-acme-old",
    entity_type: "Account",
    tenant_id: TENANT,
    name: "Old Acme",
    status: "active",
    payload: "{}",
    source_tool: "hubspot",
    source_id: "hs-old",
    evidence_refs: "[]",
    valid_until: 1,
  },
  {
    id: "ver-other",
    canonical_id: "acct-other",
    entity_type: "Account",
    tenant_id: "tenant-other",
    name: "Other Co",
    status: "active",
    payload: "{}",
    source_tool: "salesforce",
    source_id: "sf-1",
    evidence_refs: "[]",
    valid_until: null,
  },
];

const canonicalColumns = [
  "id",
  "canonical_id",
  "entity_type",
  "tenant_id",
  "name",
  "status",
  "payload",
  "source_connector",
  "source_record_id",
  "evidence_refs",
  "valid_until",
  "created_at",
  "updated_at",
].map((name) => ({ name }));

function edgeStore() {
  const membership = {
    id: "mem-1",
    tenant_id: TENANT,
    principal_id: PRINCIPAL,
    role: "owner",
    status: "active",
    email: "owner@example.com",
    metadata: JSON.stringify({ membership_source: "verified_identity", work_profile: { role: "cs-manager" } }),
  };
  const spineConfig = {
    tenant_id: TENANT,
    domains: "[]",
    industry: "saas",
    connected_connectors: "[]",
    schema_version: "1",
    updated_at: "2026-10-10T00:00:00.000Z",
  };
  return {
    prepare(sql: string) {
      const run = (args: unknown[]) => {
        if (sql.includes("PRAGMA table_info")) return { results: canonicalColumns };
        if (sql.includes("FROM spine_entities") && sql.includes("lower(entity_type)")) {
          const tenantId = args[0];
          const currentOnly = sql.includes("valid_until IS NULL");
          return {
            results: spineRows.filter(
              (row) => row.tenant_id === tenantId && (!currentOnly || row.valid_until == null)
            ),
          };
        }
        if (sql.includes("FROM workspaces")) return { results: [{ id: "ws-from-principal" }] };
        if (sql.includes("FROM tenant_users")) return { results: [membership] };
        if (sql.includes("FROM tenant_spine_config")) return { results: [spineConfig] };
        return { results: [] as unknown[] };
      };
      const statement = (args: unknown[]) => {
        const table = run(args);
        return {
          all: () => Promise.resolve(table),
          first: () => Promise.resolve(table.results[0] ?? null),
          run: () => Promise.resolve({ success: true, meta: { changes: 1 } }),
        };
      };
      return {
        ...statement([]),
        bind(...args: unknown[]) {
          return statement(args);
        },
      };
    },
  };
}

describe("op:canvas returns the ingested tenant Spine row", () => {
  beforeEach(() => {
    resetEffectiveConfigBootForTests();
  });

  it("answers the workbench from the verified principal and omits other tenants", async () => {
    const env = {
      DB: edgeStore(),
      ENVIRONMENT: "test",
      PROJECTION_INLINE_RESOLVERS: "true",
      DESCOPE_PROJECT_ID: "fixture-project",
      DESCOPE_MANAGEMENT_KEY: "fixture-management-key",
    } as unknown as Env;
    const canvas = new ProjectionCanvas({} as never, env);
    const result = await canvas.query({
      op: "canvas",
      bearerToken: "fixture-session-token",
      requestOrigin: "https://app.spineworkspace.com",
      canvas: { viewPath: "accounts", projectionId: "account-success" },
    });

    expect(result.status).toBe(200);
    const body = result.body as {
      payload: {
        workbench: {
          tenant_id: string;
          entities: Record<string, Array<Record<string, unknown>>>;
          provenance: { spine_read_path: string };
        };
      };
    };
    const entities = Object.values(body.payload.workbench.entities).flat();
    expect(body.payload.workbench.tenant_id).toBe(TENANT);
    expect(body.payload.workbench.provenance.spine_read_path).toBe("d1");
    expect(entities.map((entity) => entity.name)).toEqual(["Acme"]);
    expect(entities[0]).toMatchObject({
      id: "acct-acme",
      source_tool: "hubspot",
      metadata: { arr: 42000 },
    });
    expect(JSON.stringify(body)).not.toContain("Other Co");
    expect(JSON.stringify(body)).not.toContain("Old Acme");
  });
});
