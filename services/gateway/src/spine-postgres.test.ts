import { describe, expect, it } from "vitest";
import { writeCanonicalEntity, type CanonicalEntityWrite } from "./spine-postgres";

/** Fake pg executor — records statements, answers the version lookup. */
function fakeExec(existing?: { id: string; version: number; payload: string | null }) {
  const calls: { text: string; params: unknown[] }[] = [];
  const exec = async <T = Record<string, unknown>>(text: string, params: unknown[] = []) => {
    calls.push({ text, params });
    if (text.includes("SELECT id, version, payload FROM spine_entities")) {
      return { rows: (existing ? [existing] : []) as T[] };
    }
    if (text.includes("RETURNING id")) {
      return { rows: [{ id: "uuid-new" }] as T[] };
    }
    return { rows: [] as T[] };
  };
  return { exec, calls };
}

const baseWrite: CanonicalEntityWrite = {
  canonicalId: "ent_ev_pkg123",
  entityType: "execution_evidence",
  tenantId: "tenant-cz",
  name: "verify deploy via devin",
  status: "verified",
  payload: { handoff_id: "pkg1", status: "success" },
  canonicalFields: { status: "verified" },
  sourceConnector: "execution",
  sourceRecordId: "evidence:pkg1",
  evidenceRefs: ["ent_ev_pkg123"],
  actor: { type: "host_execution", id: "pkg1", connector: "devin" },
  correlationId: "oc_1",
};

describe("writeCanonicalEntity — governed Neon write contract", () => {
  it("rejects unscoped writes (tenant required)", async () => {
    const { exec } = fakeExec();
    await expect(
      writeCanonicalEntity(exec, { ...baseWrite, tenantId: "" })
    ).rejects.toThrow("canonical_write_tenant_required");
  });

  it("inserts version 1 with audit row for a new entity", async () => {
    const { exec, calls } = fakeExec();
    const res = await writeCanonicalEntity(exec, baseWrite);
    expect(res).toMatchObject({ version: 1, deduplicated: false, canonicalId: "ent_ev_pkg123" });

    const insert = calls.find((c) => c.text.includes("INSERT INTO spine_entities"));
    expect(insert).toBeTruthy();
    // tenant_id is bound, never interpolated — R20 tenant scoping
    expect(insert!.params![2]).toBe("tenant-cz");
    expect(insert!.text).not.toContain("tenant-cz");
    expect(insert!.params![3]).toBe(1); // version 1
    expect(insert!.params![0]).toBe("ent_ev_pkg123");
    const timeline = calls.find((c) => c.text.includes("INSERT INTO spine_timeline"));
    expect(timeline).toBeTruthy();
    expect(timeline!.params![5]).toBe("created");
    expect(calls[0].text).toBe("BEGIN");
    expect(calls[calls.length - 1].text).toBe("COMMIT");
  });

  it("closes the current version and appends v2 for an update", async () => {
    const { exec, calls } = fakeExec({ id: "uuid-old", version: 1, payload: '{"old":true}' });
    const res = await writeCanonicalEntity(exec, baseWrite);
    expect(res.version).toBe(2);
    const close = calls.find((c) => c.text.includes("UPDATE spine_entities"));
    expect(close).toBeTruthy();
    expect(close!.params).toContain("uuid-old");
    const timeline = calls.find((c) => c.text.includes("INSERT INTO spine_timeline"));
    expect(timeline!.params![5]).toBe("updated");
    expect(timeline!.params![6]).toBe("append");
  });

  it("deduplicates identical payloads (idempotent retry, no new version)", async () => {
    const payload = JSON.stringify(baseWrite.payload);
    const { exec, calls } = fakeExec({ id: "uuid-same", version: 3, payload });
    const res = await writeCanonicalEntity(exec, baseWrite);
    expect(res).toMatchObject({ version: 3, deduplicated: true });
    expect(calls.some((c) => c.text.includes("INSERT INTO spine_entities"))).toBe(false);
  });

  it("rolls back on failure", async () => {
    const calls: string[] = [];
    const exec = async (text: string) => {
      calls.push(text);
      if (text.includes("INSERT INTO spine_entities")) throw new Error("boom");
      return { rows: [] as never[] };
    };
    await expect(writeCanonicalEntity(exec, baseWrite)).rejects.toThrow("boom");
    expect(calls[calls.length - 1]).toBe("ROLLBACK");
  });
});
