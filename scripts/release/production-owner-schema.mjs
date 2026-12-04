#!/usr/bin/env node
// Reviewed owner-schema publication for migrations that have no dedicated tool.
//
//   preflight  read-only inventory and statement plan; runnable wherever read access exists
//   verify     read-only; fails unless every selected migration's required schema is observed.
//              Code releases run this, so schema is never changed as part of publication.
//   apply      only in the separately approved `schema-prerequisites` CircleCI workflow
//              (RELEASE_MODE=schema on main after a human approval); plan, apply, independent readback
//
// Every source is pinned by SHA-256: changing a file requires re-review here.
// Targets are resolved from the release lanes, never from names:
//   D1  the database ID must be bound by one of the entry's owners in production
//   PG  the credential must reach the exact endpoint behind the owners' production
//       Hyperdrive binding (not Neon's default branch)
// Planning is per statement. Existing objects are skipped; an existing object
// whose definition differs from the reviewed source is refused as drift. Data
// statements run only in a file's first application, and only against tables
// that this plan creates or that are empty. PostgreSQL files must be re-runnable
// and are applied atomically, one transaction and one session per file.
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { DatabaseSync } from "node:sqlite";
import { readReleaseTargetConfigs, releaseEnvironment, SERVICES } from "./circleci-release-plan.mjs";
import { cloudflareClient } from "./frontend-routes.mjs";

export const ACCOUNT = "3b815e3cd31a7ce892c2c65ea8873387";
export const D1_TARGETS = Object.freeze({
  "spine-cache": Object.freeze({ id: "782ba037-7c68-4ac8-ad0a-9e7f2ceab63a", name: "spineworkspace-spine-cache" }),
  "canonical-spine": Object.freeze({ id: "49434cc3-9378-40e5-85ba-f5d6be5d9352", name: "spineworkspace-canonical-spine" }),
});
export const PG_CREDENTIAL = "PRODUCTION_SCHEMA_DATABASE_URL";
// Schema changes are a separately approved action: never a code release (release/hotfix/rollback).
export function assertOwnerSchemaApplyAuthority(env) {
  const branch = env.GITHUB_ACTIONS === "true" ? env.GITHUB_REF_NAME : env.CIRCLE_BRANCH;
  if (env.CI !== "true" || branch !== "main" || env.RELEASE_MODE !== "schema" || env.RELEASE_SCHEMA_PUBLISH !== "true" ||
    env.RELEASE_VALIDATE_ONLY === "true" || !(env.CIRCLE_WORKFLOW_ID || env.GITHUB_RUN_ID))
    throw new Error("Owner schema apply requires the separately approved schema-prerequisites workflow on main");
}
const PERSONAL_OWNERS = ["pipeline", "gateway", "platform", "intelligence"];
// Canonical PostgreSQL is reached only through these owners' production Hyperdrive.
export const PG_RESOLVERS = Object.freeze(["pipeline", "gateway", "spine"]);
const REFUSAL_OWNERS = ["govern", "hermes", "gateway", "platform", "intelligence"];

const entry = (id, file, sha256, target, owners, extra = {}) => Object.freeze({ id, file, sha256, target, owners: Object.freeze(owners), after: Object.freeze(extra.after ?? []) });
// Order is application order: PostgreSQL first, then D1 by owner dependency.
export const MANIFEST = Object.freeze([
  entry("pg-100-entity-type-index", "sql-migrations/100_spine_entities_lower_entity_type_index.sql", "cbc24cd259b05b6ed970f0aac94b8281762150f9bb5282abaab0a01fbf16957e", "pg", ["pipeline"]),
  entry("pg-110-work-revision-fence", "sql-migrations/110_work_canonical_revision_fence.sql", "46f79d3983241aae3c0b6fc9a0ca124829955b52d5f8bcd1b44a21eecd0d2f03", "pg", ["pipeline"]),
  entry("pg-111-fortress-episodes", "sql-migrations/111_fortress_episode_protection.sql", "df675c16a2a37d3845e8a8072f377669e2c5c6b023b9f2d9bac76e46ee914187", "pg", ["pipeline"]),
  entry("pg-111-intelligence-runs", "sql-migrations/111_intelligence_runs.sql", "e156fe31ba998d7fefd0bede1f6e282726181ffaf2898d92d45536b753dbea08", "pg", ["intelligence"]),
  entry("pg-112-intelligence-run-scope", "sql-migrations/112_intelligence_run_scope.sql", "97d4e98e73f0bde74919f209c959a57ed7113862f28c40562ea9895bd82ec189", "pg", ["intelligence"], { after: ["pg-111-intelligence-runs"] }),
  entry("pg-113-canonical-intake-receipts", "sql-migrations/113_canonical_intake_event_receipts.sql", "1587d244799b1aafb8fde8ae82b27b5757a701fa0630ad3f93db90a6a895266f", "pg", ["pipeline", "gateway"]),
  entry("pg-112-managed-connection-intents", "sql-migrations/112_managed_connection_intents.sql", "ddd648bde1eaff04657882b1c00add6416b59f03b55892caf8a96a25ed2532e2", "pg", ["connector", "gateway"]),
  entry("pg-113-managed-connection-revocations", "sql-migrations/113_managed_connection_revocations.sql", "d9794b0701414251ac2e49001c2dddf96ce44a1de78861bd223f8be34806dc71", "pg", ["connector", "gateway"], { after: ["pg-112-managed-connection-intents"] }),
  // Note: 114_spine_field_definitions_legacy_081.sql is a conditional pre-Base-Schema-v1 move of 081 (no-op if 081 absent; run manually/via run-114-115.sh before Base Schema v1).
  entry("pg-115-spine-tenant-context", "sql-migrations/115_spine_tenant_context.sql", "f0e888663dc2f7d3541138d8752dc113af99aec6770f8f2a9b6555bf04a6e672", "pg", ["pipeline", "gateway", "spine"]),
  entry("d1-100-pipeline-outbox", "sql-migrations/100_pipeline_outbox_and_tenant_promotion_policy.sql", "c54583c3fef14cdeea27a9967a0fe96c31fc58f7a0815f2847a37123fcbf5682", "spine-cache", ["pipeline"]),
  entry("d1-103-work-retry-outbox", "sql-migrations/103_work_canonical_retry_outbox.sql", "f3be031e1bfcadf437a0b72dc9c51f029589306fc95a2dc3b686308df3167f71", "spine-cache", ["pipeline"]),
  entry("d1-109-work-retry-revisions", "sql-migrations/109_work_retry_revisions.sql", "d99bbfe13ce2176153cd185d470f288737c87abaf1c4d05d360e4e069e4bff60", "spine-cache", ["pipeline"], { after: ["d1-103-work-retry-outbox"] }),
  entry("d1-037-developer-console", "sql-migrations/d1/037_developer_console.sql", "10cc08d59a1c920c0cd025085974f514cf7d9e37df88add1bed59e66a0b9da34", "spine-cache", ["gateway"]),
  entry("d1-038-managed-connection-authorizations", "sql-migrations/d1/038_managed_connection_authorizations.sql", "a51821b9ce98921b2ff704e4216d9a9f82158f5f0b9682cb7fd886b8a10d65c4", "spine-cache", ["gateway"]),
  entry("d1-039-mcp-discovery", "sql-migrations/d1/039_mcp_discovery.sql", "81ce182b864e3ae0020f5a9831c07bd1e0e19e70299f22d825a9c3e5b1c8039d", "spine-cache", ["gateway"]),
  entry("d1-040-personal-hubspot-activations", "sql-migrations/d1/040_personal_hubspot_activations.sql", "e9d6b27dd1c757effe57fdeec35fd11307f7a7a793ecdcfc2e502d8a77749275", "spine-cache", ["gateway"]),
  entry("d1-041-organization-installations", "sql-migrations/d1/041_organization_installations.sql", "69a9cf37a3eb968aea748d786a09702836918c7de19a87d09b8f7877001b3d98", "spine-cache", ["gateway"]),
  entry("d1-042-mcp-server-instances", "sql-migrations/d1/042_mcp_server_instances.sql", "dc75c781663b550f4beb7a401c19ce935618c9bc0c8cdc396b7044963108904b", "spine-cache", ["gateway"], { after: ["d1-039-mcp-discovery"] }),
  entry("d1-043-mcp-resource-prompt-discovery", "sql-migrations/d1/043_mcp_resource_prompt_discovery.sql", "124919b9cfa76f70fed6cc771b9c41b8964ba1ea986afdf51dc306c500b74659", "spine-cache", ["gateway"], { after: ["d1-042-mcp-server-instances"] }),
  entry("d1-044-managed-connection-revocations", "sql-migrations/d1/044_managed_connection_revocations.sql", "670f079d9e3bf4091ee817b232b94e33b29d56f29c66166546475feb77fdb2fd", "spine-cache", ["gateway"], { after: ["d1-043-mcp-resource-prompt-discovery"] }),
  entry("d1-045-mcp-tenant-pool-and-audit", "sql-migrations/d1/045_mcp_tenant_pool_and_audit.sql", "d399b9d4d4bd489ffc0af5b1429b9237ee2b589d3051ef0e7d64ce03b21eda1b", "spine-cache", ["gateway"], { after: ["d1-044-managed-connection-revocations"] }),
  entry("d1-intelligence-0005-console", "services/intelligence/migrations/0005_workspace_intelligence_console.sql", "2578047f24ceb581003d224c69f4121a372db283cc41ca5718452e8d8605250e", "spine-cache", ["intelligence"]),
  entry("d1-pipeline-0016-hydration-evidence", "services/pipeline/migrations/0016_workspace_hydration_evidence.sql", "8cf2be16350f3835cd381d8c30332028fcfe0a4e9f1b59628595c27ac3602951", "spine-cache", ["pipeline"]),
  entry("d1-pipeline-0017-console", "services/pipeline/migrations/0017_pipeline_console.sql", "7ceb8dfa6b347ff72e590711e760d36fc34a9ceb2097b5c4c2b1ed0cbc9234ea", "spine-cache", ["pipeline"]),
  entry("d1-pipeline-0018-cache-handoffs", "services/pipeline/migrations/0018_canonical_cache_handoffs.sql", "b70ec6c869e58442c4fdc955470400f1dfed615052a4344e65182d866d6a3fa6", "spine-cache", ["pipeline"]),
  entry("d1-pipeline-0019-personal-continuity", "services/pipeline/migrations/0019_personal_continuity.sql", "8245b02df13e49cdccbce39924fd7dd3ce0f91a8704ad4bef31b9f251e10212d", "spine-cache", PERSONAL_OWNERS),
  entry("d1-govern-001-human-decisions", "services/govern/migrations/001_human_decisions.sql", "bedf586a71e1325690e04cbe6b59fb5a55f76c67ee8379c0fed928bbfc997c08", "canonical-spine", ["govern"]),
  entry("d1-govern-002-policy-changes", "services/govern/migrations/002_console_policy_changes.sql", "f696394ac7a74f98f2d20dbc0b932f814a005895591bd6b76316af349fadfca7", "canonical-spine", ["govern"]),
  entry("d1-govern-003-execution-refusals", "services/govern/migrations/003_execution_refusals.sql", "9bc35e3f7cea4f1bdcccd09d2e24b2fcc7fa95d1f2fa6fb4d7e1ea0104b16b72", "canonical-spine", REFUSAL_OWNERS),
]);
// Never applied: these duplicate columns and indexes that D1 026 already creates
// (org_memory is owned by production-memory-schema.mjs).
export const SUPERSEDED = Object.freeze([
  Object.freeze({ file: "sql-migrations/101_org_memory_requester_provenance.sql", by: "sql-migrations/d1/026_org_memory_current.sql" }),
  Object.freeze({ file: "sql-migrations/102_org_memory_approved_content_hash.sql", by: "sql-migrations/d1/026_org_memory_current.sql" }),
]);

const sha = text => createHash("sha256").update(text).digest("hex");
const words = s => s.replace(/\s+/g, " ").trim();
const unquote = s => s.replace(/["`]/g, "");

// ── Statement splitting ────────────────────────────────────────────────────
// Splits at top-level semicolons, honouring quotes, comments, PostgreSQL dollar
// quotes and SQLite trigger bodies (BEGIN … END, including CASE … END inside).
export function splitSql(sql, dialect) {
  const out = []; let start = 0, i = 0, depth = 0, sawBegin = false;
  const stmt = () => sql.slice(start, i);
  const isTrigger = () => dialect === "d1" && /^\s*CREATE\s+TRIGGER\b/i.test(stripComments(stmt()));
  while (i < sql.length) {
    const c = sql[i], n = sql[i + 1];
    if (c === "-" && n === "-") { const e = sql.indexOf("\n", i); i = e < 0 ? sql.length : e; continue; }
    if (c === "/" && n === "*") { const e = sql.indexOf("*/", i + 2); i = e < 0 ? sql.length : e + 2; continue; }
    if (c === "'" || c === '"') { i++; while (i < sql.length && !(sql[i] === c && sql[i + 1] !== c)) i += sql[i] === c ? 2 : 1; i++; continue; }
    if (dialect === "pg" && c === "$") {
      const tag = sql.slice(i).match(/^\$[A-Za-z_]*\$/)?.[0];
      if (tag) { const e = sql.indexOf(tag, i + tag.length); if (e < 0) throw new Error("Unterminated dollar quote"); i = e + tag.length; continue; }
    }
    if (/[A-Za-z_]/.test(c) && !/[A-Za-z0-9_]/.test(sql[i - 1] ?? "")) {
      const word = sql.slice(i).match(/^[A-Za-z_][A-Za-z0-9_]*/)[0];
      if (dialect === "d1" && isTrigger()) {
        const w = word.toUpperCase();
        if (w === "BEGIN" || w === "CASE") { depth++; if (w === "BEGIN") sawBegin = true; }
        else if (w === "END") depth--;
      }
      i += word.length; continue;
    }
    if (c === ";" && (dialect !== "d1" || !isTrigger() || (sawBegin && depth === 0))) {
      const text = stripComments(stmt()).trim();
      if (text) out.push(text);
      start = i + 1; depth = 0; sawBegin = false;
    }
    i++;
  }
  const tail = stripComments(sql.slice(start)).trim();
  if (tail) out.push(tail);
  return out;
}
function stripComments(s) {
  let r = "", i = 0;
  while (i < s.length) {
    if (s[i] === "-" && s[i + 1] === "-") { const e = s.indexOf("\n", i); i = e < 0 ? s.length : e; continue; }
    if (s[i] === "/" && s[i + 1] === "*") { const e = s.indexOf("*/", i + 2); i = e < 0 ? s.length : e + 2; continue; }
    if (s[i] === "'" || s[i] === '"') { const q = s[i]; const st = i++; while (i < s.length && !(s[i] === q && s[i + 1] !== q)) i += s[i] === q ? 2 : 1; r += s.slice(st, ++i); continue; }
    if (s[i] === "$") { const tag = s.slice(i).match(/^\$[A-Za-z_]*\$/)?.[0]; if (tag) { const e = s.indexOf(tag, i + tag.length); const end = e < 0 ? s.length : e + tag.length; r += s.slice(i, end); i = end; continue; } }
    r += s[i++];
  }
  return r;
}

// ── Classification ─────────────────────────────────────────────────────────
export function classifyD1(text) {
  const t = words(text); let m;
  if ((m = t.match(/^CREATE TABLE (IF NOT EXISTS )?([\w"`]+)/i))) return { kind: "table", name: unquote(m[2]), text };
  if ((m = t.match(/^CREATE (UNIQUE )?INDEX (IF NOT EXISTS )?([\w"`]+) ON ([\w"`]+)/i))) return { kind: "index", name: unquote(m[3]), table: unquote(m[4]), text };
  if ((m = t.match(/^CREATE TRIGGER (IF NOT EXISTS )?([\w"`]+) .*? ON ([\w"`]+)/i))) return { kind: "trigger", name: unquote(m[2]), table: unquote(m[3]), text };
  if ((m = t.match(/^CREATE VIEW (IF NOT EXISTS )?([\w"`]+)/i))) return { kind: "view", name: unquote(m[2]), text };
  if ((m = t.match(/^ALTER TABLE ([\w"`]+) ADD (COLUMN )?([\w"`]+)/i))) return { kind: "column", table: unquote(m[1]), name: unquote(m[3]), text };
  if ((m = t.match(/^(?:UPDATE (?:OR \w+ )?([\w"`]+)|(?:INSERT|REPLACE)(?: OR \w+)? INTO ([\w"`]+)|DELETE FROM ([\w"`]+))/i)))
    return { kind: "data", table: unquote(m[1] ?? m[2] ?? m[3]), text };
  throw new Error(`Unsupported D1 statement: ${t.slice(0, 80)}`);
}
const qualify = name => (name.includes(".") ? name : `public.${name}`).replace(/"/g, "");
export function classifyPg(text) {
  const t = words(text); let m;
  if (/^(BEGIN|COMMIT|START TRANSACTION)$/i.test(t)) return { kind: "transaction", text };
  if (/^SET /i.test(t)) return { kind: "session", text };
  if (/^COMMENT ON /i.test(t)) return { kind: "comment", text };
  if ((m = t.match(/^CREATE SCHEMA IF NOT EXISTS ([\w"]+)/i))) return { kind: "schema", name: unquote(m[1]), text };
  if ((m = t.match(/^CREATE (UNLOGGED )?TABLE (IF NOT EXISTS )?([\w."]+)/i))) return { kind: "table", name: qualify(m[3]), rerunnable: Boolean(m[2]), text };
  if ((m = t.match(/^CREATE (UNIQUE )?INDEX (CONCURRENTLY )?(IF NOT EXISTS )?([\w"]+) ON (ONLY )?([\w."]+)/i)))
    return { kind: "index", name: `${qualify(m[6]).split(".")[0]}.${unquote(m[4])}`, rerunnable: Boolean(m[3]) && !m[2], text };
  if ((m = t.match(/^ALTER TABLE (IF EXISTS )?(ONLY )?([\w."]+) ENABLE ROW LEVEL SECURITY$/i)))
    return { kind: "rls", table: qualify(m[3]), rerunnable: true, text };
  if ((m = t.match(/^ALTER TABLE (IF EXISTS )?(ONLY )?([\w."]+) (.*)$/i))) {
    const columns = [...m[4].matchAll(/ADD COLUMN (IF NOT EXISTS )?"?(\w+)"?/gi)];
    if (!columns.length || /\b(DROP|RENAME|ALTER COLUMN|ADD CONSTRAINT|SET DATA TYPE)\b/i.test(m[4])) return { kind: "unsupported", text };
    return { kind: "columns", table: qualify(m[3]), names: columns.map(c => c[2]), rerunnable: columns.every(c => c[1]), text };
  }
  if ((m = t.match(/^CREATE (OR REPLACE )?FUNCTION ([\w."]+)\s*\(/i))) {
    const body = text.match(/(\$[A-Za-z_]*\$)([\s\S]*?)\1/)?.[2];
    return { kind: "function", name: qualify(m[2]), body, rerunnable: Boolean(m[1]), text };
  }
  if ((m = t.match(/^DROP POLICY IF EXISTS ([\w"]+) ON ([\w."]+)$/i))) return { kind: "drop-policy", name: unquote(m[1]), table: qualify(m[2]), text };
  if ((m = t.match(/^CREATE POLICY ([\w"]+) ON ([\w."]+)\b/i))) return { kind: "policy", name: unquote(m[1]), table: qualify(m[2]), text };
  if ((m = t.match(/^DROP TRIGGER IF EXISTS ([\w"]+) ON ([\w."]+)$/i))) return { kind: "drop-trigger", name: unquote(m[1]), table: qualify(m[2]), text };
  if ((m = t.match(/^CREATE (OR REPLACE )?TRIGGER ([\w"]+) .*? ON ([\w."]+)/i))) return { kind: "trigger", name: unquote(m[2]), table: qualify(m[3]), orReplace: Boolean(m[1]), text };
  if (/^DO (\$[A-Za-z_]*\$)[\s\S]*\1$/i.test(t)) {
    const tables = [...text.matchAll(/CREATE TABLE IF NOT EXISTS ([\w."]+)/gi)].map(x => qualify(x[1]));
    const constraints = [...text.matchAll(/ADD CONSTRAINT ([\w"]+)/gi)].map(x => unquote(x[1]));
    return { kind: "do", tables, constraints, text };
  }
  if (/^(UPDATE|INSERT|DELETE|TRUNCATE|DROP|ALTER|GRANT|REVOKE)\b/i.test(t)) return { kind: "unsupported", text };
  return { kind: "unsupported", text };
}

// ── Sources ────────────────────────────────────────────────────────────────
export function readSources(entries = MANIFEST, root = process.cwd()) {
  return entries.map(e => {
    const sql = readFileSync(resolve(root, e.file), "utf8");
    if (sha(sql) !== e.sha256) throw new Error(`Review changed migration before publication: ${e.file}`);
    const dialect = e.target === "pg" ? "pg" : "d1";
    const statements = splitSql(sql, dialect).map(dialect === "pg" ? classifyPg : classifyD1);
    if (dialect === "pg") assertRerunnablePg(e, statements);
    return { ...e, dialect, sql, statements };
  });
}
export function assertRerunnablePg(e, statements) {
  const dropped = new Set();
  const droppedPolicies = new Set();
  for (const s of statements) {
    if (s.kind === "unsupported") throw new Error(`${e.id}: unsupported PostgreSQL statement: ${words(s.text).slice(0, 80)}`);
    if (s.kind === "drop-trigger") dropped.add(`${s.table}.${s.name}`);
    if (s.kind === "drop-policy") droppedPolicies.add(`${s.table}.${s.name}`);
    if (["table", "index", "columns", "function"].includes(s.kind) && !s.rerunnable) throw new Error(`${e.id}: PostgreSQL statement is not re-runnable: ${words(s.text).slice(0, 80)}`);
    if (s.kind === "trigger" && !s.orReplace && !dropped.has(`${s.table}.${s.name}`)) throw new Error(`${e.id}: trigger ${s.name} must be OR REPLACE or follow DROP TRIGGER IF EXISTS`);
    if (s.kind === "policy" && !droppedPolicies.has(`${s.table}.${s.name}`)) throw new Error(`${e.id}: policy ${s.name} must follow DROP POLICY IF EXISTS`);
  }
}
export function selectEntries(targets) {
  if (!targets?.length) return [...MANIFEST];
  if (targets.some(t => !SERVICES.includes(t)) || new Set(targets).size !== targets.length) throw new Error("Expected distinct registered release targets");
  const chosen = new Set(MANIFEST.filter(e => e.owners.some(o => targets.includes(o))).map(e => e.id));
  for (let grew = true; grew;) { grew = false; for (const e of MANIFEST) if (chosen.has(e.id)) for (const d of e.after) if (!chosen.has(d)) { chosen.add(d); grew = true; } }
  return MANIFEST.filter(e => chosen.has(e.id));
}

// ── Target verification ────────────────────────────────────────────────────
function prodLane(configs, owner) {
  const config = configs[owner], lane = config?.env?.[releaseEnvironment(owner, "prod")];
  if (!lane) throw new Error(`Missing production lane for ${owner}`);
  return { lane, account: lane.account_id ?? config.account_id };
}
export function assertD1Targets(entries, configs) {
  for (const e of entries.filter(x => x.target !== "pg")) {
    const target = D1_TARGETS[e.target];
    const bound = e.owners.filter(o => configs[o]).some(o => {
      const { lane, account } = prodLane(configs, o);
      return account === ACCOUNT && (lane.d1_databases ?? []).some(b => b.database_id === target.id && b.database_name === target.name);
    });
    if (!bound) throw new Error(`${e.id}: ${target.name} is not bound by any production owner lane`);
  }
}
export function productionHyperdriveId(configs) {
  const ids = new Set();
  for (const o of PG_RESOLVERS) {
    if (!configs[o]) throw new Error(`Missing ${o} release configuration for PostgreSQL target resolution`);
    for (const h of prodLane(configs, o).lane.hyperdrive ?? []) if (h.binding === "HYPERDRIVE") ids.add(h.id);
  }
  if (ids.size !== 1) throw new Error(`Expected exactly one production Hyperdrive across canonical owners, found ${ids.size}`);
  return [...ids][0];
}
const endpointOf = host => String(host).split(".")[0].replace(/-pooler$/, "");
export function assertPgCredentialTarget(url, origin) {
  let u; try { u = new URL(url); } catch { throw new Error(`${PG_CREDENTIAL} is not a valid URL`); }
  if (!["postgres:", "postgresql:"].includes(u.protocol)) throw new Error(`${PG_CREDENTIAL} must be a PostgreSQL URL`);
  if (!origin?.host || endpointOf(u.hostname) !== endpointOf(origin.host) || decodeURIComponent(u.pathname.slice(1)) !== origin.database)
    throw new Error("PostgreSQL credential does not reach the production Hyperdrive origin endpoint and database");
  return { endpoint: endpointOf(origin.host), database: origin.database };
}

// ── D1 inventory and plan ──────────────────────────────────────────────────
const normalize = sql => words(stripComments(String(sql)).replace(/\bIF NOT EXISTS\s+/gi, "")).replace(/;$/, "").toLowerCase();
export async function observeD1(databaseId, tables, query) {
  const master = await query(databaseId, "SELECT type, name, tbl_name, sql FROM sqlite_master WHERE name NOT LIKE 'sqlite_%'");
  const columns = {};
  for (const t of tables) {
    if (!master.some(o => o.type === "table" && o.name === t)) continue;
    columns[t] = (await query(databaseId, `SELECT name FROM pragma_table_info('${t.replace(/'/g, "''")}')`)).map(r => r.name);
  }
  return { master, columns };
}
function declaredColumns(createTable) {
  const db = new DatabaseSync(":memory:");
  try { db.exec(createTable); const name = createTable.match(/CREATE TABLE (?:IF NOT EXISTS )?([\w"`]+)/i)[1].replace(/["`]/g, ""); return db.prepare(`SELECT name FROM pragma_table_info('${name}')`).all().map(r => r.name); }
  finally { db.close(); }
}
// The definition SQLite would store for a reviewed table: its CREATE statement plus the
// manifest's ADD COLUMNs that production already shows, applied in the same way.
function expectedTableSql(createText, alterTexts) {
  const db = new DatabaseSync(":memory:");
  try {
    db.exec(createText);
    for (const a of alterTexts) db.exec(a);
    const name = createText.match(/CREATE TABLE (?:IF NOT EXISTS )?([\w"`]+)/i)[1].replace(/["`]/g, "");
    return db.prepare("SELECT sql FROM sqlite_master WHERE type = 'table' AND name = ?").get(name).sql;
  } finally { db.close(); }
}
export function planD1(sources, inventory, rowCounts = {}) {
  const observedColumns = Object.fromEntries(Object.entries(inventory.columns).map(([t, c]) => [t, new Set(c)]));
  const alters = table => sources.flatMap(x => x.statements).filter(st => st.kind === "column" && st.table === table && observedColumns[table]?.has(st.name)).map(st => st.text);
  const have = new Map(inventory.master.map(o => [`${o.type}:${o.name}`, o]));
  const columns = Object.fromEntries(Object.entries(inventory.columns).map(([t, c]) => [t, new Set(c)]));
  const created = new Set(), plans = [];
  for (const s of sources) {
    const pending = [], refusals = [], drift = [];
    for (const st of s.statements) {
      if (st.kind === "data") continue;
      const key = st.kind === "column" ? null : `${st.kind}:${st.name}`;
      if (st.kind === "column") {
        const cols = columns[st.table];
        if (!cols) { refusals.push(`column ${st.table}.${st.name}: table absent`); continue; }
        if (!cols.has(st.name)) { pending.push(st); cols.add(st.name); }
        continue;
      }
      const existing = have.get(key);
      if (!existing) { pending.push(st); have.set(key, { type: st.kind, name: st.name, sql: st.text }); if (st.kind === "table") { created.add(st.name); columns[st.name] = new Set(declaredColumns(st.text)); } continue; }
      if (st.kind === "table") {
        // Column names alone would certify a table whose constraints differ from the reviewed source.
        const want = declaredColumns(st.text), got = columns[st.name] ?? new Set();
        const missing = want.filter(c => !got.has(c));
        if (missing.length) drift.push(`table ${st.name} lacks ${missing.join(",")}`);
        else if (normalize(existing.sql) !== normalize(expectedTableSql(st.text, alters(st.name)))) drift.push(`table ${st.name} definition differs from reviewed source`);
      } else if (existing.sql && normalize(existing.sql) !== normalize(st.text)) drift.push(`${st.kind} ${st.name} differs from reviewed source`);
    }
    const firstApplication = pending.length > 0;
    for (const st of s.statements.filter(x => x.kind === "data")) {
      if (!firstApplication) continue;
      if (created.has(st.table) || rowCounts[st.table] === 0) { pending.push(st); continue; }
      refusals.push(`data statement on ${st.table} requires review (table has existing rows)`);
    }
    // Keep reviewed statement order for anything that will execute.
    const order = new Map(s.statements.map((st, i) => [st, i]));
    pending.sort((a, b) => order.get(a) - order.get(b));
    plans.push({ id: s.id, file: s.file, target: s.target, state: !pending.length ? "applied" : pending.length === s.statements.length ? "absent" : "partial", pending, drift, refusals });
  }
  return plans;
}
export function dataTablesNeedingCounts(sources, inventory) {
  const existing = new Set(inventory.master.filter(o => o.type === "table").map(o => o.name));
  return [...new Set(sources.flatMap(s => s.statements.filter(st => st.kind === "data").map(st => st.table)).filter(t => existing.has(t)))];
}

// ── PostgreSQL inventory and plan ──────────────────────────────────────────
export function pgObjects(source) {
  const objs = [];
  for (const st of source.statements) {
    if (st.kind === "table") objs.push({ kind: "table", name: st.name });
    if (st.kind === "index") objs.push({ kind: "index", name: st.name });
    if (st.kind === "columns") for (const c of st.names) objs.push({ kind: "column", name: `${st.table}.${c}` });
    if (st.kind === "function") objs.push({ kind: "function", name: st.name, body: st.body });
    if (st.kind === "trigger") objs.push({ kind: "trigger", name: st.name, table: st.table });
    if (st.kind === "policy") objs.push({ kind: "policy", name: st.name, table: st.table });
    if (st.kind === "do") { for (const t of st.tables) objs.push({ kind: "table", name: t }); for (const c of st.constraints) objs.push({ kind: "constraint", name: c }); }
  }
  return objs;
}
export const PG_INVENTORY_SQL = `
SELECT o->>'kind' AS kind, o->>'name' AS name, o->>'table' AS tbl,
  CASE o->>'kind'
    WHEN 'table' THEN to_regclass(o->>'name') IS NOT NULL
    WHEN 'index' THEN to_regclass(o->>'name') IS NOT NULL
    WHEN 'column' THEN EXISTS (SELECT 1 FROM information_schema.columns c WHERE c.table_schema = split_part(o->>'name','.',1) AND c.table_name = split_part(o->>'name','.',2) AND c.column_name = split_part(o->>'name','.',3))
    WHEN 'function' THEN EXISTS (SELECT 1 FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace WHERE n.nspname = split_part(o->>'name','.',1) AND p.proname = split_part(o->>'name','.',2))
    WHEN 'trigger' THEN EXISTS (SELECT 1 FROM pg_trigger t WHERE t.tgname = o->>'name' AND t.tgrelid = to_regclass(o->>'table') AND NOT t.tgisinternal)
    WHEN 'policy' THEN EXISTS (SELECT 1 FROM pg_policies p WHERE p.policyname = o->>'name' AND (p.schemaname || '.' || p.tablename) = o->>'table')
    WHEN 'constraint' THEN EXISTS (SELECT 1 FROM pg_constraint k WHERE k.conname = o->>'name')
  END AS present,
  CASE WHEN o->>'kind' = 'function' THEN (SELECT array_agg(p.prosrc) FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace WHERE n.nspname = split_part(o->>'name','.',1) AND p.proname = split_part(o->>'name','.',2)) END AS bodies
FROM jsonb_array_elements($1::jsonb) AS o`;
export function planPg(sources, observedByEntry) {
  return sources.map(s => {
    const rows = observedByEntry[s.id] ?? [], objs = pgObjects(s);
    const missing = [], stale = [];
    objs.forEach((o, i) => {
      const r = rows[i];
      if (!r?.present) missing.push(`${o.kind} ${o.name}`);
      else if (o.kind === "function" && o.body !== undefined && !(r.bodies ?? []).includes(o.body)) stale.push(`function ${o.name}`);
    });
    const state = !missing.length && !stale.length ? "applied" : missing.length === objs.length ? "absent" : "partial";
    return { id: s.id, file: s.file, target: "pg", state, missing, stale, objects: objs.length };
  });
}
export function pgExecutableSql(source) {
  // The tool owns the transaction; reviewed BEGIN/COMMIT wrappers are omitted.
  return source.statements.filter(s => s.kind !== "transaction").map(s => s.text).join(";\n") + ";";
}

// ── Orchestration ──────────────────────────────────────────────────────────
export async function runOwnerSchema({ action, targets = [], root = process.cwd(), env = process.env, d1Query, pg, resolveHyperdrive, configs }) {
  if (!["preflight", "verify", "apply"].includes(action)) throw new Error("Expected preflight, verify or apply");
  if (action === "apply") assertOwnerSchemaApplyAuthority(env);
  const entries = selectEntries(targets);
  const needsPg = entries.some(e => e.target === "pg");
  const releaseConfigs = configs ?? readReleaseTargetConfigs([...new Set([...entries.flatMap(e => e.owners), ...(needsPg ? PG_RESOLVERS : [])])].filter(o => SERVICES.includes(o)), root);
  assertD1Targets(entries, releaseConfigs);
  const sources = readSources(entries, root);
  const pgSources = sources.filter(s => s.dialect === "pg"), d1Sources = sources.filter(s => s.dialect === "d1");
  let pgTarget = null;
  if (pgSources.length) {
    if (!env[PG_CREDENTIAL]) throw new Error(`${PG_CREDENTIAL} is required for PostgreSQL owner schema (${pgSources.map(s => s.id).join(", ")})`);
    const hyperdriveId = productionHyperdriveId(releaseConfigs);
    pgTarget = { hyperdriveId, ...assertPgCredentialTarget(env[PG_CREDENTIAL], await resolveHyperdrive(hyperdriveId)) };
  }
  const observe = async () => {
    const pgObserved = {};
    for (const s of pgSources) pgObserved[s.id] = await pg.inventory(pgObjects(s));
    const d1 = {};
    for (const key of [...new Set(d1Sources.map(s => s.target))]) {
      const group = d1Sources.filter(s => s.target === key);
      const tables = [...new Set(group.flatMap(s => s.statements.flatMap(st => st.table ? [st.table] : st.kind === "table" ? [st.name] : [])))];
      const inventory = await observeD1(D1_TARGETS[key].id, tables, d1Query);
      const counts = {};
      for (const t of dataTablesNeedingCounts(group, inventory)) counts[t] = Number((await d1Query(D1_TARGETS[key].id, `SELECT count(*) AS n FROM "${t}"`))[0]?.n);
      d1[key] = { inventory, counts };
    }
    return { pg: planPg(pgSources, pgObserved), d1: Object.entries(d1).flatMap(([key, o]) => planD1(d1Sources.filter(s => s.target === key), o.inventory, o.counts)) };
  };
  const before = await observe();
  const blocked = before.d1.filter(p => p.drift.length || p.refusals.length);
  const summary = plan => ({
    pg: plan.pg.map(({ id, file, state, missing, stale }) => ({ id, file, state, missing, stale })),
    d1: plan.d1.map(({ id, file, target, state, pending, drift, refusals }) => ({ id, file, target, state, pendingStatements: pending.length, dataStatements: pending.filter(s => s.kind === "data").length, drift, refusals })),
  });
  const receipt = { schema: "spineworkspace/owner-schema/v1", action, observedAt: new Date().toISOString(), targets, pgTarget,
    sources: sources.map(s => ({ id: s.id, file: s.file, sha256: s.sha256, target: s.target })), superseded: SUPERSEDED, before: summary(before), applied: [], after: null, mutationPerformed: false };
  if (blocked.length) { receipt.status = "BLOCKED"; return receipt; }
  const complete = before.pg.every(p => p.state === "applied") && before.d1.every(p => p.state === "applied");
  if (action === "preflight") { receipt.status = complete ? "READY_NO_CHANGES" : "READY_TO_APPLY"; return receipt; }
  if (action === "verify") { receipt.status = complete ? "VERIFIED" : "SCHEMA_PENDING"; return receipt; }
  for (const p of before.pg.filter(x => x.state !== "applied")) {
    await pg.applyFile(pgExecutableSql(pgSources.find(s => s.id === p.id)));
    receipt.applied.push(p.id); receipt.mutationPerformed = true;
  }
  for (const p of before.d1.filter(x => x.pending.length)) {
    const result = await d1Query(D1_TARGETS[p.target].id, p.pending.map(s => s.text).join(";\n") + ";", { allResults: true });
    if (result === false) throw new Error(`${p.id}: D1 apply unconfirmed; re-run preflight before retry`);
    receipt.applied.push(p.id); receipt.mutationPerformed = true;
  }
  const after = await observe();
  receipt.after = summary(after);
  const remaining = [...after.pg.filter(p => p.state !== "applied").map(p => p.id),
    ...after.d1.filter(p => p.state !== "applied" || p.drift.length || p.refusals.length).map(p => p.id)];
  if (remaining.length) throw new Error(`Owner schema independent readback incomplete: ${remaining.join(", ")}`);
  receipt.status = "APPLIED";
  return receipt;
}

// ── CLI adapters ───────────────────────────────────────────────────────────
export function d1Client(request) {
  return async (databaseId, sql, { allResults = false } = {}) => {
    const result = await request("POST", `/accounts/${ACCOUNT}/d1/database/${databaseId}/query`, { sql });
    if (!Array.isArray(result) || !result.length || result.some(r => r.success !== true)) {
      if (allResults) return false;
      throw new Error("D1 schema inventory was not confirmed");
    }
    return allResults ? result : result[0].results;
  };
}
export async function pgClient(url) {
  const { default: pgModule } = await import("pg");
  const connect = async () => { const c = new pgModule.Client({ connectionString: url, ssl: { rejectUnauthorized: true }, statement_timeout: 60000 }); await c.connect(); return c; };
  return {
    async inventory(objects) {
      const c = await connect();
      try { return (await c.query(PG_INVENTORY_SQL, [JSON.stringify(objects)])).rows; } finally { await c.end(); }
    },
    async applyFile(sql) {
      const c = await connect();
      try {
        await c.query("BEGIN"); await c.query("SET LOCAL lock_timeout = '5s'");
        await c.query(sql); await c.query("COMMIT");
      } catch (error) { await c.query("ROLLBACK").catch(() => {}); throw error; } finally { await c.end(); }
    },
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const [action, output, ...targets] = process.argv.slice(2);
  if (!output) throw new Error("Owner schema evidence path required");
  const request = cloudflareClient();
  const d1Query = d1Client(request);
  const resolveHyperdrive = async id => (await request("GET", `/accounts/${ACCOUNT}/hyperdrive/configs/${id}`))?.origin;
  (async () => {
    const pg = process.env[PG_CREDENTIAL] ? await pgClient(process.env[PG_CREDENTIAL]) : null;
    const result = await runOwnerSchema({ action, targets, d1Query, pg, resolveHyperdrive });
    writeFileSync(output, JSON.stringify(result, null, 2) + "\n");
    console.log(JSON.stringify({ action, status: result.status, applied: result.applied, mutationPerformed: result.mutationPerformed }));
    if (result.status === "BLOCKED") process.exitCode = 1;
    if (result.status === "SCHEMA_PENDING") {
      console.error("Owner schema is not yet applied for these release targets; run the approved schema-prerequisites workflow first");
      process.exitCode = 1;
    }
  })().catch(error => { console.error(error.message); process.exitCode = 1; });
}
