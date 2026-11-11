import test from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { readReleaseTargetConfigs, selectTargets } from "./circleci-release-plan.mjs";
import { assertPipelineCacheTarget, pipelineCacheSchema, runPipelineCacheSchema,
  PIPELINE_CACHE_ACCOUNT, PIPELINE_CACHE_DATABASE, PIPELINE_CACHE_SOURCE } from "./production-pipeline-cache-schema.mjs";

const migration = () => readFileSync(new URL(`../../${PIPELINE_CACHE_SOURCE}`, import.meta.url), "utf8");
function fixture(sql) {
  const db = new DatabaseSync(":memory:"), calls = [];
  if (sql) db.exec(sql);
  const request = async (method, path, body) => {
    assert.equal(method, "POST");
    assert.equal(path, `/accounts/${PIPELINE_CACHE_ACCOUNT}/d1/database/${PIPELINE_CACHE_DATABASE}/query`);
    assert.match(body.sql, /^SELECT type,name,tbl_name,sql FROM sqlite_master WHERE /);
    calls.push(body.sql);
    return [{success: true, results: db.prepare(body.sql).all()}];
  };
  return {db, calls, request};
}
test("migration0018 selects Pipeline and missing schema blocks without applying anything", async () => {
  assert.deepEqual(selectTargets([PIPELINE_CACHE_SOURCE]), ["pipeline"]);
  const f = fixture();
  try {
    await assert.rejects(runPipelineCacheSchema({action: "preflight", request: f.request}), /migration0018 prerequisite missing/);
    assert.equal(f.calls.length, 1);
    assert.equal(f.db.prepare("SELECT count(*) AS n FROM sqlite_master").get().n, 0);
  } finally {f.db.close();}
});
test("exact existing schema is independently read without certifying or rewriting cache data", async () => {
  const f = fixture(migration());
  try {
    f.db.exec("CREATE TABLE accounts(id TEXT PRIMARY KEY, payload TEXT); INSERT INTO accounts VALUES('unmarked','preserve legacy data');");
    const result = await runPipelineCacheSchema({action: "preflight", request: f.request});
    assert.equal(result.status, "READY");
    assert.equal(result.schemaSha256, pipelineCacheSchema().sha256);
    assert.equal(result.mutationPerformed, false); assert.equal(result.backfillPerformed, false);
    assert.equal(result.dataReconciliationVerified, false);
    assert.equal(f.db.prepare("SELECT count(*) AS n FROM pipeline_entity_cache_handoffs").get().n, 0);
    assert.equal(f.db.prepare("SELECT payload FROM accounts").get().payload, "preserve legacy data");
    assert.equal(f.calls.length, 1); assert.doesNotMatch(JSON.stringify(result), /preserve legacy data/);
  } finally {f.db.close();}
});
for (const [name, change] of [
  ["version check", sql => sql.replace("CHECK (canonical_version > 0)", "")],
  ["event hash length", sql => sql.replace("CHECK (length(event_hash) = 64)", "")],
  ["payload hash", sql => sql.replace("payload_hash TEXT NOT NULL", "payload_hash TEXT")],
  ["tenant ownership primary key", sql => sql.replace("PRIMARY KEY (tenant_id, entity_type, record_id)", "PRIMARY KEY (entity_type, record_id)")],
  ["extra trigger", sql => `${sql}\nCREATE TRIGGER unexpected_handoff AFTER INSERT ON pipeline_entity_cache_handoffs BEGIN DELETE FROM pipeline_entity_cache_handoffs; END;`],
]) test(`rejects ${name} drift without automatic repair`, async () => {
  const f = fixture(change(migration()));
  try {
    await assert.rejects(runPipelineCacheSchema({action: "preflight", request: f.request}), /drift repair/);
    assert.equal(f.calls.length, 1);
  } finally {f.db.close();}
});
test("invalid D1 response or mutation action cannot establish readiness", async () => {
  for (const value of [null, [], [{success: false, results: []}], [{success: true}], [{success: true, results: []}, {success: true, results: []}]])
    await assert.rejects(runPipelineCacheSchema({action: "preflight", request: async () => value}), /inventory was not confirmed/);
  let called = false;
  await assert.rejects(runPipelineCacheSchema({action: "apply", request: async () => {called = true;}}), /read-only/);
  assert.equal(called, false);
});
test("requires the exact production lane, account and single CACHE_DB binding", () => {
  const source = readReleaseTargetConfigs(["pipeline"]).pipeline;
  assert.doesNotThrow(() => assertPipelineCacheTarget(source));
  for (const mutate of [
    config => {config.env.prod.name = "pipeline-test";},
    config => {config.env.prod.account_id = "other-account";},
    config => {config.env.prod.d1_databases.find(item => item.binding === "CACHE_DB").database_id = "other-database";},
    config => {config.env.prod.d1_databases.push({...config.env.prod.d1_databases.find(item => item.binding === "CACHE_DB")});},
    config => {delete config.env.prod;},
  ]) {
    const config = structuredClone(source); mutate(config);
    assert.throws(() => assertPipelineCacheTarget(config), /CACHE_DB target/);
  }
});
test("changed migration must be reviewed before a future publication", () => {
  const root = mkdtempSync(join(tmpdir(), "pipeline-cache-schema-"));
  try {
    const target = join(root, PIPELINE_CACHE_SOURCE); mkdirSync(dirname(target), {recursive: true});
    writeFileSync(target, migration() + "\nDELETE FROM pipeline_entity_cache_handoffs;\n");
    assert.throws(() => pipelineCacheSchema(root), /Review changed Pipeline migration0018/);
  } finally {rmSync(root, {recursive: true, force: true});}
});
test("protected executor gates before approval and again before any publication mutation, retaining evidence", () => {
  const source = readFileSync(new URL("./circleci-production.sh", import.meta.url), "utf8");
  const calls = [...source.matchAll(/node scripts\/release\/production-pipeline-cache-schema\.mjs preflight "\$REPORT_DIR\/(pipeline-cache-schema-(?:preflight|prepublish)\.json)"/g)];
  assert.equal(calls.length, 2);
  const validationStop = source.indexOf('if [[ "${RELEASE_VALIDATE_ONLY:-false}" == true ]]');
  assert.ok(calls[0].index < validationStop);
  assert.ok(calls[1].index > validationStop && calls[1].index < source.indexOf('git tag "$TAG" "$SHA"'));
  for (const call of calls) assert.match(source.slice(call.index - 65, call.index), /TARGETS.*pipeline/s);
  assert.match(source, /pipelineCacheSchemaEvidence: targets\.includes\("pipeline"\) \? "pipeline-cache-schema-prepublish\.json" : null/);
  const testPath = "scripts/release/production-pipeline-cache-schema.test.mjs";
  for (const path of ["../../.circleci/config.yml", "../../.github/workflows/gate.yml", "../vercel-ci/gates.json", "./circleci-production.sh"])
    assert.ok(readFileSync(new URL(path, import.meta.url), "utf8").includes(testPath), `Missing guard test in ${path}`);
});
