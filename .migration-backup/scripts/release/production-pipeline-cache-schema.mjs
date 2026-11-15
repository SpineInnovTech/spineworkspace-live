// Read-only publication prerequisite. This does not apply schema or certify
// existing cache rows; reconciliation remains the canonical Pipeline owner's job.
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { pathToFileURL } from "node:url";
import { cloudflareClient } from "./frontend-routes.mjs";
import { readReleaseTargetConfigs } from "./circleci-release-plan.mjs";

export const PIPELINE_CACHE_ACCOUNT = "3b815e3cd31a7ce892c2c65ea8873387";
export const PIPELINE_CACHE_DATABASE = "782ba037-7c68-4ac8-ad0a-9e7f2ceab63a";
export const PIPELINE_CACHE_SOURCE = "services/pipeline/migrations/0018_canonical_cache_handoffs.sql";
export const PIPELINE_CACHE_SOURCE_SHA256 = "b70ec6c869e58442c4fdc955470400f1dfed615052a4344e65182d866d6a3fa6";
const TABLE = "pipeline_entity_cache_handoffs";
const INVENTORY_SQL = `SELECT type,name,tbl_name,sql FROM sqlite_master WHERE name='${TABLE}' OR tbl_name='${TABLE}' ORDER BY type,name`;
const normalize = sql => sql.replace(/\bIF NOT EXISTS\s+/gi, "").replace(/\s+/g, " ").trim().replace(/;$/, "");

export function assertPipelineCacheTarget(config) {
  const prod = config?.env?.prod, bindings = prod?.d1_databases?.filter(item => item.binding === "CACHE_DB");
  if ((prod?.account_id ?? config?.account_id) !== PIPELINE_CACHE_ACCOUNT ||
      prod?.name !== "spineworkspace-pipeline" || bindings?.length !== 1 ||
      bindings[0].database_id !== PIPELINE_CACHE_DATABASE || bindings[0].database_name !== "spineworkspace-spine-cache")
    throw new Error("Unexpected production Pipeline CACHE_DB target");
}

export function pipelineCacheSchema(root = process.cwd()) {
  const sql = readFileSync(resolve(root, PIPELINE_CACHE_SOURCE), "utf8");
  const sha256 = createHash("sha256").update(sql).digest("hex");
  if (sha256 !== PIPELINE_CACHE_SOURCE_SHA256) throw new Error("Review changed Pipeline migration0018 before publication");
  const db = new DatabaseSync(":memory:");
  try {
    db.exec(sql);
    const definitions = db.prepare(INVENTORY_SQL).all();
    if (definitions.filter(row => row.type === "table").length !== 1 ||
        definitions.some(row => row.tbl_name !== TABLE || !["table", "index"].includes(row.type)))
      throw new Error("Unexpected Pipeline cache handoff schema");
    return { source: PIPELINE_CACHE_SOURCE, sha256, definitions };
  } finally { db.close(); }
}

export function reviewPipelineCacheInventory(schema, inventory) {
  if (!Array.isArray(inventory)) throw new Error("Pipeline cache schema inventory unavailable");
  if (!inventory.some(row => row.name === TABLE && row.type === "table"))
    throw new Error("Pipeline migration0018 prerequisite missing: pipeline_entity_cache_handoffs; apply the reviewed additive migration separately before publication; no automatic backfill");
  if (inventory.length !== schema.definitions.length) throw new Error("Pipeline cache handoff schema differs; explicit drift repair required");
  for (const expected of schema.definitions) {
    const matches = inventory.filter(row => row.name === expected.name);
    const actual = matches[0];
    if (matches.length !== 1 || actual.type !== expected.type || actual.tbl_name !== expected.tbl_name ||
        (expected.sql === null ? actual.sql !== null : typeof actual.sql !== "string" || normalize(actual.sql) !== normalize(expected.sql)))
      throw new Error("Pipeline cache handoff schema differs; explicit drift repair required");
  }
}

export async function runPipelineCacheSchema({ action, request, root = process.cwd() }) {
  if (action !== "preflight") throw new Error("Pipeline cache schema guard is read-only; expected preflight");
  assertPipelineCacheTarget(readReleaseTargetConfigs(["pipeline"], root).pipeline);
  const schema = pipelineCacheSchema(root);
  const response = await request("POST", `/accounts/${PIPELINE_CACHE_ACCOUNT}/d1/database/${PIPELINE_CACHE_DATABASE}/query`, { sql: INVENTORY_SQL });
  if (!Array.isArray(response) || response.length !== 1 || response[0].success !== true || !Array.isArray(response[0].results))
    throw new Error("Pipeline cache schema inventory was not confirmed");
  reviewPipelineCacheInventory(schema, response[0].results);
  return { schema: "spineworkspace/pipeline-cache-schema-prerequisite/v1", status: "READY", observedAt: new Date().toISOString(),
    accountId: PIPELINE_CACHE_ACCOUNT, databaseId: PIPELINE_CACHE_DATABASE,
    sourceFiles: [{ source: schema.source, sha256: schema.sha256 }], schemaSha256: schema.sha256,
    action, mutationPerformed: false, backfillPerformed: false, dataReconciliationVerified: false,
    inventory: response[0].results,
    limitation: "Schema only. Existing unmarked or legacy-diverged cache rows need explicit canonical-owner reconciliation; they are not certified by an empty table." };
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const [action, output] = process.argv.slice(2);
  if (!output) throw new Error("Pipeline cache schema evidence path required");
  runPipelineCacheSchema({ action, request: cloudflareClient() }).then(result => {
    writeFileSync(output, JSON.stringify(result, null, 2) + "\n");
    console.log(JSON.stringify({ status: result.status, schemaSha256: result.schemaSha256, dataReconciliationVerified: false }));
  }).catch(error => { console.error(error.message); process.exitCode = 1; });
}
