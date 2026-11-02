import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import test from "node:test";
import { DATABASE_ID, managedConnectionsSchema, runManagedConnectionsSchema } from "./production-managed-connections-schema.mjs";
import { selectTargets } from "./circleci-release-plan.mjs";

const env = { CI: "true", CIRCLE_BRANCH: "main", CIRCLE_WORKFLOW_ID: "fixture-workflow", RELEASE_MODE: "release", RELEASE_SCHEMA_PUBLISH: "true" };

test("a standalone managed-connection migration selects its Gateway publication", () => {
  assert.deepEqual(selectTargets(["sql-migrations/d1/031_managed_connection_intents.sql"]), ["gateway"]);
});

function fixture() {
  const db = new DatabaseSync(":memory:"), calls = [];
  const request = async (method, path, body) => {
    assert.equal(method, "POST");
    assert.ok(path.endsWith(`/d1/database/${DATABASE_ID}/query`));
    calls.push(body.sql);
    if (/^SELECT/.test(body.sql)) return [{ success: true, results: db.prepare(body.sql).all() }];
    db.exec(body.sql);
    return [{ success: true, results: [] }];
  };
  return { db, calls, request };
}

test("preflight is read-only; protected apply is additive and preserves existing intents", async () => {
  const f = fixture();
  try {
    f.db.exec("CREATE TABLE tenant_connections (id TEXT PRIMARY KEY, sensitive_reference TEXT); INSERT INTO tenant_connections VALUES ('existing', 'leave-alone')");
    const plan = await runManagedConnectionsSchema({ action: "preflight", request: f.request });
    assert.deepEqual(plan.missingTables, ["managed_connection_flows", "managed_connection_intents"]);
    assert.equal(plan.applied, false);
    assert.ok(f.calls.every(sql => /^SELECT/.test(sql)));
    assert.equal((await runManagedConnectionsSchema({ action: "apply", request: f.request, env })).applied, true);
    f.db.exec("INSERT INTO managed_connection_intents(id,tenant_id,workspace_id,owner_actor_id,provider_key,configuration_version,environment,created_at,updated_at) VALUES('keep','tenant','workspace','owner','notion','notion-mcp-v1','production','now','now')");
    assert.equal((await runManagedConnectionsSchema({ action: "apply", request: f.request, env })).applied, false);
    assert.equal(f.db.prepare("SELECT COUNT(*) AS n FROM managed_connection_intents").get().n, 1);
    assert.equal(f.db.prepare("SELECT sensitive_reference FROM tenant_connections WHERE id='existing'").get().sensitive_reference, "leave-alone");
  } finally { f.db.close(); }
});

test("preflight rejects changed ownership constraints instead of trusting column names", async () => {
  const f = fixture();
  try {
    f.db.exec(managedConnectionsSchema().sql.replace("UNIQUE (tenant_id, workspace_id, owner_actor_id, provider_key, environment),", ""));
    await assert.rejects(runManagedConnectionsSchema({ action: "apply", request: f.request, env }), /explicit drift repair/);
    assert.ok(f.calls.every(sql => /^SELECT/.test(sql)));
  } finally { f.db.close(); }
});

test("preflight preserves literal case when checking environment constraints", async () => {
  const f = fixture();
  try {
    f.db.exec(managedConnectionsSchema().sql.replace("'production'", "'PRODUCTION'"));
    await assert.rejects(runManagedConnectionsSchema({ action: "preflight", request: f.request }), /explicit drift repair/);
    assert.ok(f.calls.every(sql => /^SELECT/.test(sql)));
  } finally { f.db.close(); }
});

test("missing indexes are added without changing tables or records", async () => {
  const f = fixture();
  try {
    f.db.exec(managedConnectionsSchema().sql);
    f.db.exec("DROP INDEX idx_managed_connection_flows_expiry");
    const plan = await runManagedConnectionsSchema({ action: "preflight", request: f.request });
    assert.deepEqual(plan.missingTables, []);
    assert.deepEqual(plan.missingIndices, ["idx_managed_connection_flows_expiry"]);
    assert.equal((await runManagedConnectionsSchema({ action: "apply", request: f.request, env })).applied, true);
  } finally { f.db.close(); }
});

for (const extra of [{ CI: "false" }, { CIRCLE_BRANCH: "dev" }, { RELEASE_VALIDATE_ONLY: "true" }, { RELEASE_SCHEMA_PUBLISH: "false" }, { RELEASE_MODE: "ci" }, { CIRCLE_WORKFLOW_ID: "" }]) {
  test(`apply rejects unprotected context before network access: ${JSON.stringify(extra)}`, async () => {
    await assert.rejects(runManagedConnectionsSchema({ action: "apply", request: () => { throw new Error("network reached"); }, env: { ...env, ...extra } }), /protected production publication/);
  });
}

test("protected Gateway publication checks the schema before approval and applies before deployment", () => {
  const release = readFileSync(new URL("./circleci-production.sh", import.meta.url), "utf8");
  const preflight = release.indexOf("production-managed-connections-schema.mjs preflight");
  const apply = release.indexOf("production-managed-connections-schema.mjs apply");
  const approval = release.indexOf('if [[ "${RELEASE_VALIDATE_ONLY:-false}" == true ]]');
  assert.ok(preflight >= 0 && preflight < approval);
  assert.ok(apply > approval && apply < release.indexOf('echo "DEPLOY $service"'));
  assert.match(release.slice(preflight - 90, preflight), /TARGETS.*gateway/s);
});
