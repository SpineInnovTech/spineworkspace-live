import { describe, expect, it, vi } from "vitest";
import { verifyOutcome } from "./outcome-verification";

type Row = Record<string, unknown>;

/**
 * Minimal D1 stub for the verifier's only query — the spine_entities
 * projection read-back. Rows are matched on tenant + source_id/id.
 */
function createDb(entities: Row[] = []) {
  const stmt = (sql: string, binds: unknown[]) => ({
    first: vi.fn(async () => {
      if (sql.includes("FROM spine_entities")) {
        return (
          entities.find(
            (e) =>
              e.tenant_id === binds[0] &&
              (e.source_id === binds[1] || e.id === binds[2])
          ) || null
        );
      }
      return null;
    }),
    all: vi.fn(async () => ({ results: [] })),
    run: vi.fn(async () => ({ success: true })),
  });
  return {
    prepare: (sql: string) => {
      const s = stmt(sql, []);
      return {
        bind: (...binds: unknown[]) => stmt(sql, binds),
        first: s.first,
        all: s.all,
        run: s.run,
      };
    },
  };
}

const PKG = {
  package_id: "pkg-1",
  created_at: "2026-09-29T10:00:00.000Z",
  payload_json: JSON.stringify({
    action: { kind: "update", target: "acct-7" },
    resolved_routes: [{ capabilityId: "crm.account.update", provider: "salesforce" }],
  }),
};

const DISPATCHED = "2026-09-29T10:00:00.000Z";
const NOW = "2026-09-29T10:05:00.000Z";

describe("verifyOutcome", () => {
  it("reconciles when the write target materialized post-dispatch", async () => {
    const db = createDb([
      {
        id: "e1",
        tenant_id: "t1",
        source_id: "acct-7",
        entity_type: "account",
        status: "active",
        updated_at: "2026-09-29T10:04:00.000Z",
        data: JSON.stringify({ name: "Acme" }),
      },
    ]);
    const v = await verifyOutcome(db as never, "t1", PKG, { status: "success" }, DISPATCHED, NOW);
    expect(v.state).toBe("reconciled");
    expect(v.verifiedAt).toBe(NOW);
    expect(v.matchedCount).toBe(1);
    expect(v.observationSources).toContain("provider_read_back");
  });

  it("is unverifiable when no channel observed anything", async () => {
    const db = createDb([]);
    const v = await verifyOutcome(db as never, "t1", PKG, { status: "success" }, DISPATCHED, NOW);
    expect(v.state).toBe("unverifiable");
    expect(v.verifiedAt).toBeUndefined();
  });

  it("a stale projection row is not an observation", async () => {
    const db = createDb([
      {
        id: "e1",
        tenant_id: "t1",
        source_id: "acct-7",
        entity_type: "account",
        status: "active",
        updated_at: "2026-09-29T09:00:00.000Z", // predates dispatch
        data: JSON.stringify({ name: "Acme" }),
      },
    ]);
    const v = await verifyOutcome(db as never, "t1", PKG, { status: "success" }, DISPATCHED, NOW);
    expect(v.state).toBe("unverifiable");
    expect(v.verifiedAt).toBeUndefined();
  });

  it("reporter-structured observed effects can reconcile a create", async () => {
    const createPkg = {
      ...PKG,
      payload_json: JSON.stringify({
        action: { kind: "create", target: "New Task" },
        resolved_routes: [{ capabilityId: "crm.task.create", provider: "hubspot" }],
      }),
    };
    const db = createDb([]);
    const v = await verifyOutcome(
      db as never,
      "t1",
      createPkg,
      {
        status: "success",
        reconciliation: {
          observed_effects: [
            {
              kind: "crm_task",
              operation: "create",
              target_type: "hubspot_task",
              target_id: "hs-991",
            },
          ],
        },
      },
      DISPATCHED,
      NOW
    );
    expect(v.state).toBe("reconciled");
    expect(v.verifiedAt).toBe(NOW);
    expect(v.observationSources).toContain("provider_response");
  });

  it("undeclared capability families (e.g. delete today) are unverifiable, not failed", async () => {
    // No crm.task.delete tool exists in the catalog — no expectation can be
    // declared, so the claim is unverifiable rather than contradicted.
    const deletePkg = {
      ...PKG,
      payload_json: JSON.stringify({
        action: { kind: "delete", target: "task-5" },
        resolved_routes: [{ capabilityId: "crm.task.delete", provider: "hubspot" }],
      }),
    };
    const db = createDb([
      {
        id: "task-5",
        tenant_id: "t1",
        source_id: "task-5",
        entity_type: "task",
        status: "active",
        updated_at: "2026-09-29T10:04:00.000Z",
        data: "{}",
      },
    ]);
    const v = await verifyOutcome(db as never, "t1", deletePkg, { status: "success" }, DISPATCHED, NOW);
    expect(v.state).toBe("unverifiable");
    expect(v.verifiedAt).toBeUndefined();
  });

  it("mixed matched + unobserved effects partially reconcile", async () => {
    // account.update observes via projection; task.create's targetId is
    // provider-minted so no read-back can confirm it without reporter evidence.
    const multiPkg = {
      ...PKG,
      payload_json: JSON.stringify({
        action: { kind: "update", target: "acct-7" },
        resolved_routes: [
          { capabilityId: "crm.account.update", provider: "salesforce" },
          { capabilityId: "crm.task.create", provider: "salesforce" },
        ],
      }),
    };
    const db = createDb([
      {
        id: "e1",
        tenant_id: "t1",
        source_id: "acct-7",
        entity_type: "account",
        status: "active",
        updated_at: "2026-09-29T10:04:00.000Z",
        data: "{}",
      },
    ]);
    const v = await verifyOutcome(db as never, "t1", multiPkg, { status: "success" }, DISPATCHED, NOW);
    expect(v.expectedCount).toBe(2);
    expect(v.matchedCount).toBe(1);
    expect(v.state).toBe("partially_reconciled");
    expect(v.verifiedAt).toBeUndefined();
  });

  it("a failure claim contradicted by the projection still verifies the effects", async () => {
    const db = createDb([
      {
        id: "e1",
        tenant_id: "t1",
        source_id: "acct-7",
        entity_type: "account",
        status: "active",
        updated_at: "2026-09-29T10:04:00.000Z",
        data: "{}",
      },
    ]);
    const v = await verifyOutcome(db as never, "t1", PKG, { status: "failure" }, DISPATCHED, NOW);
    // Effects provably landed despite the failure claim — verified, and the
    // caller flags the contradiction downstream.
    expect(v.state).toBe("reconciled");
  });

  it("is unverifiable when routes carry no catalog effect signature", async () => {
    const unknownPkg = {
      ...PKG,
      payload_json: JSON.stringify({
        action: { kind: "sync", target: "x" },
        resolved_routes: [{ capabilityId: "not.in.catalog", provider: "nope" }],
      }),
    };
    const db = createDb([]);
    const v = await verifyOutcome(db as never, "t1", unknownPkg, { status: "success" }, DISPATCHED, NOW);
    expect(v.state).toBe("unverifiable");
  });

  it("attribute assertions from reporter effects can mismatch", async () => {
    const db = createDb([]);
    const v = await verifyOutcome(
      db as never,
      "t1",
      PKG,
      {
        status: "success",
        reconciliation: {
          observed_effects: [
            {
              kind: "crm_account",
              operation: "create", // wrong operation — does not correspond to expected update
              target_type: "salesforce_account",
              target_id: "acct-7",
            },
          ],
        },
      },
      DISPATCHED,
      NOW
    );
    expect(v.state).toBe("reconciliation_failed");
    expect(v.mismatchReasons.join(",")).toContain("no_observed_effect");
  });

  it("E2E-G05: reconciles immediately via targeted pointReadBack when edge projection is stale", async () => {
    const db = createDb([]); // No edge projection row yet
    const v = await verifyOutcome(
      db as never,
      "t1",
      PKG,
      { status: "success" },
      DISPATCHED,
      NOW,
      {
        pointReadBack: async (targetId) => ({
          kind: "crm_account",
          operation: "update",
          targetType: "salesforce_account",
          targetId,
          observedAt: NOW,
          source: "provider_read_back",
        }),
      }
    );
    expect(v.state).toBe("reconciled");
    expect(v.verifiedAt).toBe(NOW);
    expect(v.matchedCount).toBe(1);
    expect(v.observationSources).toContain("provider_read_back");
  });
});
