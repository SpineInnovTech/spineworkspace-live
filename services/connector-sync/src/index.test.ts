import { describe, expect, it, vi } from "vitest";
import {
  buildSyncMessage,
  getFullSyncDelayMs,
  normalizeSyncPhase,
  resolveSchemaEntityTypes,
  safeParseJson,
  updateSyncCheckpoint,
} from "./index";

function makeD1(row: unknown) {
  return {
    prepare: vi.fn((sql: string) => ({
      bind: vi.fn((...binds: unknown[]) => ({
        first: vi.fn(async () => row),
        run: vi.fn(async () => ({ success: true, sql, binds })),
      })),
    })),
  };
}

describe("connector sync contracts", () => {
  it("normalizes supported initial-sync phases and rejects unknown values", () => {
    expect(normalizeSyncPhase("CREAMY")).toBe("creamy");
    expect(normalizeSyncPhase("needed")).toBe("full");
    expect(normalizeSyncPhase("delta")).toBeUndefined();
  });

  it("builds a versioned queue message with tenant/provider identity", () => {
    const message = buildSyncMessage({
      tenantId: "tenant-1",
      provider: "salesforce",
      entityTypes: ["account", "contact"],
      phase: "creamy",
      jobId: "job-1",
    });

    expect(message).toEqual(
      expect.objectContaining({
        message_version: 1,
        tenant_id: "tenant-1",
        provider: "salesforce",
        connector_instance_id: "salesforce-tenant-1",
        entity_types: ["account", "contact"],
        phase: "creamy",
        job_id: "job-1",
        attempt: 0,
      })
    );
    expect(message.message_id).toBeTruthy();
    expect(message.trace_id).toContain("sync-tenant-1-");
  });

  it("uses a safe full-sync delay when configuration is invalid", () => {
    expect(getFullSyncDelayMs({ FULL_SYNC_DELAY_HOURS: "12" } as never)).toBe(
      12 * 60 * 60 * 1000
    );
    expect(getFullSyncDelayMs({ FULL_SYNC_DELAY_HOURS: "not-a-number" } as never)).toBe(
      36 * 60 * 60 * 1000
    );
  });

  it("parses D1 JSON fields without throwing on malformed content", () => {
    expect(safeParseJson('{"enabled":true}', {})).toEqual({ enabled: true });
    expect(safeParseJson("not-json", { fallback: true })).toEqual({ fallback: true });
    expect(safeParseJson(null, [])).toEqual([]);
  });

  it("intersects tenant schema entity types with provider capabilities", async () => {
    const db = makeD1({
      connector_configs: JSON.stringify({
        salesforce: { entityTypes: ["account", "renewal", "unsupported"] },
      }),
      allowed_entity_types: JSON.stringify(["contact"]),
    });

    const entities = await resolveSchemaEntityTypes(
      { DB: db } as never,
      "tenant-1",
      "salesforce"
    );

    expect(entities).toEqual(["account", "renewal"]);
  });

  it("persists cursor and written-record progress in checkpoint updates", async () => {
    const db = makeD1(null);

    await updateSyncCheckpoint({ DB: db } as never, "checkpoint-1", {
      records_processed: 10,
      records_written: 8,
      cursor_value: "next-page",
      status: "partial",
    });

    const sql = db.prepare.mock.calls[0][0];
    expect(sql).toContain("records_processed = ?");
    expect(sql).toContain("records_written = ?");
    expect(sql).toContain("cursor_value = ?");
    expect(sql).not.toContain("last_cursor");
  });
});
