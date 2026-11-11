import test from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
import {
  MANIFEST, SUPERSEDED, D1_TARGETS, PG_CREDENTIAL, splitSql, classifyPg, readSources, selectEntries, assertRerunnablePg,
  assertPgCredentialTarget, productionHyperdriveId, planD1, planPg, pgObjects, pgExecutableSql, runOwnerSchema,
} from "./production-owner-schema.mjs";
import { readReleaseTargetConfigs } from "./circleci-release-plan.mjs";
import { parse } from "yaml";

const authority = { CI: "true", CIRCLE_BRANCH: "main", CIRCLE_WORKFLOW_ID: "fixture-workflow", RELEASE_MODE: "schema", RELEASE_SCHEMA_PUBLISH: "true" };
const HYPERDRIVE = "41b0649f6f274b589bccc9d2e6690637";
const origin = { host: "ep-polished-meadow-awdoz02w-pooler.c-12.us-east-1.aws.neon.tech", database: "neondb" };
const pgUrl = "postgresql://schema_owner@ep-polished-meadow-awdoz02w.c-12.us-east-1.aws.neon.tech/neondb?sslmode=require";

function d1Fixture() {
  const dbs = {};
  for (const t of Object.values(D1_TARGETS)) dbs[t.id] = new DatabaseSync(":memory:");
  // Production prerequisites outside this tool's ownership (verified live in the readback).
  dbs[D1_TARGETS["spine-cache"].id].exec("CREATE TABLE tenant_spine_config (tenant_id TEXT PRIMARY KEY, memory_categories TEXT, governance_defaults TEXT)");
  dbs[D1_TARGETS["canonical-spine"].id].exec("CREATE TABLE execution_reconciliations (id TEXT PRIMARY KEY, tenant_id TEXT, execution_id TEXT)");
  const calls = [];
  const query = async (id, sql, opts = {}) => {
    calls.push({ id, write: Boolean(opts.allResults) });
    if (opts.allResults) { dbs[id].exec(sql); return [{ success: true }]; }
    return dbs[id].prepare(sql).all();
  };
  return { dbs, calls, query };
}
function pgFixture(root = process.cwd()) {
  const sources = readSources(MANIFEST.filter(e => e.target === "pg"), root);
  const present = new Map(), applied = [];
  return {
    applied,
    inventory: async objects => objects.map(o => ({ kind: o.kind, name: o.name, present: present.has(`${o.kind}:${o.name}`), bodies: present.get(`${o.kind}:${o.name}`) ?? null })),
    applyFile: async sql => {
      const source = sources.find(s => pgExecutableSql(s) === sql);
      if (!source) throw new Error("unreviewed SQL");
      applied.push(source.id);
      for (const o of pgObjects(source)) present.set(`${o.kind}:${o.name}`, o.kind === "function" ? [o.body] : true);
    },
  };
}

test("every source is pinned, classifies and keeps reviewed dependency order", () => {
  const sources = readSources();
  assert.equal(sources.length, MANIFEST.length);
  assert.equal(new Set(MANIFEST.map(e => e.id)).size, MANIFEST.length);
  assert.equal(new Set(MANIFEST.map(e => e.file)).size, MANIFEST.length);
  MANIFEST.forEach((e, i) => e.after.forEach(d => assert.ok(MANIFEST.findIndex(x => x.id === d) < i, `${e.id} must follow ${d}`)));
  const data = sources.flatMap(s => s.statements.filter(st => st.kind === "data").map(st => `${s.id}:${st.table}`));
  assert.deepEqual(data, ["d1-109-work-retry-revisions:pipeline_work_retry_events"]);
  assert.ok(MANIFEST.indexOf(MANIFEST.find(e => e.target !== "pg")) > MANIFEST.findLastIndex(e => e.target === "pg"), "PostgreSQL applies first");
});

test("superseded root migrations are never applied and are fully covered by D1 026", () => {
  const owner = readFileSync("sql-migrations/d1/026_org_memory_current.sql", "utf8");
  for (const s of SUPERSEDED) {
    assert.ok(!MANIFEST.some(e => e.file === s.file));
    const sql = readFileSync(s.file, "utf8");
    for (const [, column] of sql.matchAll(/ADD COLUMN (\w+)/g)) assert.ok(owner.includes(column), `${s.file}: ${column} not in 026`);
    for (const [, index] of sql.matchAll(/CREATE INDEX IF NOT EXISTS (\w+)/g)) assert.ok(owner.includes(index), `${s.file}: ${index} not in 026`);
  }
});

test("a changed reviewed source is refused before any inventory", () => {
  assert.throws(() => readSources([{ ...MANIFEST[0], sha256: "0".repeat(64) }]), /Review changed migration/);
});

test("splitting honours SQLite trigger bodies with CASE and PostgreSQL dollar quotes", () => {
  const d1 = splitSql("CREATE TABLE a(x);\nCREATE TRIGGER t AFTER INSERT ON a BEGIN UPDATE a SET x = CASE WHEN NEW.x > 0 THEN 1 ELSE 0 END; SELECT 1; END;\n-- tail;\nINSERT INTO a VALUES (';');", "d1");
  assert.equal(d1.length, 3);
  assert.match(d1[1], /END$/);
  const pg = splitSql("BEGIN;\nCREATE OR REPLACE FUNCTION f() RETURNS int LANGUAGE sql AS $body$ SELECT 1; $body$;\nDO $$ BEGIN PERFORM 1; END $$;\nCOMMIT;", "pg");
  assert.deepEqual(pg.map(s => classifyPg(s).kind), ["transaction", "function", "do", "transaction"]);
});

test("PostgreSQL sources must be re-runnable", () => {
  for (const sql of ["CREATE TABLE spine.x (id int)", "ALTER TABLE spine.x ADD COLUMN y int", "CREATE INDEX x_idx ON spine.x (id)",
    "CREATE FUNCTION spine.f() RETURNS int AS $$ SELECT 1 $$ LANGUAGE sql", "CREATE TRIGGER t BEFORE UPDATE ON spine.x FOR EACH ROW EXECUTE FUNCTION spine.f()",
    "UPDATE spine.x SET y = 1", "ALTER TABLE spine.x DROP COLUMN y"])
    assert.throws(() => assertRerunnablePg({ id: "fixture" }, [classifyPg(sql)]), /re-runnable|unsupported|OR REPLACE/, sql);
  assert.doesNotThrow(() => assertRerunnablePg({ id: "fixture" }, ["DROP TRIGGER IF EXISTS t ON spine.x", "CREATE TRIGGER t BEFORE UPDATE ON spine.x FOR EACH ROW EXECUTE FUNCTION spine.f()"].map(classifyPg)));
});

test("release targets select their owners' migrations plus declared prerequisites", () => {
  assert.deepEqual(selectEntries(["govern"]).map(e => e.id), ["d1-govern-001-human-decisions", "d1-govern-002-policy-changes", "d1-govern-003-execution-refusals"]);
  assert.deepEqual(selectEntries(["hermes"]).map(e => e.id), ["d1-govern-003-execution-refusals"]);
  const pipeline = selectEntries(["pipeline"]).map(e => e.id);
  assert.ok(pipeline.includes("d1-103-work-retry-outbox") && pipeline.includes("d1-109-work-retry-revisions"));
  assert.deepEqual(selectEntries(["marketing"]), []);
  assert.throws(() => selectEntries(["unknown"]), /registered release targets/);
});

test("PostgreSQL target is pinned to the production Hyperdrive origin, not a branch name", () => {
  const configs = readReleaseTargetConfigs(["pipeline", "gateway", "spine"]);
  assert.equal(productionHyperdriveId(configs), HYPERDRIVE);
  assert.deepEqual(assertPgCredentialTarget(pgUrl, origin), { endpoint: "ep-polished-meadow-awdoz02w", database: "neondb" });
  assert.throws(() => assertPgCredentialTarget(pgUrl.replace("ep-polished-meadow-awdoz02w", "ep-aged-tooth-awmhna1n"), origin), /production Hyperdrive origin/);
  assert.throws(() => assertPgCredentialTarget(pgUrl.replace("/neondb", "/otherdb"), origin), /production Hyperdrive origin/);
  assert.throws(() => assertPgCredentialTarget("mysql://x@ep-polished-meadow-awdoz02w/neondb", origin), /PostgreSQL URL/);
});

test("D1 planning skips existing objects, applies only missing statements and gates data changes", () => {
  const [outbox, retry, revisions] = readSources(MANIFEST.filter(e => ["d1-100-pipeline-outbox", "d1-103-work-retry-outbox", "d1-109-work-retry-revisions"].includes(e.id)));
  const existing = { master: [{ type: "table", name: "tenant_spine_config", sql: "CREATE TABLE tenant_spine_config (tenant_id TEXT)" }], columns: { tenant_spine_config: ["tenant_id", "memory_categories", "governance_defaults"] } };
  const fresh = planD1([outbox, retry, revisions], existing);
  assert.deepEqual(fresh.map(p => p.state), ["partial", "absent", "absent"]);
  assert.ok(fresh[0].pending.every(st => st.kind !== "column"), "existing columns are not re-added");
  assert.ok(fresh[2].pending.some(st => st.kind === "data"), "data runs only against the table created in this plan");
  const retryTable = retry.statements.find(st => st.kind === "table");
  const withRows = { master: [...existing.master, { type: "table", name: "pipeline_work_retry_events", sql: retryTable.text }],
    columns: { ...existing.columns, pipeline_work_retry_events: ["id", "tenant_id", "work_key", "payload", "status", "attempts", "created_at", "updated_at", "succeeded_at", "last_error"] } };
  const occupied = planD1([revisions], withRows, { pipeline_work_retry_events: 3 });
  assert.match(occupied[0].refusals.join(), /requires review/);
  assert.deepEqual(occupied[0].drift, []);
  assert.equal(planD1([revisions], withRows, { pipeline_work_retry_events: 0 })[0].refusals.length, 0);
});

test("an existing object that differs from the reviewed source is drift, not silently skipped", () => {
  const [handoffs] = readSources(MANIFEST.filter(e => e.id === "d1-govern-001-human-decisions"));
  const index = handoffs.statements.find(st => st.kind === "index");
  const drifted = { master: [{ type: "index", name: index.name, sql: `CREATE INDEX ${index.name} ON ${index.table}(other_column)` }], columns: {} };
  assert.match(planD1([handoffs], drifted)[0].drift.join(), /differs from reviewed source/);
});

test("an existing table with matching column names but different constraints is drift", () => {
  const [handoffs] = readSources(MANIFEST.filter(e => e.id === "d1-pipeline-0018-cache-handoffs"));
  const table = handoffs.statements.find(st => st.kind === "table");
  const columns = (sql) => { const db = new DatabaseSync(":memory:"); db.exec(sql); const r = db.prepare(`SELECT name FROM pragma_table_info('${table.name}')`).all().map(x => x.name); db.close(); return r; };
  const loose = `CREATE TABLE ${table.name} (${columns(table.text).map(c => `${c} TEXT`).join(", ")})`;
  const plan = planD1([handoffs], { master: [{ type: "table", name: table.name, sql: loose }], columns: { [table.name]: columns(table.text) } });
  assert.match(plan[0].drift.join(), /definition differs from reviewed source/);
  const exact = planD1([handoffs], { master: [{ type: "table", name: table.name, sql: table.text }], columns: { [table.name]: columns(table.text) } });
  assert.deepEqual(exact[0].drift, []);
  assert.equal(exact[0].state, "applied");
});

test("a table extended by a later reviewed ADD COLUMN is not mistaken for drift", () => {
  const [retry, revisions] = readSources(MANIFEST.filter(e => ["d1-103-work-retry-outbox", "d1-109-work-retry-revisions"].includes(e.id)));
  const db = new DatabaseSync(":memory:");
  for (const st of [...retry.statements, ...revisions.statements].filter(x => x.kind !== "data")) db.exec(st.text);
  const master = db.prepare("SELECT type, name, sql FROM sqlite_master WHERE sql IS NOT NULL").all();
  const columns = Object.fromEntries(master.filter(o => o.type === "table").map(o => [o.name, db.prepare(`SELECT name FROM pragma_table_info('${o.name}')`).all().map(x => x.name)]));
  db.close();
  const plan = planD1([retry, revisions], { master, columns });
  assert.deepEqual(plan.map(p => [p.state, p.drift]), [["applied", []], ["applied", []]]);
});

test("stale PostgreSQL function bodies are re-applied rather than certified by presence", () => {
  const [receipts] = readSources(MANIFEST.filter(e => e.id === "pg-113-canonical-intake-receipts"));
  const objs = pgObjects(receipts);
  const current = objs.map(o => ({ present: true, bodies: o.kind === "function" ? [o.body] : null }));
  assert.equal(planPg([receipts], { [receipts.id]: current })[0].state, "applied");
  const stale = objs.map(o => ({ present: true, bodies: o.kind === "function" ? ["\nBEGIN /* earlier body */ END;\n"] : null }));
  assert.deepEqual(planPg([receipts], { [receipts.id]: stale })[0].stale.length, 2);
});

test("apply is refused outside the separately approved schema workflow, including inside code releases", async () => {
  for (const env of [{ [PG_CREDENTIAL]: pgUrl }, ...["release", "hotfix", "rollback"].map(mode => ({ ...authority, RELEASE_MODE: mode, [PG_CREDENTIAL]: pgUrl })),
    { ...authority, CIRCLE_BRANCH: "dev", [PG_CREDENTIAL]: pgUrl }, { ...authority, RELEASE_SCHEMA_PUBLISH: "false", [PG_CREDENTIAL]: pgUrl }]) {
    const d1 = d1Fixture();
    await assert.rejects(runOwnerSchema({ action: "apply", env, d1Query: d1.query, pg: pgFixture(), resolveHyperdrive: async () => origin }), /schema-prerequisites workflow/);
    assert.equal(d1.calls.length, 0);
  }
});

test("PostgreSQL owners fail closed without the pinned credential", async () => {
  const d1 = d1Fixture();
  await assert.rejects(runOwnerSchema({ action: "preflight", targets: ["pipeline"], env: {}, d1Query: d1.query, pg: pgFixture(), resolveHyperdrive: async () => origin }), new RegExp(PG_CREDENTIAL));
});

test("protected apply converges, reads back independently and is idempotent", async () => {
  const d1 = d1Fixture(), pg = pgFixture();
  const requested = [];
  const resolveHyperdrive = async id => { requested.push(id); return origin; };
  const env = { ...authority, [PG_CREDENTIAL]: pgUrl };
  const preflight = await runOwnerSchema({ action: "preflight", env, d1Query: d1.query, pg, resolveHyperdrive });
  assert.equal(preflight.status, "READY_TO_APPLY");
  assert.equal((await runOwnerSchema({ action: "verify", env, d1Query: d1.query, pg, resolveHyperdrive })).status, "SCHEMA_PENDING");
  assert.equal(preflight.mutationPerformed, false);
  assert.ok(d1.calls.every(c => !c.write), "preflight never writes");
  const applied = await runOwnerSchema({ action: "apply", env, d1Query: d1.query, pg, resolveHyperdrive });
  assert.equal(applied.status, "APPLIED");
  assert.deepEqual(applied.applied, MANIFEST.map(e => e.id));
  assert.ok(applied.after.d1.every(p => p.state === "applied") && applied.after.pg.every(p => p.state === "applied"));
  assert.deepEqual([...new Set(requested)], [HYPERDRIVE]);
  const again = await runOwnerSchema({ action: "preflight", env, d1Query: d1.query, pg, resolveHyperdrive });
  assert.equal(again.status, "READY_NO_CHANGES");
  assert.equal((await runOwnerSchema({ action: "verify", env, d1Query: d1.query, pg, resolveHyperdrive })).status, "VERIFIED");
  assert.ok(!JSON.stringify(applied).includes("schema_owner@"), "receipts never carry the credential");
});

test("code releases only verify owner schema, before any mutation, leaving the strict checkers in place", () => {
  const script = readFileSync("scripts/release/circleci-production.sh", "utf8");
  const verify = script.indexOf('production-owner-schema.mjs verify "$REPORT_DIR/owner-schema-verified.json" "${TARGETS[@]}"');
  const validateStop = script.indexOf('if [[ "${RELEASE_VALIDATE_ONLY:-false}" == true ]]');
  const marker = script.indexOf("plan_production_marker\nMARKER_PLANNED=true");
  assert.ok(verify > 0 && verify < validateStop && validateStop < marker, "verify runs during validation, before any mutation");
  assert.doesNotMatch(script, /production-owner-schema\.mjs apply/, "code releases never change owner schema");
  assert.match(script, /node --test [^\n]*scripts\/release\/production-owner-schema\.test\.mjs/);
});

test("owner schema is changed only by an approval-gated, main-only workflow", () => {
  const config = parse(readFileSync(".circleci/config.yml", "utf8"));
  const workflow = config.workflows["schema-prerequisites"];
  assert.deepEqual(workflow.when.and[0], { equal: [true, "<< pipeline.parameters.schema_prerequisites >>"] });
  assert.equal(config.parameters.schema_prerequisites.default, false);
  const jobs = Object.fromEntries(workflow.jobs.map(j => { const [k, v] = Object.entries(j)[0]; return [v.name ?? k, { job: k, ...v }]; }));
  assert.equal(jobs["approve-schema-prerequisites"].type, "approval");
  assert.deepEqual(jobs["approve-schema-prerequisites"].requires, ["validate-schema-prerequisites"]);
  const apply = jobs["apply-schema-prerequisites"];
  assert.equal(apply.action, "apply");
  assert.deepEqual(apply.requires, ["approve-schema-prerequisites"]);
  assert.equal(apply.context, "spine-production");
  assert.deepEqual(apply.filters.branches.only, "main");
  assert.equal(jobs["validate-schema-prerequisites"].action, "preflight");
  assert.equal(config.jobs["owner-schema"].environment.RELEASE_MODE, "schema");
  // Never alongside a code release, a dev deploy or the CI gate in the same pipeline.
  for (const condition of [
    { equal: ["", "<< pipeline.parameters.deploy_component >>"] },
    { equal: ["ci", "<< pipeline.parameters.release_mode >>"] },
    { equal: [false, "<< pipeline.parameters.deploy_vercel_dev >>"] },
  ]) assert.ok(workflow.when.and.some(c => JSON.stringify(c) === JSON.stringify(condition)), JSON.stringify(condition));
  assert.ok(config.workflows.ci.when.and.some(c => JSON.stringify(c) === JSON.stringify({ equal: [false, "<< pipeline.parameters.schema_prerequisites >>"] })));
  // CircleCI 2.1 treats an unescaped `<<` as a parameter tag; the here-string must be escaped.
  const command = config.jobs["owner-schema"].steps.find(s => s.run?.name?.startsWith("Owner schema")).run.command;
  assert.doesNotMatch(command.replaceAll("\\<<", ""), /<<(?! parameters\.| pipeline\.)/);
  for (const [name, wf] of Object.entries(config.workflows)) {
    if (name === "schema-prerequisites") continue;
    assert.ok(!wf.jobs.some(j => typeof j === "object" && Object.keys(j)[0] === "owner-schema"), `${name} must not change owner schema`);
  }
});
