/**
 * Governed backfill: legacy D1-only Customer Zero Work entities → Neon canonical
 * spine_entities + spine_timeline (ADR-2026-09-15-01 record-to-store map).
 *
 * This is NOT a bulk copy. Every row goes through writeCanonicalEntity — the same
 * governed writer the runtime uses — which gives each backfilled entity:
 *   - bitemporal versioning (valid_from/valid_until)
 *   - a spine_timeline audit row (event_type=created, operation=insert)
 *   - payload-hash idempotency (re-runs are no-ops — deduplicated flag)
 *   - explicit provenance (source_connector='d1-backfill', source_record_id=D1 id)
 *
 * Usage:
 *   # Dry run (default — writes nothing, prints the plan):
 *   NEON_DATABASE_URL=... npx tsx scripts/migrate/backfill-d1-work-to-neon.ts
 *
 *   # Commit:
 *   NEON_DATABASE_URL=... npx tsx scripts/migrate/backfill-d1-work-to-neon.ts --commit
 *
 * D1 input: reads a JSON export produced by wrangler:
 *   npx wrangler d1 execute <db> --remote --json \
 *     --command "SELECT id, tenant_id, entity_type, name, status, data, metadata, source, source_tool, source_id, created_at, updated_at FROM spine_entities WHERE tenant_id='iw-customer-zero' AND entity_type='work'" \
 *     > /tmp/d1-work-export.json
 *   npx tsx scripts/migrate/backfill-d1-work-to-neon.ts --d1-export /tmp/d1-work-export.json
 *
 * The NEON_DATABASE_URL must target the canonical branch for that environment
 * (test proof: cz-test branch; never run --commit against prod without review).
 */

import { writeCanonicalEntity, type CanonicalEntityWrite, type PgExecutor } from "../../services/gateway/src/spine-postgres.ts";

const DRY_RUN = !process.argv.includes("--commit");
const EXPORT_FLAG = process.argv.indexOf("--d1-export");
const EXPORT_PATH = EXPORT_FLAG > -1 ? process.argv[EXPORT_FLAG + 1] : "/tmp/d1-work-export.json";
const TENANT = (process.env.BACKFILL_TENANT || "").trim();
if (!TENANT) {
  console.error("BACKFILL_TENANT is required — will not default to Customer Zero");
  process.exit(1);
}
const RUN_ID = `backfill-d1-work-${new Date().toISOString().slice(0, 10)}`;

interface D1Row {
  id: string;
  tenant_id: string;
  entity_type: string;
  name: string | null;
  status: string | null;
  data: string | null;
  metadata: string | null;
  source: string | null;
  source_tool: string | null;
  source_id: string | null;
  created_at: string | null;
  updated_at: string | null;
}

function loadD1Export(path: string): D1Row[] {
  const raw = JSON.parse(readFileSync(path, "utf8"));
  // wrangler --json emits [{ success, results: [...] }]
  const rows = Array.isArray(raw) ? raw[0]?.results : raw.results;
  if (!Array.isArray(rows)) throw new Error(`No results[] in ${path}`);
  return rows as D1Row[];
}

function toCanonicalWrite(row: D1Row): CanonicalEntityWrite {
  const payload = row.data
    ? JSON.parse(row.data)
    : row.metadata
      ? JSON.parse(row.metadata)
      : {};
  return {
    canonicalId: row.id, // keep the D1 id as the canonical_id — continuity, not new identity
    entityType: row.entity_type || "work",
    tenantId: row.tenant_id,
    name: row.name ?? payload.title ?? null,
    status: row.status ?? payload.status ?? "open",
    payload,
    canonicalFields: {
      backfilled_from: "d1",
      backfill_run: RUN_ID,
      original_source: row.source ?? row.source_tool ?? null,
      original_source_id: row.source_id ?? null,
      d1_created_at: row.created_at ?? null,
      d1_updated_at: row.updated_at ?? null,
    },
    sourceConnector: "d1-backfill",
    sourceRecordId: row.id,
    evidenceRefs: [`d1:spine_entities/${row.id}`],
    correlationId: RUN_ID,
    actor: {
      type: "migration",
      id: RUN_ID,
      connector: "spine-backfill",
    },
  };
}

async function main() {
  const fs = await import("node:fs");
  const rows = loadD1Export(EXPORT_PATH);
  console.log(`[${RUN_ID}] ${rows.length} D1 work rows for ${TENANT} — mode: ${DRY_RUN ? "DRY RUN" : "COMMIT"}`);

  if (DRY_RUN) {
    for (const r of rows) console.log(`  would backfill: ${r.id} (${r.name ?? r.entity_type}, status=${r.status})`);
    console.log("Dry run complete. Re-run with --commit to write.");
    return;
  }

  const url = process.env.NEON_DATABASE_URL;
  if (!url) throw new Error("NEON_DATABASE_URL required for --commit");

  const { Client } = await import("pg");
  const client = new Client({ connectionString: url });
  await client.connect();
  const exec: PgExecutor = async (text, params) => {
    const res = await client.query(text, params as unknown[]);
    return { rows: res.rows as Record<string, unknown>[] };
  };

  let wrote = 0, deduped = 0, failed = 0;
  const results: { id: string; canonicalId: string; version: number; deduplicated: boolean }[] = [];
  for (const row of rows) {
    try {
      const result = await writeCanonicalEntity(exec, toCanonicalWrite(row));
      results.push({ id: row.id, ...result });
      result.deduplicated ? deduped++ : wrote++;
      console.log(`  ${result.deduplicated ? "dedup" : "wrote"} ${row.id} → v${result.version}`);
    } catch (err) {
      failed++;
      console.error(`  FAILED ${row.id}:`, String(err).slice(0, 200));
    }
  }

  // Reconciliation evidence: one summary entity recording the run.
  await writeCanonicalEntity(exec, {
    canonicalId: `ent_ev_${RUN_ID.replace(/[^a-zA-Z0-9]/g, "").slice(0, 20)}`,
    entityType: "execution_evidence",
    tenantId: TENANT,
    name: `D1→Neon Work backfill ${RUN_ID}`,
    status: "completed",
    payload: { run: RUN_ID, rows: rows.length, wrote, deduplicated: deduped, failed, results },
    sourceConnector: "d1-backfill",
    sourceRecordId: RUN_ID,
    correlationId: RUN_ID,
    actor: { type: "migration", id: RUN_ID, connector: "spine-backfill" },
  });

  await client.end();
  console.log(`Done. wrote=${wrote} deduplicated=${deduped} failed=${failed} — evidence entity + timeline rows appended`);
}

import { readFileSync } from "node:fs";
main().catch((e) => { console.error(e); process.exit(1); });
