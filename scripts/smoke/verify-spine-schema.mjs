#!/usr/bin/env node
/**
 * verify-spine-schema.mjs — Spine canonical-schema verification (cycle 2, G4).
 *
 * Applies the ONLY complete local SQL chain — sql-migrations/d1/*.sql — from zero
 * into an in-memory SQLite database (same engine Cloudflare D1 uses) and asserts:
 *
 *   APPLY   : every file applies cleanly from zero (REQUIRED — currently 001/002 fail)
 *   REQUIRED: invariants derived from LIVE CODE, not docs:
 *             R1 spine_connector_catalog columns match services/spine/src/index.ts SELECT
 *             R2 governance_proposals(tenant_id, status) exists (queried by neon-workbench.ts)
 *   DOCTRINE: invariants from the canonical model (v2 / 081 / contract):
 *             D1 spine_entities 080-shape (append-only: id, canonical_id, entity_type,
 *                tenant_id, version, valid_from, valid_until)
 *             D2 tenant_id present on canonical tables (presence check, not NOT NULL)
 *             D3 provenance columns (source_connector, source_record_id, evidence_refs)
 *             D4 idempotency — re-applying the applied set adds no objects (full object-set stability)
 *
 * Exit: 0 only when EVERY file applies AND every REQUIRED+DOCTRINE invariant passes.
 *       Otherwise 1 with a structured report (this is the honest current state).
 *
 * Run:  NODE_OPTIONS=--experimental-sqlite node scripts/smoke/verify-spine-schema.mjs
 * Deps: node:sqlite (Node >= 22.5 with the flag), node:fs — nothing else.
 */
import { DatabaseSync } from "node:sqlite";
import { readdirSync, readFileSync } from "node:fs";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");
const chainDir = join(root, "sql-migrations", "d1");

// ── Live-code-derived invariants (REQUIRED) ────────────────────────────────
const CATALOG_COLUMNS = [
  // services/spine/src/index.ts connector_registry SELECT (L28-52)
  "connector_id",
  "key",
  "name",
  "category",
  "provider",
  "auth_type",
  "status",
  "logo_url",
  "description",
  "documentation_url",
  "supported_entities_jsonb",
  "event_types_jsonb",
  "capabilities_jsonb",
  "sync_config_jsonb",
  "fields_jsonb",
  "created_at",
  "updated_at",
];
const GOVERNANCE_COLUMNS = ["id", "tenant_id", "status", "created_at", "updated_at"]; // neon-workbench.ts L477 + test mirror

// ── Doctrine-derived invariants (080-canonical shape) ───────────────────────
const SPINE_ENTITIES_080 = [
  "id",
  "canonical_id",
  "entity_type",
  "tenant_id",
  "version",
  "valid_from",
  "valid_until",
];
const PROVENANCE_COLUMNS = ["source_connector", "source_record_id", "evidence_refs"];
const MIN_EXPECTED_TABLES = 100; // auditor baseline: 109 tables from the d1/ chain

function tableNames(db) {
  return db
    .prepare(
      "SELECT name FROM sqlite_master WHERE type IN ('table','view') AND name NOT LIKE 'sqlite_%' ORDER BY name"
    )
    .all()
    .map((r) => r.name);
}
function tableColumns(db, name) {
  try {
    return db
      .prepare(`PRAGMA table_info(${JSON.stringify(name)})`)
      .all()
      .map((r) => r.name);
  } catch {
    return null;
  }
}

const db = new DatabaseSync(":memory:");
const files = readdirSync(chainDir)
  .filter((f) => f.endsWith(".sql"))
  .sort();

function objectInventory(db) {
  return db
    .prepare(
      "SELECT type, name FROM sqlite_master WHERE name NOT LIKE 'sqlite_%' ORDER BY type, name"
    )
    .all()
    .map((r) => `${r.type}:${r.name}`);
}

const applyReport = [];
let firstPassObjects = [];
for (const f of files) {
  const sql = readFileSync(join(chainDir, f), "utf8");
  try {
    db.exec(sql);
    applyReport.push({ file: f, ok: true, error: null });
  } catch (e) {
    applyReport.push({ file: f, ok: false, error: String(e.message || e).split("\n")[0] });
    try {
      db.exec("ROLLBACK");
    } catch {
      /* no open txn */
    }
  }
}
firstPassObjects = objectInventory(db);

// Idempotency pass: re-apply the initially-successful set; expect no growth/no errors.
let idempotent = true;
let idemErrors = [];
const okFiles = applyReport.filter((r) => r.ok).map((r) => r.file);
for (const f of okFiles) {
  try {
    db.exec(readFileSync(join(chainDir, f), "utf8"));
  } catch (e) {
    idempotent = false;
    idemErrors.push(`${f}: ${String(e.message || e).split("\n")[0]}`);
  }
}
const secondPassObjects = objectInventory(db);
const firstPassTables = firstPassObjects.filter((o) => o.startsWith("table:")).length;
const secondPassTables = secondPassObjects.filter((o) => o.startsWith("table:")).length;
const objectsStable = JSON.stringify(firstPassObjects) === JSON.stringify(secondPassObjects);

// ── Invariant evaluation ────────────────────────────────────────────────────
const inv = [];
function check(id, label, pass, detail) {
  inv.push({ id, label, pass: !!pass, detail: detail || "" });
}

const catalogCols = tableColumns(db, "spine_connector_catalog");
const cols = tableColumns(db, "spine_entities");
check(
  "R1",
  "spine_connector_catalog matches index.ts SELECT columns",
  catalogCols !== null && CATALOG_COLUMNS.every((c) => catalogCols.includes(c)),
  catalogCols && catalogCols.length > 0
    ? `catalog cols present: ${catalogCols.length}; missing: ${CATALOG_COLUMNS.filter((c) => !catalogCols.includes(c)).join(", ") || "none"}`
    : "spine_connector_catalog absent from d1/ chain"
);

const govCols = tableColumns(db, "governance_proposals");
check(
  "R2",
  "governance_proposals exists with tenant_id+status",
  govCols !== null && GOVERNANCE_COLUMNS.every((c) => govCols.includes(c)),
  govCols ? `cols: ${govCols.join(",")}` : "table absent from d1/ chain"
);

const seCols = cols || [];
check(
  "D1",
  "spine_entities 080 append-only shape",
  seCols.length > 0 && SPINE_ENTITIES_080.every((c) => seCols.includes(c)),
  seCols.length ? `spine_entities cols: ${seCols.join(",")}` : "spine_entities absent"
);

check(
  "D2",
  "tenant_id present on canonical tables",
  seCols.includes("tenant_id"),
  seCols.length ? "tenant_id in spine_entities columns" : "n/a"
);

check(
  "D3",
  "provenance columns on spine_entities",
  PROVENANCE_COLUMNS.every((c) => seCols.includes(c)),
  seCols.length
    ? `provenance present: ${PROVENANCE_COLUMNS.filter((c) => seCols.includes(c)).join(",") || "none"}`
    : "n/a"
);

check(
  "D4",
  "idempotency (re-apply adds no objects)",
  idempotent && objectsStable,
  `objects ${firstPassObjects.length} -> ${secondPassObjects.length} (tables ${firstPassTables} -> ${secondPassTables})${idemErrors.length ? "; re-apply errors: " + idemErrors.join(" | ") : ""}`
);

const failedFiles = applyReport.filter((r) => !r.ok);
const requiredFails = inv.filter((i) => i.id.startsWith("R") && !i.pass);
const doctrineFails = inv.filter((i) => i.id.startsWith("D") && !i.pass);
const overall =
  failedFiles.length === 0 && requiredFails.length === 0 && doctrineFails.length === 0;

// ── Report ──────────────────────────────────────────────────────────────────
console.log("=== verify:spine-schema ===");
console.log(`Chain: ${chainDir} (${files.length} files) -> node:sqlite :memory: (D1 engine)`);
for (const r of applyReport)
  console.log(`[apply] ${r.ok ? "OK  " : "FAIL"} ${r.file}${r.error ? " — " + r.error : ""}`);
console.log(
  `Files: ${applyReport.length} total, ${applyReport.length - failedFiles.length} OK, ${failedFiles.length} FAIL`
);
console.log(`Tables after first pass: ${firstPassTables} (baseline ${MIN_EXPECTED_TABLES})`);
for (const i of inv)
  console.log(`[inv]  ${i.pass ? "PASS" : "FAIL"} ${i.id} ${i.label} — ${i.detail}`);
console.log(
  overall
    ? "RESULT: PASS — canonical D1 chain applies from zero; all invariants hold."
    : `RESULT: FAIL — ${failedFiles.length} file(s) failed to apply, ${requiredFails.length} required + ${doctrineFails.length} doctrine invariant(s) unmet.`
);
process.exit(overall ? 0 : 1);
