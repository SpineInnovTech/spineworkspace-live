// Read-only prerequisites for explicit human Personal continuity and durable
// pre-dispatch refusals. This never applies migrations or expands a release batch.
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { DatabaseSync } from "node:sqlite";
import { cloudflareClient } from "./frontend-routes.mjs";
import { readReleaseTargetConfigs, SERVICES } from "./circleci-release-plan.mjs";
export const CONTINUITY_ACCOUNT = "3b815e3cd31a7ce892c2c65ea8873387";
export const PERSONAL_DATABASE = "782ba037-7c68-4ac8-ad0a-9e7f2ceab63a";
export const GOVERN_DATABASE = "49434cc3-9378-40e5-85ba-f5d6be5d9352";
export const CONTINUITY_SOURCES = Object.freeze({
  personal: {
    path: "services/pipeline/migrations/0019_personal_continuity.sql",
    sha256: "8245b02df13e49cdccbce39924fd7dd3ce0f91a8704ad4bef31b9f251e10212d",
  },
  refusal: {
    path: "services/govern/migrations/003_execution_refusals.sql",
    sha256: "9bc35e3f7cea4f1bdcccd09d2e24b2fcc7fa95d1f2fa6fb4d7e1ea0104b16b72",
  },
  authority: {
    path: "sql-migrations/d1/013_capability_fabric_authority.sql",
    sha256: "6d69cd7e88cd506c404a05fb6fa09919829441ef18c978553327af4dd747e7aa",
  },
});
const tables = {
  personal: ["personal_memory_records", "personal_memory_commands"],
  refusal: ["execution_refusals", "execution_reconciliations"],
};
const query = (kind) =>
  `SELECT type,name,tbl_name,sql FROM sqlite_master WHERE tbl_name IN (${tables[kind].map((t) => `'${t}'`).join(",")}) ORDER BY type,name`;
const normalize = (sql) =>
  sql
    .replace(/\bIF NOT EXISTS\s+/gi, "")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/;$/, "");
export function requiredContinuitySchemas(targets) {
  if (
    !Array.isArray(targets) ||
    targets.length !== new Set(targets).size ||
    targets.some((s) => !SERVICES.includes(s))
  )
    throw new Error("Expected distinct reviewed release targets");
  return [
    ...(targets.some((s) => ["pipeline", "gateway", "platform", "intelligence"].includes(s))
      ? ["personal"]
      : []),
    ...(targets.some((s) => ["govern", "hermes", "gateway", "platform", "intelligence"].includes(s))
      ? ["refusal"]
      : []),
  ];
}
function lane(configs, target) {
  const config = configs[target],
    prod = config?.env?.prod;
  if (
    !prod ||
    prod.name !== `spineworkspace-${target}` ||
    (prod.account_id ?? config.account_id) !== CONTINUITY_ACCOUNT
  )
    throw new Error(`Unexpected production ${target} lane`);
  return prod;
}
function database(configs, target, name, id, label) {
  const bindings = lane(configs, target).d1_databases?.filter((b) => b.binding === name);
  if (
    bindings?.length !== 1 ||
    bindings[0].database_id !== id ||
    bindings[0].database_name !== label
  )
    throw new Error(`Unexpected production ${target}.${name} database target`);
}
function service(configs, target, name, owner) {
  const bindings = lane(configs, target).services?.filter((b) => b.binding === name);
  if (
    bindings?.length !== 1 ||
    bindings[0].service !== `spineworkspace-${owner}` ||
    bindings[0].environment ||
    bindings[0].entrypoint
  )
    throw new Error(`Unexpected production ${target}.${name} service target`);
}
export function assertContinuityTargets(configs, kinds) {
  database(configs, "gateway", "DB", PERSONAL_DATABASE, "spineworkspace-spine-cache");
  if (kinds.includes("personal")) {
    database(configs, "pipeline", "CACHE_DB", PERSONAL_DATABASE, "spineworkspace-spine-cache");
    database(configs, "mcp-connector", "DB", PERSONAL_DATABASE, "spineworkspace-spine-cache");
    database(configs, "intelligence", "D1", PERSONAL_DATABASE, "spineworkspace-spine-cache");
    service(configs, "gateway", "PIPELINE", "pipeline");
    service(configs, "gateway", "MCP_CONNECTOR", "mcp-connector");
    service(configs, "gateway", "INTELLIGENCE", "intelligence");
    service(configs, "intelligence", "PIPELINE", "pipeline");
  }
  if (kinds.includes("refusal")) {
    database(configs, "govern", "DB", GOVERN_DATABASE, "spineworkspace-canonical-spine");
    database(configs, "govern", "CONNECTIONS_DB", PERSONAL_DATABASE, "spineworkspace-spine-cache");
    service(configs, "gateway", "GOVERN", "govern");
    service(configs, "hermes", "GOVERN", "govern");
    service(configs, "govern", "INTEGRATION_MANAGEMENT", "integration-management-mcp");
  }
}
function source(kind, root) {
  const definition = CONTINUITY_SOURCES[kind],
    sql = readFileSync(resolve(root, definition.path), "utf8");
  if (createHash("sha256").update(sql).digest("hex") !== definition.sha256)
    throw new Error(`Review changed continuity migration: ${definition.path}`);
  return { ...definition, sql };
}
export function continuitySchema(kind, root = process.cwd()) {
  if (!Object.hasOwn(tables, kind)) throw new Error("Unknown continuity schema");
  const inputs =
    kind === "personal"
      ? [source("personal", root)]
      : [source("authority", root), source("refusal", root)];
  const db = new DatabaseSync(":memory:");
  try {
    for (const input of inputs) db.exec(input.sql);
    const definitions = db.prepare(query(kind)).all();
    if (
      definitions.filter((d) => d.type === "table").length !== 2 ||
      definitions.some((d) => !["table", "index", "trigger"].includes(d.type))
    )
      throw new Error("Unexpected continuity schema definition");
    return {
      kind,
      databaseId: kind === "personal" ? PERSONAL_DATABASE : GOVERN_DATABASE,
      sourceFiles: inputs.map(({ sql: _sql, ...entry }) => entry),
      definitions,
      inventorySql: query(kind),
    };
  } finally {
    db.close();
  }
}
export function reviewContinuityInventory(schema, inventory) {
  if (!Array.isArray(inventory)) throw new Error("Continuity schema inventory unavailable");
  for (const name of tables[schema.kind])
    if (!inventory.some((row) => row.type === "table" && row.name === name))
      throw new Error(
        `Continuity prerequisite missing: ${name}; apply the separately reviewed migration before publication; no automatic legacy adoption`
      );
  if (inventory.length !== schema.definitions.length)
    throw new Error("Continuity schema drift; explicit review required");
  for (const expected of schema.definitions) {
    const matches = inventory.filter((row) => row.name === expected.name),
      actual = matches[0];
    if (
      matches.length !== 1 ||
      actual.type !== expected.type ||
      actual.tbl_name !== expected.tbl_name ||
      (expected.sql === null
        ? actual.sql !== null
        : typeof actual.sql !== "string" || normalize(actual.sql) !== normalize(expected.sql))
    )
      throw new Error(`Continuity schema drift: ${expected.name}; explicit review required`);
  }
}
export async function runContinuitySchema({ action, targets, request, root = process.cwd() }) {
  if (action !== "preflight")
    throw new Error("Continuity schema guard is read-only; expected preflight");
  const kinds = requiredContinuitySchemas(targets);
  if (!kinds.length) throw new Error("No selected continuity schema consumer");
  const configTargets = [
    ...new Set([
      "gateway",
      ...(kinds.includes("personal") ? ["pipeline", "mcp-connector", "intelligence"] : []),
      ...(kinds.includes("refusal") ? ["govern", "hermes"] : []),
    ]),
  ];
  assertContinuityTargets(readReleaseTargetConfigs(configTargets, root), kinds);
  // Validate every local source before any remote read, so drift cannot produce partial readiness.
  const schemas = kinds.map((kind) => continuitySchema(kind, root)),
    evidence = [];
  for (const schema of schemas) {
    const response = await request(
      "POST",
      `/accounts/${CONTINUITY_ACCOUNT}/d1/database/${schema.databaseId}/query`,
      { sql: schema.inventorySql }
    );
    if (
      !Array.isArray(response) ||
      response.length !== 1 ||
      response[0].success !== true ||
      !Array.isArray(response[0].results)
    )
      throw new Error("Continuity D1 inventory was not confirmed");
    reviewContinuityInventory(schema, response[0].results);
    evidence.push({
      kind: schema.kind,
      databaseId: schema.databaseId,
      sourceFiles: schema.sourceFiles,
      inventory: response[0].results.map(({ type, name, tbl_name, sql }) => ({
        type,
        name,
        tbl_name,
        sql,
      })),
    });
  }
  return {
    schema: "spineworkspace/continuity-schema-prerequisite/v1",
    status: "SCHEMA_READY",
    observedAt: new Date().toISOString(),
    targets,
    accountId: CONTINUITY_ACCOUNT,
    action,
    mutationPerformed: false,
    backfillPerformed: false,
    legacyMemoryAdoptionPerformed: false,
    sourceBindingsVerified: true,
    liveBindingsVerified: false,
    secretParityVerified: false,
    ownerHealthVerified: false,
    registryOwnerPublicationVerified: false,
    fullReleaseReadinessVerified: false,
    schemas: evidence,
    limitations: [
      "Exact schema and source binding prerequisites only; no installed Worker binding/secret parity or authenticated runtime proof.",
      "Existing mixed Personal memory is not adopted; old unmarked/diverged Pipeline caches still require owner reconciliation.",
      "Integration Management authoritative registry changes need an explicitly reviewed release cohort expansion; this guard adds no deployment targets.",
      "Previously identified unguarded owner schemas remain separate release blockers.",
    ],
  };
}
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const [action, output, ...targets] = process.argv.slice(2);
  if (!output) throw new Error("Continuity schema evidence path required");
  runContinuitySchema({ action, targets, request: cloudflareClient() })
    .then((result) => {
      writeFileSync(output, JSON.stringify(result, null, 2) + "\n");
      console.log(
        JSON.stringify({
          status: result.status,
          schemas: result.schemas.map((s) => s.kind),
          mutationPerformed: false,
          fullReleaseReadinessVerified: false,
        })
      );
    })
    .catch((error) => {
      console.error(error.message);
      process.exitCode = 1;
    });
}
