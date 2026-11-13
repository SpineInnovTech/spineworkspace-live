import { describe, expect, it } from "vitest";

import { EntityAssembler } from "./entity-assembler";
import { mapSpineEntityToView } from "../types/index";

const neonRow = {
  id: "row-1",
  tenant_id: "iw-customer-zero",
  entity_type: "Account",
  canonical_id: "canon_3y9j5a",
  version: 3,
  name: "Acme Demo",
  status: "active",
  payload: JSON.stringify({ arr: 120000 }),
  source_connector: "salesforce",
  source_record_id: "acct_demo_001",
  evidence_refs: "[]",
  // Neon bigint epoch (ms) — pg returns int8 as a digit string.
  created_at: "1790000000000",
  updated_at: "1790000500000",
  canonical_fields: null,
};

describe("EntityAssembler — injected Spine reader (Hyperdrive path)", () => {
  it("does not treat a Pipeline API payload as the projection", async () => {
    const fetch = async () => {
      throw new Error("pipeline must not be called");
    };
    const assembler = new EntityAssembler({
      PIPELINE: { fetch },
      SPINE_ENTITY_READER: async () => [neonRow],
    });
    const entities = await assembler.assemble({
      tenant_id: "iw-customer-zero",
      department: "sales",
    } as any);
    expect(assembler.lastReadPath).toBe("hyperdrive");
    expect(entities[0]?.id).toBe("canon_3y9j5a");
  });

  it("returns an empty projection when the only source is a Pipeline API", async () => {
    const assembler = new EntityAssembler({
      PIPELINE: {
        fetch: async () =>
          new Response(JSON.stringify([{ id: "api-only", entity_type: "account", name: "Live" }]), {
            status: 200,
          }),
      },
    });
    const entities = await assembler.assemble({
      tenant_id: "iw-customer-zero",
      department: "sales",
    } as any);
    expect(entities).toEqual([]);
    expect(assembler.lastReadPath).toBe("none");
  });

  it("reads through SPINE_ENTITY_READER, scoped to the tenant, and records the path", async () => {
    const calls: Array<{ tenantId: string; entityTypes: readonly string[]; limit: number }> = [];
    const assembler = new EntityAssembler({
      SPINE_ENTITY_READER: async (req: {
        tenantId: string;
        entityTypes: readonly string[];
        limit: number;
      }) => {
        calls.push(req);
        return [neonRow];
      },
    });

    const entities = await assembler.assemble({
      tenant_id: "iw-customer-zero",
      department: "sales",
    } as any);

    expect(calls).toHaveLength(1);
    expect(calls[0].tenantId).toBe("iw-customer-zero");
    expect(calls[0].entityTypes).toContain("account");
    expect(assembler.lastReadPath).toBe("hyperdrive");

    expect(entities).toHaveLength(1);
    expect(entities[0]).toMatchObject({
      id: "canon_3y9j5a",
      entity_type: "Account",
      tenant_id: "iw-customer-zero",
      name: "Acme Demo",
      source_tool: "salesforce",
    });
    // bigint-epoch timestamps must not degrade to NaN / "now".
    expect(entities[0].created_at).toBe(1790000000);
  });

  it("falls back to D1 when the Spine reader throws", async () => {
    const assembler = new EntityAssembler({
      SPINE_ENTITY_READER: async () => {
        throw new Error("hyperdrive unavailable");
      },
      DB: {
        prepare: (sql: string) => ({
          all: async () => ({ results: sql.startsWith("PRAGMA") ? [] : [] }),
          bind: () => ({ all: async () => ({ results: [] }) }),
        }),
      },
    });

    await assembler.assemble({ tenant_id: "iw-customer-zero", department: "sales" } as any);
    expect(assembler.lastReadPath).toBe("d1");
  });
});

type D1Call = { sql: string; args: unknown[] };

function d1With(columns: { name: string }[], rowsFor: (call: D1Call) => unknown[]) {
  const calls: D1Call[] = [];
  const db = {
    prepare: (sql: string) => ({
      all: async () => ({ results: sql.startsWith("PRAGMA") ? columns : [] }),
      bind: (...args: unknown[]) => ({
        all: async () => {
          const call = { sql, args };
          calls.push(call);
          return { results: rowsFor(call) };
        },
      }),
    }),
  };
  return { db, calls };
}

describe("EntityAssembler — D1 spine read into the canvas", () => {
  it("uses a source Name when the canonical name column is empty", () => {
    const view = mapSpineEntityToView({
      canonical_id: "acct-1",
      entity_type: "organization",
      tenant_id: "tenant-from-principal",
      version: 1,
      valid_from: "2026-01-01T00:00:00.000Z",
      valid_until: null,
      payload: { Name: "Acme Corp", source_tool: "salesforce", source_id: "001xx" },
      evidence_refs: [],
      permissions: { readers: [], writers: [], deleters: [], capabilities: [] },
      metadata: {
        tags: [],
        labels: {},
        custom: {},
        created_at: "2026-01-01T00:00:00.000Z",
        updated_at: "2026-01-01T00:00:00.000Z",
        created_by: "system",
        updated_by: "system",
      },
    });
    expect(view.name).toBe("Acme Corp");
    expect(view.source_tool).toBe("salesforce");
  });

  it("maps a current canonical pipeline row and ignores other tenants", async () => {
    const canonicalColumns = [
      "id",
      "canonical_id",
      "entity_type",
      "tenant_id",
      "version",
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
    const { db, calls } = d1With(canonicalColumns, (call) => {
      if (call.args[0] !== "tenant-from-principal") return [];
      return [
        {
          id: "ver-2",
          canonical_id: "acct-acme",
          entity_type: "Account",
          tenant_id: "tenant-from-principal",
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
          created_at: 1790000000,
          updated_at: 1790000100,
        },
      ];
    });

    const assembler = new EntityAssembler({ DB: db });
    const entities = await assembler.assemble({
      tenant_id: "tenant-from-principal",
      department: "sales",
    } as any);

    expect(assembler.lastReadPath).toBe("d1");
    const select = calls.find((call) => call.sql.includes("FROM spine_entities"));
    expect(select?.sql).toContain("payload AS payload");
    expect(select?.sql).toContain("source_connector AS source_tool");
    expect(select?.sql).toContain("source_record_id AS source_id");
    expect(select?.sql).toContain("lower(entity_type)");
    expect(select?.sql).toContain("valid_until IS NULL");
    expect(select?.args[0]).toBe("tenant-from-principal");
    expect(select?.args).toContain("account");

    expect(entities).toHaveLength(1);
    expect(entities[0]).toMatchObject({
      id: "acct-acme",
      entity_type: "Account",
      tenant_id: "tenant-from-principal",
      name: "Acme",
      source_tool: "hubspot",
      source_id: "hs-9",
      arr: 42000,
    });
    expect(entities[0].provenance).toMatchObject({
      source_tool_id: "hubspot",
      raw_id: "companies",
    });
  });

  it("still reads the legacy workbench shape (source + data)", async () => {
    const legacyColumns = ["id", "tenant_id", "entity_type", "name", "source", "source_id", "status", "data", "metadata"].map(
      (name) => ({ name })
    );
    const { db, calls } = d1With(legacyColumns, () => [
      {
        id: "row-legacy",
        canonical_id: "row-legacy",
        entity_type: "account",
        tenant_id: "tenant-from-principal",
        name: "Legacy Co",
        status: "active",
        data: JSON.stringify({ arr: 10 }),
        metadata: "{}",
        source_tool: "salesforce",
        source_id: "sf-1",
        evidence_refs: null,
        created_at: "2026-10-10T00:00:00.000Z",
        updated_at: "2026-10-10T00:00:00.000Z",
      },
    ]);

    const assembler = new EntityAssembler({ DB: db });
    const entities = await assembler.assemble({
      tenant_id: "tenant-from-principal",
      department: "sales",
    } as any);

    const select = calls.find((call) => call.sql.includes("FROM spine_entities"));
    expect(select?.sql).toContain("data AS data");
    expect(select?.sql).toContain("source AS source_tool");
    expect(select?.sql).not.toContain("valid_until");
    expect(entities[0]).toMatchObject({
      name: "Legacy Co",
      source_tool: "salesforce",
      source_id: "sf-1",
      arr: 10,
    });
  });
});
