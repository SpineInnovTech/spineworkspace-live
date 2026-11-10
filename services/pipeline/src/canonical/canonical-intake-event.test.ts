import { describe, expect, it, vi } from "vitest";
import { CanonicalSpineWriter } from "./canonical-writer";

const event = { id: "a".repeat(64), hash: "b".repeat(64), workspaceId: "workspace-a" };
const record = { id: "row-a", tenant_id: "tenant-a", type: "account", source_tool: "hubspot",
  source_id: "company-a", data: { name: "Fixture" } };

describe("admitted canonical event boundary", () => {
  it.each([
    { ...event, id: "" },
    { ...event, id: "A".repeat(64) },
    { ...event, hash: "wrong" },
    { ...event, workspaceId: "   " },
    { ...event, workspaceId: "w".repeat(257) },
  ])("rejects malformed admitted identity before any database call", async (inputEvent) => {
    const sql = vi.fn(async () => []);
    const result = await new CanonicalSpineWriter(sql).write(record, { inputEvent });
    expect(result).toMatchObject({ success: false, neon_written: false, error: "canonical_intake_identity_invalid" });
    expect(sql).not.toHaveBeenCalled();
  });

  it("does not expose provider contents in database diagnostics", async () => {
    const sql = vi.fn(async () => { throw new Error("fixture database error: customer-private-payload"); });
    const result = await new CanonicalSpineWriter(sql).write(record, { inputEvent: event });
    expect(result.error).toBe("canonical_intake_commit_unconfirmed");
    expect(JSON.stringify(result)).not.toContain("customer-private-payload");
    expect(sql).toHaveBeenCalledTimes(1);
  });

  it.each([{ rows: [] }, { rows: [{}] }, { rows: [{ replayed: "true" }] }])("rejects malformed command acknowledgement before readback or handoff", async ({ rows }) => {
    const sql = vi.fn(async () => rows);
    expect(await new CanonicalSpineWriter(sql).write(record, { inputEvent: event }))
      .toMatchObject({ success: false, error: "canonical_intake_commit_unconfirmed" });
    expect(sql).toHaveBeenCalledTimes(1);
  });

  it("requires independent canonical readback even after an accepted command", async () => {
    const sql = vi.fn().mockResolvedValueOnce([{ replayed: false }]).mockResolvedValueOnce([]);
    expect(await new CanonicalSpineWriter(sql).write(record, { inputEvent: event }))
      .toMatchObject({ success: false, error: "canonical_intake_readback_unconfirmed" });
    expect(sql).toHaveBeenCalledTimes(2);
  });
});
