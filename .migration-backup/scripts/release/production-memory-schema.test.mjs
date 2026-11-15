import test from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
import { memorySchema, reviewMemoryInventory, runMemorySchema, DATABASE_ID } from "./production-memory-schema.mjs";

const env = { CI: "true", CIRCLE_BRANCH: "main", CIRCLE_WORKFLOW_ID: "fixture-workflow", RELEASE_MODE: "release", RELEASE_SCHEMA_PUBLISH: "true" };
function fixture() {
  const db = new DatabaseSync(":memory:");
  const calls = [];
  const request = async (method, path, body) => {
    assert.equal(method, "POST");
    assert.ok(path.endsWith(`/d1/database/${DATABASE_ID}/query`));
    calls.push(body.sql);
    if (/^PRAGMA|^SELECT/.test(body.sql)) return [{ success: true, results: db.prepare(body.sql).all() }];
    db.exec(body.sql);
    return [{ success: true, results: [] }];
  };
  return { db, calls, request };
}
test("preflight reads schema only; protected creation persists the exact reviewed tables and is idempotent", async () => {
  const f = fixture();
  try {
    const plan = await runMemorySchema({ action: "preflight", request: f.request });
    assert.deepEqual(plan.missingTables, ["org_memory", "memory_promotion_audit", "personal_memory"]);
    assert.equal(plan.applied, false);
    assert.ok(f.calls.every(sql => /^PRAGMA|^SELECT/.test(sql)));
    const first = await runMemorySchema({ action: "apply", request: f.request, env });
    assert.equal(first.applied, true);
    f.db.exec("INSERT INTO org_memory(id,tenant_id,content,created_at,updated_at) VALUES('fixture-record','fixture-tenant','preserve me','now','now')");
    const second = await runMemorySchema({ action: "apply", request: f.request, env });
    assert.equal(second.applied, false);
    assert.equal(f.db.prepare("SELECT content FROM org_memory WHERE id='fixture-record'").get().content, "preserve me");
  } finally { f.db.close(); }
});
test("fresh personal schema supports both current writer shapes and tenant/user-scoped reads", () => {
  const db = new DatabaseSync(":memory:");
  try {
    db.exec(memorySchema().sql);
    db.exec("INSERT INTO personal_memory(id,tenant_id,user_id,topic,category,content,metadata,embedding,created_at,updated_at) VALUES('pipeline','tenant-a','user-a','Topic','preference','private preference','{}',NULL,'now','now')");
    db.exec("INSERT INTO personal_memory(id,tenant_id,user_id,title,category,content,created_at,updated_at) VALUES('favorite','tenant-a','user-a','Saved item','favorite','private favorite','now','now'),('foreign','tenant-b','user-a','Other tenant','note','private other tenant','now','now'),('other-owner','tenant-a','user-b','Other owner','note','private other owner','now','now')");
    const own = db.prepare("SELECT COALESCE(title,topic) AS topic FROM personal_memory WHERE tenant_id=? AND user_id=? ORDER BY id").all('tenant-a','user-a');
    assert.deepEqual(own.map(row => row.topic), ['Saved item','Topic']);
  } finally { db.close(); }
});
test("existing partial tables require explicit drift repair and are never altered", async () => {
  const f = fixture();
  try {
    f.db.exec("CREATE TABLE org_memory(id TEXT PRIMARY KEY,tenant_id TEXT)");
    await assert.rejects(runMemorySchema({ action: "apply", request: f.request, env }), /drift repair/);
    assert.ok(f.calls.every(sql => /^PRAGMA|^SELECT/.test(sql)));
    const schema = memorySchema();
    assert.throws(() => reviewMemoryInventory(schema, { tables: { org_memory: [{ ...schema.tables.org_memory[0], type: "INTEGER" }], memory_promotion_audit: [] }, indices: [] }), /differs/);
  } finally { f.db.close(); }
});
for (const extra of [{ CI: "false" }, { CIRCLE_BRANCH: "dev" }, { RELEASE_VALIDATE_ONLY: "true" }, { RELEASE_SCHEMA_PUBLISH: "false" }, { RELEASE_MODE: "ci" }, { CIRCLE_WORKFLOW_ID: "" }]) {
  test(`apply denies unauthorized context before network access: ${JSON.stringify(extra)}`, async () => {
    await assert.rejects(runMemorySchema({ action: "apply", request: () => { throw new Error("network boundary reached"); }, env: { ...env, ...extra } }), /protected production publication/);
  });
}
test("the release validates before approval and applies before publishing Pipeline", () => {
  const source = readFileSync(new URL("./circleci-production.sh", import.meta.url), "utf8");
  assert.ok(source.indexOf("production-memory-schema.mjs preflight") < source.indexOf('if [[ "${RELEASE_VALIDATE_ONLY:-false}" == true ]]'));
  assert.ok(source.indexOf("production-memory-schema.mjs apply") > source.indexOf('if [[ "${RELEASE_VALIDATE_ONLY:-false}" == true ]]'));
  assert.ok(source.indexOf("production-memory-schema.mjs apply") < source.indexOf('echo "DEPLOY $service"'));
});
