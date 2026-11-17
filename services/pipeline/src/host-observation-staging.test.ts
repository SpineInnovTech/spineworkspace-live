import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
import { afterEach, describe, expect, it } from "vitest";
import { stageHostObservation } from "./host-observation-staging";

// The reviewed production memory schema (scripts/release/production-memory-schema.mjs sources).
const SCHEMA = [
  "../../../sql-migrations/d1/026_org_memory_current.sql",
  "../migrations/0004_memory_promotion_audit.sql",
].map((path) => readFileSync(new URL(path, import.meta.url), "utf8"));

const open: DatabaseSync[] = [];
afterEach(() => open.splice(0).forEach((db) => db.close()));

type Statement = { query: string; values: unknown[] };

/** Minimal D1 over node:sqlite; batch is one transaction like D1. */
function d1(sql: DatabaseSync): D1Database {
  const statement = (query: string, values: unknown[] = []) => ({
    query,
    values,
    bind: (...args: unknown[]) => statement(query, args),
    first: async () => sql.prepare(query).get(...(values as never[])) ?? null,
    all: async () => ({ results: sql.prepare(query).all(...(values as never[])) }),
    run: async () => {
      const result = sql.prepare(query).run(...(values as never[]));
      return { success: true, meta: { changes: Number(result.changes) } };
    },
  });
  return {
    prepare: (query: string) => statement(query),
    batch: async (statements: Statement[]) => {
      sql.exec("BEGIN");
      try {
        const results = statements.map((s) => {
          const result = sql.prepare(s.query).run(...(s.values as never[]));
          return { success: true, meta: { changes: Number(result.changes) } };
        });
        sql.exec("COMMIT");
        return results;
      } catch (error) {
        sql.exec("ROLLBACK");
        throw error;
      }
    },
  } as unknown as D1Database;
}

function database() {
  const sql = new DatabaseSync(":memory:");
  open.push(sql);
  for (const migration of SCHEMA) sql.exec(migration);
  return { sql, db: d1(sql) };
}

const message = (metadata: Record<string, unknown> = {}) => ({
  tenant_id: "tenant-fixture",
  source: "ai:mcp:github",
  source_type: "host_observation",
  payload: {
    _entity_type: "pull_request",
    source_id: "fixture-org/fixture-repo#1",
    title: "Fixture pull request observed by a host",
    body: "Fixture summary only.",
    reported_host: "hermes",
    evidence_refs: ["https://example.test/pull/1"],
    observation: { state: "OPEN" },
  },
  metadata: {
    trace_id: "trace-fixture-1",
    actor_id: "person-fixture",
    workspace_id: "workspace-fixture",
    host: "hermes",
    provider: "github",
    oauth_client_id: "dyn_fixtureclient",
    extracted_at: "2026-11-17T09:41:42.000Z",
    ...metadata,
  },
});

describe("host observation staging keeps the three identities distinct", () => {
  it("records the initiating person, verified host and submitting client on the review candidate", async () => {
    const { sql, db } = database();
    const id = await stageHostObservation(db, message());
    const row = sql
      .prepare("SELECT governance_state, requested_by, request_source, metadata FROM org_memory WHERE id = ?")
      .get(id) as { governance_state: string; requested_by: string; request_source: string; metadata: string };
    expect(row).toMatchObject({ governance_state: "staging", requested_by: "person-fixture", request_source: "host_observation" });
    expect(JSON.parse(row.metadata)).toMatchObject({
      trace_id: "trace-fixture-1",
      initiated_by_user_id: "person-fixture",
      executing_host_id: "hermes",
      submitted_by_client_id: "dyn_fixtureclient",
      reported_host: "hermes",
    });
    const audit = sql.prepare("SELECT COUNT(*) AS n FROM memory_promotion_audit WHERE id = ?").get(`audit:${id}`) as { n: number };
    expect(Number(audit.n)).toBe(1);
  });

  it("leaves host and client empty when the token carried no verified host, keeping the reported label separate", async () => {
    const { sql, db } = database();
    const id = await stageHostObservation(db, message({ host: null, oauth_client_id: null }));
    const metadata = JSON.parse(
      (sql.prepare("SELECT metadata FROM org_memory WHERE id = ?").get(id) as { metadata: string }).metadata
    );
    expect(metadata).toMatchObject({ executing_host_id: null, submitted_by_client_id: null, reported_host: "hermes" });
  });

  it("stages a network retry once", async () => {
    const { sql, db } = database();
    const first = await stageHostObservation(db, message());
    const retry = await stageHostObservation(db, message({ trace_id: "trace-fixture-retry" }));
    expect(retry).toBe(first);
    expect(Number((sql.prepare("SELECT COUNT(*) AS n FROM org_memory").get() as { n: number }).n)).toBe(1);
  });

  it("refuses a candidate without a verified person and workspace", async () => {
    const { db } = database();
    await expect(stageHostObservation(db, message({ actor_id: "" }))).rejects.toThrow("host_observation_provenance_required");
    await expect(stageHostObservation(db, message({ workspace_id: "" }))).rejects.toThrow("host_observation_provenance_required");
  });
});
