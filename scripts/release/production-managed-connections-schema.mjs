// Apply only the reviewed, additive personal connection-intent tables.
// This never migrates provider credentials or alters legacy connection records.
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { pathToFileURL } from "node:url";
import { readReleaseTargetConfigs } from "./circleci-release-plan.mjs";
import { cloudflareClient } from "./frontend-routes.mjs";

export const DATABASE_ID = "782ba037-7c68-4ac8-ad0a-9e7f2ceab63a";
const ACCOUNT = "3b815e3cd31a7ce892c2c65ea8873387";
const SOURCE = "sql-migrations/d1/031_managed_connection_intents.sql";
const TABLE_NAMES = ["managed_connection_flows", "managed_connection_intents"];
const INVENTORY_SQL = "SELECT type, name, tbl_name, sql FROM sqlite_master WHERE type IN ('table','index') AND tbl_name IN ('managed_connection_intents','managed_connection_flows') ORDER BY type, name";

function normalizeDdl(sql) {
  // Preserve literal case: uppercasing 'production' changes a CHECK contract.
  return sql.replace(/\bIF NOT EXISTS\s+/gi, "").replace(/\s+/g, " ").trim();
}

export function managedConnectionsSchema(root = process.cwd()) {
  const sql = readFileSync(resolve(root, SOURCE), "utf8");
  const statements = sql.replace(/--[^\n]*/g, "").split(";").map(s => s.trim()).filter(Boolean);
  if (statements.some(s => !/^CREATE (?:TABLE|INDEX) IF NOT EXISTS /i.test(s)))
    throw new Error("Managed connection schema must remain additive CREATE statements");
  const db = new DatabaseSync(":memory:");
  try {
    db.exec(sql);
    const names = db.prepare("SELECT name FROM sqlite_master WHERE type='table' ORDER BY name").all().map(row => row.name);
    if (JSON.stringify(names) !== JSON.stringify(TABLE_NAMES)) throw new Error("Unexpected table in managed connection schema");
    const definitions = db.prepare(INVENTORY_SQL).all().filter(row => row.sql !== null);
    return { sql, definitions, sha256: createHash("sha256").update(sql).digest("hex") };
  } finally { db.close(); }
}

export function reviewManagedConnectionsInventory(schema, inventory) {
  if (!Array.isArray(inventory)) throw new Error("Managed connection schema inventory is missing");
  const missingTables = [], missingIndices = [];
  for (const expected of schema.definitions) {
    const actual = inventory.find(item => item.name === expected.name && item.type === expected.type);
    if (!actual) {
      (expected.type === "table" ? missingTables : missingIndices).push(expected.name);
      continue;
    }
    // Verify CHECKs, unique owner boundaries and foreign keys too. Comparing
    // columns alone would accept a table that silently lost those constraints.
    if (actual.tbl_name !== expected.tbl_name || typeof actual.sql !== "string" ||
      normalizeDdl(actual.sql) !== normalizeDdl(expected.sql))
      throw new Error(`Existing ${expected.name} differs from the reviewed contract; explicit drift repair required`);
  }
  return { missingTables, missingIndices };
}

export function assertManagedConnectionsApplyAuthority(env) {
  const branch = env.GITHUB_ACTIONS === "true" ? env.GITHUB_REF_NAME : env.CIRCLE_BRANCH;
  if (env.CI !== "true" || branch !== "main" || env.RELEASE_VALIDATE_ONLY === "true" || env.RELEASE_SCHEMA_PUBLISH !== "true" ||
    !["release", "hotfix"].includes(env.RELEASE_MODE) || !(env.CIRCLE_WORKFLOW_ID || env.GITHUB_RUN_ID))
    throw new Error("Managed connection schema apply requires the protected production publication job");
}

export async function runManagedConnectionsSchema({ action, request, env = process.env, root = process.cwd() }) {
  if (!["preflight", "apply"].includes(action)) throw new Error("Expected preflight or apply");
  if (action === "apply") assertManagedConnectionsApplyAuthority(env);
  const gateway = readReleaseTargetConfigs(["gateway"], root).gateway.env.prod;
  if (gateway.name !== "spineworkspace-gateway" || !gateway.d1_databases.some(binding => binding.binding === "DB" && binding.database_id === DATABASE_ID))
    throw new Error("Unexpected production Gateway database target");
  const endpoint = `/accounts/${ACCOUNT}/d1/database/${DATABASE_ID}/query`;
  const inventory = async () => {
    const result = await request("POST", endpoint, { sql: INVENTORY_SQL });
    if (!Array.isArray(result) || result.length !== 1 || result[0].success !== true || !Array.isArray(result[0].results))
      throw new Error("D1 managed connection schema inventory was not confirmed");
    return result[0].results;
  };
  const schema = managedConnectionsSchema(root);
  const before = await inventory();
  const plan = reviewManagedConnectionsInventory(schema, before);
  const needsApply = plan.missingTables.length > 0 || plan.missingIndices.length > 0;
  if (action === "apply" && needsApply) {
    const result = await request("POST", endpoint, { sql: schema.sql });
    if (!Array.isArray(result) || result.length === 0 || result.some(item => item.success !== true))
      throw new Error("D1 managed connection schema creation was not confirmed; re-inventory before retry");
    const remaining = reviewManagedConnectionsInventory(schema, await inventory());
    if (remaining.missingTables.length || remaining.missingIndices.length) throw new Error("D1 managed connection schema readback incomplete");
  }
  return { databaseId: DATABASE_ID, sourceFiles: [SOURCE], schemaSha256: schema.sha256, action, ...plan,
    applied: action === "apply" && needsApply, before,
    rollback: "Retain these additive tables and connection intents when rolling back the Gateway." };
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const [action, output] = process.argv.slice(2);
  if (!output) throw new Error("A release evidence output path is required");
  runManagedConnectionsSchema({ action, request: cloudflareClient() }).then(result => {
    writeFileSync(output, JSON.stringify(result, null, 2) + "\n");
    console.log(JSON.stringify({ action, applied: result.applied, missingTables: result.missingTables, schemaSha256: result.schemaSha256 }));
  }).catch(error => { console.error(error.message); process.exitCode = 1; });
}
