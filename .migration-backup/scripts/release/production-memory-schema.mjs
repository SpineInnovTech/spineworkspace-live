// Add only the reviewed organizational/personal memory tables. No table is rebuilt.
import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { DatabaseSync } from "node:sqlite";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { cloudflareClient } from "./frontend-routes.mjs";
import { readReleaseTargetConfigs } from "./circleci-release-plan.mjs";

export const DATABASE_ID = "782ba037-7c68-4ac8-ad0a-9e7f2ceab63a";
const ACCOUNT = "3b815e3cd31a7ce892c2c65ea8873387";
const SOURCES = ["sql-migrations/d1/026_org_memory_current.sql", "services/pipeline/migrations/0004_memory_promotion_audit.sql", "sql-migrations/d1/030_personal_memory_current.sql"];
export function memorySchema(root = process.cwd()) {
  const sql = SOURCES.map(path => readFileSync(resolve(root, path), "utf8")).join("\n");
  const statements = sql.replace(/--[^\n]*/g, "").split(";").map(s => s.trim()).filter(Boolean);
  if (statements.some(s => !/^CREATE (?:TABLE|INDEX) IF NOT EXISTS /i.test(s))) throw new Error("Memory schema must remain additive CREATE statements");
  const db = new DatabaseSync(":memory:");
  try {
    db.exec(sql);
    const names = db.prepare("SELECT name FROM sqlite_master WHERE type='table' ORDER BY name").all().map(row => row.name);
    if (JSON.stringify(names) !== JSON.stringify(["memory_promotion_audit", "org_memory", "personal_memory"])) throw new Error("Unexpected table in memory schema sources");
    const tables = Object.fromEntries(["org_memory", "memory_promotion_audit", "personal_memory"].map(name => [name, db.prepare(`PRAGMA table_info(${name})`).all()]));
    const indices = db.prepare("SELECT name FROM sqlite_master WHERE type='index' AND sql IS NOT NULL ORDER BY name").all().map(row => row.name);
    return { sql, tables, indices, sha256: createHash("sha256").update(sql).digest("hex") };
  } finally { db.close(); }
}
export function reviewMemoryInventory(schema, inventory) {
  const missing = [];
  for (const [name, expected] of Object.entries(schema.tables)) {
    const actual = inventory.tables[name];
    if (!Array.isArray(actual)) throw new Error(`Missing inventory for ${name}`);
    if (actual.length === 0) { missing.push(name); continue; }
    for (const column of expected) {
      const found = actual.find(item => item.name === column.name);
      if (!found || ["type", "notnull", "pk", "dflt_value"].some(key => found[key] !== column[key]))
        throw new Error(`Existing ${name}.${column.name} differs from the reviewed contract; explicit drift repair required`);
    }
  }
  if (!Array.isArray(inventory.indices)) throw new Error("Missing index inventory");
  return { missingTables: missing, missingIndices: schema.indices.filter(name => !inventory.indices.includes(name)) };
}
async function inventory(request) {
  const endpoint = `/accounts/${ACCOUNT}/d1/database/${DATABASE_ID}/query`;
  const query = async sql => {
    const results = await request("POST", endpoint, { sql });
    if (!Array.isArray(results) || results.length !== 1 || results[0].success !== true || !Array.isArray(results[0].results))
      throw new Error("D1 schema inventory was not confirmed");
    return results[0].results;
  };
  return {
    tables: {
      org_memory: await query("PRAGMA table_info(org_memory)"),
      memory_promotion_audit: await query("PRAGMA table_info(memory_promotion_audit)"),
      personal_memory: await query("PRAGMA table_info(personal_memory)"),
    },
    indices: (await query("SELECT name FROM sqlite_master WHERE type='index' AND tbl_name IN ('org_memory','memory_promotion_audit','personal_memory')")).map(row => row.name),
  };
}
export function assertMemoryApplyAuthority(env) {
  const branch = env.GITHUB_ACTIONS === "true" ? env.GITHUB_REF_NAME : env.CIRCLE_BRANCH;
  if (env.CI !== "true" || branch !== "main" || env.RELEASE_VALIDATE_ONLY === "true" || env.RELEASE_SCHEMA_PUBLISH !== "true" ||
    !["release", "hotfix"].includes(env.RELEASE_MODE) || !(env.CIRCLE_WORKFLOW_ID || env.GITHUB_RUN_ID))
    throw new Error("Memory schema apply requires the protected production publication job");
}
export async function runMemorySchema({ action, request, env = process.env, root = process.cwd() }) {
  if (!["preflight", "apply"].includes(action)) throw new Error("Expected preflight or apply");
  if (action === "apply") assertMemoryApplyAuthority(env);
  const config = readReleaseTargetConfigs(["pipeline"], root).pipeline.env.prod;
  if (config.name !== "spineworkspace-pipeline" || !config.d1_databases.some(binding => binding.binding === "CACHE_DB" && binding.database_id === DATABASE_ID))
    throw new Error("Unexpected production Pipeline database target");
  const continuity = readReleaseTargetConfigs(["continuity"], root).continuity.env.prod;
  if (continuity.name !== "spineworkspace-continuity" || !continuity.d1_databases.some(binding => binding.binding === "DB" && binding.database_id === DATABASE_ID))
    throw new Error("Unexpected production Continuity database target");
  const schema = memorySchema(root);
  const before = await inventory(request);
  const plan = reviewMemoryInventory(schema, before);
  const needsApply = plan.missingTables.length > 0 || plan.missingIndices.length > 0;
  if (action === "apply" && needsApply) {
    const results = await request("POST", `/accounts/${ACCOUNT}/d1/database/${DATABASE_ID}/query`, { sql: schema.sql });
    if (!Array.isArray(results) || results.length === 0 || results.some(result => result.success !== true))
      throw new Error("D1 memory schema creation was not confirmed; re-inventory before retry");
    const remaining = reviewMemoryInventory(schema, await inventory(request));
    if (remaining.missingTables.length || remaining.missingIndices.length) throw new Error("D1 memory schema readback incomplete");
  }
  return { databaseId: DATABASE_ID, sourceFiles: SOURCES, schemaSha256: schema.sha256, action, ...plan,
    applied: action === "apply" && needsApply, before, rollback: "Retain these additive tables and any received records when rolling back Workers." };
}
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const [action, output] = process.argv.slice(2);
  if (!output) throw new Error("A release evidence output path is required");
  runMemorySchema({ action, request: cloudflareClient() }).then(result => {
    writeFileSync(output, JSON.stringify(result, null, 2) + "\n");
    console.log(JSON.stringify({ action, applied: result.applied, missingTables: result.missingTables, schemaSha256: result.schemaSha256 }));
  }).catch(error => { console.error(error.message); process.exitCode = 1; });
}
