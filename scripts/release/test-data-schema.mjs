// Compile reviewed TEST additions. Never executes SQL or selects a remote target.
import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const OUTBOX_SOURCE = "sql-migrations/100_pipeline_outbox_and_tenant_promotion_policy.sql";
const DOMAIN_SOURCE = "services/pipeline/migrations/0003_entity_spine.sql";
const DOMAIN_TABLES = ["decide_data", "build_data", "grow_data", "run_data", "cross_data"];

function read(root, path) {
  return readFileSync(resolve(root, path), "utf8");
}

// Fixed, repository-owned DDL sources only. Extract named CREATE statements,
// excluding destructive historical rebuilds, cleanup and duplicate ALTERs.
function creates(root, path, tables) {
  const source = read(root, path).replace(/--[^\n]*/g, "");
  const statements = [
    ...source.matchAll(/CREATE\s+(?:TABLE|(?:UNIQUE\s+)?INDEX)\s+[\s\S]*?;/gi),
  ].map((m) => m[0]);
  const selected = [];
  for (const table of tables) {
    const definition = statements.find((s) =>
      new RegExp(`^CREATE\\s+TABLE\\s+(?:IF NOT EXISTS\\s+)?${table}\\s*\\(`, "i").test(s)
    );
    if (!definition) throw new Error(`Missing reviewed table ${table} in ${path}`);
    selected.push(
      definition,
      ...statements.filter(
        (s) =>
          /^CREATE\s+(?:UNIQUE\s+)?INDEX/i.test(s) &&
          new RegExp(`\\bON\\s+${table}\\s*\\(`, "i").test(s)
      )
    );
  }
  return (
    `-- Source: ${path}\n` +
    selected
      .map((s) => s.replace(/^CREATE (TABLE|INDEX) (?!IF NOT EXISTS)/i, "CREATE $1 IF NOT EXISTS "))
      .join("\n") +
    "\n"
  );
}

export function compileTestDataSchema(kind, root = fileURLToPath(new URL("../../", import.meta.url))) {
  const outbox = creates(root, OUTBOX_SOURCE, ["pipeline_outbox_events"]);
  let sql;
  if (kind === "canonical") {
    sql = read(root, "sql-migrations/080_canonical_spine_entities.sql") + "\n" + outbox;
  } else if (kind === "operational") {
    let domains = creates(root, DOMAIN_SOURCE, DOMAIN_TABLES);
    for (const table of DOMAIN_TABLES) {
      domains = domains.replace(
        `CREATE TABLE IF NOT EXISTS ${table} (`,
        `CREATE TABLE IF NOT EXISTS ${table} (\n    tenant_id TEXT NOT NULL,`
      );
      domains += `CREATE INDEX IF NOT EXISTS idx_${table}_tenant ON ${table}(tenant_id, type);\n`;
    }
    sql = [
      read(root, "sql-migrations/d1/026_org_memory_current.sql"),
      creates(root, "services/pipeline/migrations/0004_memory_promotion_audit.sql", [
        "memory_promotion_audit",
      ]),
      outbox,
      domains,
      creates(root, "sql-migrations/103_work_canonical_retry_outbox.sql", [
        "pipeline_work_retry_events",
      ]),
      creates(root, "sql-migrations/008_d1_edge_cache.sql", ["entity360_cache"]),
      creates(root, "services/pipeline/migrations/0010_canonical_spine.sql", [
        "pipeline_quarantine",
        "spine_schema_registry",
      ]),
    ].join("\n");
  } else throw new Error("Schema kind must be operational or canonical");
  return {
    sql: sql + "\n",
    sha256: createHash("sha256")
      .update(sql + "\n")
      .digest("hex"),
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  if (process.argv[3] !== "--output" || !process.argv[4])
    throw new Error("Usage: test-data-schema.mjs <operational|canonical> --output <local.sql>");
  const { sql, sha256 } = compileTestDataSchema(process.argv[2]);
  writeFileSync(process.argv[4], sql);
  console.log(
    JSON.stringify({ output: process.argv[4], kind: process.argv[2], sha256, remoteApplied: false })
  );
}
