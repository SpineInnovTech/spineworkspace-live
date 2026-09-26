import { describe, expect, it } from "vitest";

import { EntityAssembler } from "./entity-assembler";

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
