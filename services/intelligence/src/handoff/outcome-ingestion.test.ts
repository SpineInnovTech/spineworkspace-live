/**
 * ingestOutcome — ContinuityRun reachability (G-20)
 *
 * Proves that the handoff outcome path ACTUALLY advances the linked
 * ContinuityRun stage in Neon (spine.continuity_runs) when a NEON_SQL binding
 * is supplied — the binding the intelligence worker now populates from
 * env.DATABASE_URL on the /api/v1/handoff/outcome route. This closes the review
 * gap where ingestOutcome had no in-repo caller and NEON_SQL was never
 * populated, leaving the stage advance unreachable.
 */

import { describe, it, expect } from "vitest";
import { ingestOutcome, type OutcomeEvent } from "./outcome-ingestion";

/**
 * Mock D1 backing the handoff package + outcome tables. `handoff_packages`
 * carries a linked `continuity_run_id` so the advancer resolves a run.
 */
function makeMockD1() {
  const state = { current: "AWAITING_OUTCOME" as string };
  const batches: unknown[][] = [];
  const runs: Array<Record<string, unknown>> = [];

  const db = {
    prepare(sql: string) {
      return {
        bind(...args: unknown[]) {
          return {
            first: async () => {
              if (sql.includes("FROM outcome_events")) return null; // no prior idempotency row
              if (sql.includes("SELECT state FROM handoff_packages"))
                return { state: state.current };
              if (sql.includes("SELECT package_id, tenant_id, state FROM handoff_packages"))
                return { package_id: args[0], tenant_id: "tenant-1", state: state.current };
              if (sql.startsWith("SELECT * FROM handoff_packages"))
                return { package_id: args[0], continuity_run_id: "run-acme-001", state: state.current };
              if (sql.includes("SELECT state FROM handoff_packages")) return { state: state.current };
              return null;
            },
            run: async () => {
              runs.push({ sql, args });
              return {};
            },
          };
        },
      };
    },
    async batch(stmts: unknown[]) {
      batches.push(stmts);
      state.current = "COMPLETED";
      return [];
    },
  };
  return { db: db as unknown as D1Database, batches, runs };
}

function makeNeonSql() {
  const queries: string[] = [];
  const handler = (strings: TemplateStringsArray, ..._values: unknown[]) => {
    queries.push(strings.join("?").replace(/\s+/g, " ").trim());
    return Promise.resolve([] as any[]);
  };
  (handler as any).queries = queries;
  return handler as any;
}

const baseEvent = (): OutcomeEvent => ({
  handoff_id: "550e8400-e29b-41d4-a716-446655440000",
  status: "success",
  evidence: [{ kind: "log", details: { ok: true } }],
  source: "customer-agent",
  idempotency_key: "idem-1",
  occurred_at: new Date().toISOString(),
});

describe("ingestOutcome — ContinuityRun advance reachability (G-20)", () => {
  it("advances the ContinuityRun stage in Neon when NEON_SQL is populated", async () => {
    const { db } = makeMockD1();
    const neonSql = makeNeonSql();

    const result = await ingestOutcome(baseEvent(), "tenant-1", {
      D1: db,
      NEON_SQL: neonSql,
    });

    expect(result.status).toBe(200);
    expect(result.body.package_state).toBe("COMPLETED");

    // The seam actually reached Neon and advanced the continuity run stage.
    const q = neonSql.queries.find((s: string) => s.includes("spine.continuity_runs"));
    expect(q).toBeDefined();
    expect(q).toContain("UPDATE spine.continuity_runs");
    expect(q).toContain("WHERE run_id =");
  });

  it("still succeeds (no Neon write) when NEON_SQL is absent — best-effort/non-fatal", async () => {
    const { db } = makeMockD1();

    const result = await ingestOutcome(baseEvent(), "tenant-1", { D1: db });

    expect(result.status).toBe(200);
    expect(result.body.package_state).toBe("COMPLETED");
  });
});
