// Apply only reviewed, additive connection and activation operational tables.
// No provider credentials move. A missing authorization column is added with
// a pending default; existing records never gain consent through schema repair.
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { pathToFileURL } from "node:url";
import { readReleaseTargetConfigs } from "./circleci-release-plan.mjs";
import { cloudflareClient } from "./frontend-routes.mjs";

export const DATABASE_ID = "782ba037-7c68-4ac8-ad0a-9e7f2ceab63a";
const ACCOUNT = "3b815e3cd31a7ce892c2c65ea8873387";
const SOURCES = [
  "sql-migrations/d1/031_managed_connection_intents.sql",
  "sql-migrations/d1/033_personal_hubspot_company_grants.sql",
  "services/tenants/migrations/0012_workspace_activations.sql",
  "services/tenants/migrations/0013_activation_runs.sql",
];
const AUTHORIZATION_REPAIR = "sql-migrations/d1/036_connection_authorization_fail_closed.sql";
const TABLE_NAMES = [
  "managed_connection_flows", "managed_connection_intents", "personal_hubspot_company_grants",
  "platform_activation_evidence", "platform_activation_runs", "platform_activation_steps",
  "platform_hydration_plans", "workspace_activations",
];
const INVENTORY_SQL = `SELECT type, name, tbl_name, sql FROM sqlite_master
  WHERE type IN ('table','index') AND tbl_name IN ('${TABLE_NAMES.join("','")}') ORDER BY type, name`;
const CONNECTION_COLUMNS_SQL = "SELECT name FROM pragma_table_info('tenant_connections')";
const REQUIRED_CONNECTION_COLUMNS = [
  "id", "tenant_id", "workspace_id", "owner_actor_id", "provider", "connector_id", "connection_type",
  "authorization_status", "status", "granted_scopes", "last_checked_at", "created_at", "updated_at",
];

function normalizeDdl(sql) {
  // Preserve literal case: uppercasing 'production' changes a CHECK contract.
  return sql.replace(/\bIF NOT EXISTS\s+/gi, "").replace(/\s+/g, " ").trim();
}

export function managedConnectionsSchema(root = process.cwd()) {
  const sql = SOURCES.map(source => readFileSync(resolve(root, source), "utf8")).join("\n");
  const statements = sql.replace(/--[^\n]*/g, "").split(";").map(s => s.trim()).filter(Boolean);
  if (statements.some(s => !/^CREATE (?:TABLE|(?:UNIQUE )?INDEX) IF NOT EXISTS /i.test(s)))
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
  const readRows = async (sql) => {
    const result = await request("POST", endpoint, { sql });
    if (!Array.isArray(result) || result.length !== 1 || result[0].success !== true || !Array.isArray(result[0].results))
      throw new Error("D1 managed connection schema inventory was not confirmed");
    return result[0].results;
  };
  const schema = managedConnectionsSchema(root);
  const before = await readRows(INVENTORY_SQL);
  const plan = reviewManagedConnectionsInventory(schema, before);
  const columns = new Set((await readRows(CONNECTION_COLUMNS_SQL)).map(row => row.name));
  const authorizationRepairRequired = !columns.has("authorization_status");
  const missingConnectionColumns = REQUIRED_CONNECTION_COLUMNS.filter(column => column !== "authorization_status" && !columns.has(column));
  if (missingConnectionColumns.length) {
    throw new Error(`Personal HubSpot grants require the connection authorization schema. Missing tenant_connections columns: ${missingConnectionColumns.join(", ")}`);
  }
  const repairSql = readFileSync(resolve(root, AUTHORIZATION_REPAIR), "utf8");
  if (repairSql.replace(/--[^\n]*/g, "").replace(/\s+/g, " ").trim() !==
      "ALTER TABLE tenant_connections ADD COLUMN authorization_status TEXT NOT NULL DEFAULT 'pending';")
    throw new Error("Connection authorization repair must only add a fail-closed pending column");
  const needsApply = authorizationRepairRequired || plan.missingTables.length > 0 || plan.missingIndices.length > 0;
  if (action === "apply" && needsApply) {
    const result = await request("POST", endpoint, { sql: (authorizationRepairRequired ? `${repairSql}\n` : "") + schema.sql });
    if (!Array.isArray(result) || result.length === 0 || result.some(item => item.success !== true))
      throw new Error("D1 managed connection schema creation was not confirmed; re-inventory before retry");
    const repairedColumns = await readRows(CONNECTION_COLUMNS_SQL);
    if (!repairedColumns.some(row => row.name === "authorization_status")) throw new Error("Connection authorization repair readback incomplete");
    const remaining = reviewManagedConnectionsInventory(schema, await readRows(INVENTORY_SQL));
    if (remaining.missingTables.length || remaining.missingIndices.length) throw new Error("D1 managed connection schema readback incomplete");
  }
  return { databaseId: DATABASE_ID, sourceFiles: [...SOURCES, AUTHORIZATION_REPAIR],
    authorizationRepairRequired, authorizationRepairSha256: createHash("sha256").update(repairSql).digest("hex"), schemaSha256: schema.sha256, action, ...plan,
    applied: action === "apply" && needsApply, before,
    rollback: "Retain the additive connection and activation tables when rolling back the Gateway." };
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const [action, output] = process.argv.slice(2);
  if (!output) throw new Error("A release evidence output path is required");
  runManagedConnectionsSchema({ action, request: cloudflareClient() }).then(result => {
    writeFileSync(output, JSON.stringify(result, null, 2) + "\n");
    console.log(JSON.stringify({ action, applied: result.applied, missingTables: result.missingTables, schemaSha256: result.schemaSha256 }));
  }).catch(error => { console.error(error.message); process.exitCode = 1; });
}
