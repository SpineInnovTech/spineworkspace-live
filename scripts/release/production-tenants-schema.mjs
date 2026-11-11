// Exact reviewed additive owner schema. No bootstrap, seeds, credential writes,
// historical table rebuilds or implicit operator enrollment are permitted here.
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { pathToFileURL } from "node:url";
import { cloudflareClient } from "./frontend-routes.mjs";
import { readReleaseTargetConfigs } from "./circleci-release-plan.mjs";
import { assertManagedConnectionsApplyAuthority } from "./production-managed-connections-schema.mjs";
import { assertTenantsSource, TENANTS_ACCOUNT, TENANTS_DATABASES } from "./tenants-version.mjs";

export const TENANTS_SCHEMA_SOURCES = Object.freeze({
  "0006_connectors.sql": "c87ec65ff0793c84606cbad1c605ac8124be21ea2098ed568dd80755e7f6bbbe",
  "0012_workspace_activations.sql": "d742820c8368cf397ae38f49934324cccef3ec93cb2326c2c50a8b1642dc68a3",
  "0013_activation_runs.sql": "33136941de92f39c3f9b2b6f40fc10f2fe8f1fb03eb669c54843ed3d66b53f0a",
  "0013_membership_audit.sql": "7f1d0515f8cc2036b0742d06fd28636ba842e716435bdcb713d6e2bfe83cf6e5",
  "0014_consent_revocation.sql": "d357922947d752f8475af83953da5c7775ce08ee04e7120fd0277e697a1f7640",
  "0015_operator_console.sql": "e891d680c9860b3176d7fe6071af44592f55995101e923a41957e3ed1f878bff",
  "0016_activation_step_fences.sql": "867e764b9dd98851adc241d895c1810540737e076883db84b9275a9ca9348067",
  "0017_workspace_configuration_lifecycle.sql": "4e5b26b3f2c86918731bc3cd43d3d07e85ae6c6bb8c2544f54febbd7aef401e8",
  "0018_legacy_connection_revocations.sql": "9a57cc5a2b661e21d656b6ec99cc296fa9cb751639d218e2f21a1685608dc374",
  "0021_registry_reviews.sql": "32d2d5b353b01e073233b632547d879e797283af850ae06c61519db90768609e",
  "0022_api_keys.sql": "c24034ee569788343206f14daba7437ce852eb80dff25628d1b4d8ce70f1d117",
});
const PREREQUISITES = Object.freeze({
  tenants: ["id", "name", "status", "settings", "metadata", "updated_at"],
  tenant_users: ["id", "tenant_id", "principal_id", "email", "role", "status", "metadata"],
  workspaces: ["id", "tenant_id", "name", "type", "settings", "created_at", "updated_at"],
});
const ALTERATIONS = [
  { table: "tenants", column: "operator_revision", type: "INTEGER", notnull: 1, dflt_value: "0", sql: "ALTER TABLE tenants ADD COLUMN operator_revision INTEGER NOT NULL DEFAULT 0;" },
  { table: "host_consent_records", column: "revoked_at", type: "TEXT", notnull: 0, dflt_value: null, sql: "ALTER TABLE host_consent_records ADD COLUMN revoked_at TEXT;" },
];
const digest = value => createHash("sha256").update(value).digest("hex");
const normalize = sql => sql.replace(/\bIF NOT EXISTS\s+/gi, "").replace(/\s+/g, " ").trim().replace(/;$/, "");
const inventorySql = "SELECT type,name,tbl_name,sql FROM sqlite_master WHERE type IN ('table','index','trigger') AND sql IS NOT NULL ORDER BY rowid";
export function tenantsSchema(root = process.cwd()) {
  const db = new DatabaseSync(":memory:");
  try {
    // Compilation-only prerequisite shapes. Never included in the apply plan.
    db.exec(readFileSync(resolve(root, "services/tenants/migrations/0001_init_tenants.sql"), "utf8"));
    db.exec("ALTER TABLE tenant_users ADD COLUMN principal_id TEXT;");
    const baseline = new Set(db.prepare(inventorySql).all().map(row => row.name));
    const sources = [];
    let consentBefore;
    for (const [file, sha256] of Object.entries(TENANTS_SCHEMA_SOURCES)) {
      const source = `services/tenants/migrations/${file}`, sql = readFileSync(resolve(root, source), "utf8");
      if (digest(sql) !== sha256) throw new Error(`Review changed Tenants migration before publication: ${file}`);
      sources.push({ source, sha256 });
      if (file === "0014_consent_revocation.sql") consentBefore = db.prepare("SELECT sql FROM sqlite_master WHERE name='host_consent_records'").get().sql;
      db.exec(sql);
    }
    const definitions = db.prepare(inventorySql).all().filter(row => !baseline.has(row.name));
    const names = [...definitions.map(row => row.name), ...Object.keys(PREREQUISITES)];
    const tables = definitions.filter(row => row.type === "table").map(row => row.name);
    const quoted = values => values.map(value => `'${value.replaceAll("'", "''")}'`).join(",");
    const scopedInventorySql = inventorySql.replace(" WHERE ", ` WHERE (name IN (${quoted(names)}) OR tbl_name IN (${quoted(tables)})) AND `);
    return { definitions, consentBefore, inventorySql: scopedInventorySql, sourceFiles: sources, sha256: digest(JSON.stringify({ sources, definitions })) };
  } finally { db.close(); }
}
export function reviewTenantsInventory(schema, inventory, columns) {
  if (!Array.isArray(inventory)) throw new Error("Tenants schema inventory unavailable");
  for (const [table, required] of Object.entries(PREREQUISITES)) {
    const present = columns[table];
    if (!Array.isArray(present)) throw new Error(`Missing prerequisite ${table}`);
    const missing = required.filter(name => !present.some(column => column.name === name));
    if (missing.length) throw new Error(`Tenants prerequisite ${table} missing columns: ${missing.join(", ")}`);
  }
  const missingObjects = [];
  const ownerTables = new Set(schema.definitions.filter(row => row.type === "table").map(row => row.name));
  const expectedNames = new Set(schema.definitions.map(row => row.name));
  if (inventory.some(row => ownerTables.has(row.tbl_name) && !expectedNames.has(row.name)))
    throw new Error("Unexpected Tenants owner schema object; explicit drift repair required");
  for (const expected of schema.definitions) {
    const matches = inventory.filter(row => row.name === expected.name);
    if (!matches.length) { missingObjects.push(expected); continue; }
    const actual = matches[0];
    const priorConsent = expected.name === "host_consent_records" &&
      normalize(actual.sql) === normalize(schema.consentBefore) &&
      !columns.host_consent_records?.some(column => column.name === "revoked_at");
    if (matches.length !== 1 || actual.type !== expected.type || actual.tbl_name !== expected.tbl_name ||
        (!priorConsent && normalize(actual.sql) !== normalize(expected.sql)))
      throw new Error(`Existing ${expected.name} differs from reviewed Tenants contract; explicit drift repair required`);
  }
  const alterations = [];
  for (const addition of ALTERATIONS) {
    if (!inventory.some(row => row.type === "table" && row.name === addition.table)) continue;
    const actual = columns[addition.table]?.find(column => column.name === addition.column);
    if (!actual) alterations.push(addition);
    else if (actual.type.toUpperCase() !== addition.type || actual.notnull !== addition.notnull || actual.dflt_value !== addition.dflt_value)
      throw new Error(`Existing ${addition.table}.${addition.column} differs from reviewed Tenants contract`);
  }
  const tables = missingObjects.filter(row => row.type === "table");
  const rest = missingObjects.filter(row => row.type !== "table");
  const sql = [...tables.map(row => `${row.sql};`), ...alterations.map(row => row.sql), ...rest.map(row => `${row.sql};`)].join("\n");
  return { missingObjects: missingObjects.map(row => ({ type: row.type, name: row.name })),
    missingColumns: alterations.map(row => `${row.table}.${row.column}`), sql };
}
export async function runTenantsSchema({ action, request, root = process.cwd(), env = process.env }) {
  if (!["preflight", "apply"].includes(action)) throw new Error("Expected preflight or apply");
  if (action === "apply") assertManagedConnectionsApplyAuthority(env);
  assertTenantsSource(readReleaseTargetConfigs(["tenants", "gateway"], root));
  const schema = tenantsSchema(root), endpoint = `/accounts/${TENANTS_ACCOUNT}/d1/database/${TENANTS_DATABASES.prod}/query`;
  const read = async sql => {
    const result = await request("POST", endpoint, { sql });
    if (!Array.isArray(result) || result.length !== 1 || result[0].success !== true || !Array.isArray(result[0].results))
      throw new Error("Tenants D1 schema inventory was not confirmed");
    return result[0].results;
  };
  const observe = async () => {
    const inventory = await read(schema.inventorySql), columns = {};
    for (const table of [...Object.keys(PREREQUISITES), "host_consent_records"])
      columns[table] = await read(`SELECT name,type,"notnull",dflt_value FROM pragma_table_info('${table}')`);
    return { inventory, columns };
  };
  const before = await observe(), plan = reviewTenantsInventory(schema, before.inventory, before.columns);
  let after = null;
  if (action === "apply" && plan.sql) {
    const result = await request("POST", endpoint, { sql: plan.sql });
    if (!Array.isArray(result) || !result.length || result.some(item => item.success !== true))
      throw new Error("Tenants schema apply unconfirmed; re-inventory before retry");
    after = await observe();
    if (reviewTenantsInventory(schema, after.inventory, after.columns).sql)
      throw new Error("Tenants schema independent readback incomplete");
  } else if (action === "apply") {
    after = await observe();
    if (reviewTenantsInventory(schema, after.inventory, after.columns).sql)
      throw new Error("Tenants schema independent readback incomplete");
  }
  return { action, databaseId: TENANTS_DATABASES.prod, sourceFiles: schema.sourceFiles, schemaSha256: schema.sha256,
    missingObjects: plan.missingObjects, missingColumns: plan.missingColumns, applied: action === "apply" && Boolean(plan.sql),
    before, after, rollback: "Retain additive Tenants columns, tables, triggers and audit data when restoring the previous Worker version." };
}
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const [action, output] = process.argv.slice(2);
  if (!output) throw new Error("Tenants schema evidence path required");
  runTenantsSchema({ action, request: cloudflareClient() }).then(result => {
    writeFileSync(output, JSON.stringify(result, null, 2) + "\n");
    console.log(JSON.stringify({ action, applied: result.applied, schemaSha256: result.schemaSha256 }));
  }).catch(error => { console.error(error.message); process.exitCode = 1; });
}
