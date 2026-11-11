import assert from "node:assert/strict";
import test from "node:test";
import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
import { runTenantsSchema, tenantsSchema, TENANTS_SCHEMA_SOURCES } from "./production-tenants-schema.mjs";
import { selectTargets } from "./circleci-release-plan.mjs";
import { TENANTS_DATABASES } from "./tenants-version.mjs";
const env = { CI: "true", CIRCLE_BRANCH: "main", CIRCLE_WORKFLOW_ID: "fixture", RELEASE_MODE: "release", RELEASE_SCHEMA_PUBLISH: "true" };
const migration = file => readFileSync(new URL(`../../services/tenants/migrations/${file}`, import.meta.url), "utf8");
function fixture({ withConnectors = true } = {}) {
  const db = new DatabaseSync(":memory:"), calls = [];
  db.exec(migration("0001_init_tenants.sql"));
  db.exec("ALTER TABLE tenant_users ADD COLUMN principal_id TEXT");
  db.exec(`INSERT INTO tenants(id,name,slug) VALUES('keep','Existing tenant','existing');
    INSERT INTO tenant_users(id,tenant_id,email,principal_id,role) VALUES('member','keep','fixture@example.test','actor','owner');
    INSERT INTO workspaces(id,tenant_id,name) VALUES('workspace','keep','Existing workspace');`);
  if (withConnectors) {
    db.exec(migration("0006_connectors.sql"));
    db.exec("INSERT INTO connectors(id,user_id,tenant_id,provider,access_token,created_at,updated_at) VALUES('connection','actor','keep','fixture','synthetic-encrypted-placeholder','before','before')");
  }
  let loseApplyResponse = false, omitReadback = false;
  const request = async (method, path, body) => {
    assert.equal(method, "POST");
    assert.ok(path.endsWith(`/d1/database/${TENANTS_DATABASES.prod}/query`));
    calls.push(body.sql);
    if (/^SELECT/.test(body.sql)) {
      let results = db.prepare(body.sql).all();
      if (omitReadback && body.sql.includes("sqlite_master")) results = results.filter(row => row.name !== "platform_api_keys");
      return [{ success: true, results }];
    }
    db.exec(body.sql);
    if (loseApplyResponse) { loseApplyResponse = false; throw new Error("fixture lost response"); }
    return [{ success: true, results: [] }];
  };
  return { db, calls, request, loseResponse() { loseApplyResponse = true; }, omitReceipt() { omitReadback = true; } };
}
for (const file of Object.keys(TENANTS_SCHEMA_SOURCES)) test(`${file} selects the real Tenants release owner`, () => {
  assert.deepEqual(selectTargets([`services/tenants/migrations/${file}`]), ["tenants"]);
});
test("read-only preflight and repeat protected apply preserve existing data and create no grants", async () => {
  const f = fixture();
  try {
    f.db.exec("CREATE TABLE unrelated_private_fixture(id TEXT PRIMARY KEY)");
    const plan = await runTenantsSchema({ action: "preflight", request: f.request });
    assert.equal(plan.applied, false);
    assert.ok(plan.missingObjects.some(row => row.name === "platform_api_keys"));
    assert.ok(f.calls.every(sql => /^SELECT/.test(sql)));
    assert.ok(!plan.before.inventory.some(row => row.name === "unrelated_private_fixture"));
    const applied = await runTenantsSchema({ action: "apply", request: f.request, env });
    assert.equal(applied.applied, true);
    assert.ok(applied.after.inventory.some(row => row.type === "trigger" && row.name === "platform_registry_reviews_authority"));
    assert.equal((await runTenantsSchema({ action: "apply", request: f.request, env })).applied, false);
    assert.equal(f.db.prepare("SELECT name FROM tenants WHERE id='keep'").get().name, "Existing tenant");
    assert.equal(f.db.prepare("SELECT access_token FROM connectors WHERE id='connection'").get().access_token, "synthetic-encrypted-placeholder");
    for (const table of ["platform_operators", "platform_api_keys", "platform_registry_reviews", "workspace_configuration_versions", "platform_activation_runs"])
      assert.equal(f.db.prepare(`SELECT COUNT(*) AS n FROM ${table}`).get().n, 0);
  } finally { f.db.close(); }
});
test("existing legacy consent gains only nullable revoked_at; repeated ALTER is never sent", async () => {
  const f = fixture();
  try {
    f.db.exec(migration("0013_membership_audit.sql"));
    f.db.exec("INSERT INTO host_consent_records(id,tenant_id,principal_id,client_id,decision,policy_version,created_at) VALUES('grant','keep','actor','host','granted','v1','before')");
    const result = await runTenantsSchema({ action: "apply", request: f.request, env });
    assert.ok(result.missingColumns.includes("host_consent_records.revoked_at"));
    assert.equal(f.db.prepare("SELECT revoked_at FROM host_consent_records WHERE id='grant'").get().revoked_at, null);
    f.calls.length = 0;
    await runTenantsSchema({ action: "apply", request: f.request, env });
    assert.ok(f.calls.every(sql => /^SELECT/.test(sql)));
  } finally { f.db.close(); }
});
test("missing legacy connector baseline creates only empty reviewed schema and safely recovers a lost acknowledgement", async () => {
  const f = fixture({ withConnectors: false });
  try {
    const plan = await runTenantsSchema({ action: "preflight", request: f.request });
    assert.ok(f.calls.every(sql => /^SELECT/.test(sql)));
    assert.ok(plan.missingObjects.some(row => row.type === "table" && row.name === "connectors"));
    assert.ok(plan.missingObjects.some(row => row.type === "index" && row.name === "idx_connectors_conflict"));
    assert.equal(f.db.prepare("SELECT name FROM sqlite_master WHERE name='connectors'").get(), undefined);
    f.loseResponse();
    await assert.rejects(runTenantsSchema({ action: "apply", request: f.request, env }), /lost response/);
    f.calls.length = 0;
    const recovered = await runTenantsSchema({ action: "apply", request: f.request, env });
    assert.equal(recovered.applied, false);
    assert.ok(f.calls.every(sql => /^SELECT/.test(sql)));
    assert.equal(f.db.prepare("SELECT COUNT(*) AS n FROM connectors").get().n, 0);
    assert.equal(f.db.prepare("SELECT COUNT(*) AS n FROM platform_operators").get().n, 0);
    assert.equal(f.db.prepare("SELECT name FROM tenants WHERE id='keep'").get().name, "Existing tenant");
    assert.ok(recovered.after.inventory.some(row => row.name === "legacy_connection_revoke_authority"));
  } finally { f.db.close(); }
});
test("an extra trigger on an owner table is drift rather than silently accepted behavior", async () => {
  const f = fixture();
  try {
    await runTenantsSchema({ action: "apply", request: f.request, env });
    f.db.exec("CREATE TRIGGER unknown_key_effect AFTER INSERT ON platform_api_keys BEGIN SELECT 1; END");
    f.calls.length = 0;
    await assert.rejects(runTenantsSchema({ action: "apply", request: f.request, env }), /Unexpected Tenants owner schema object/);
    assert.ok(f.calls.every(sql => /^SELECT/.test(sql)));
  } finally { f.db.close(); }
});
test("lost apply acknowledgement is recoverable by fresh inventory without replaying writes", async () => {
  const f = fixture();
  try {
    f.loseResponse();
    await assert.rejects(runTenantsSchema({ action: "apply", request: f.request, env }), /lost response/);
    f.calls.length = 0;
    assert.equal((await runTenantsSchema({ action: "apply", request: f.request, env })).applied, false);
    assert.ok(f.calls.every(sql => /^SELECT/.test(sql)));
  } finally { f.db.close(); }
});
test("constraint, trigger and prerequisite drift reject before any mutation", async () => {
  for (const corrupt of [
    db => db.exec("ALTER TABLE tenant_users DROP COLUMN principal_id"),
    db => db.exec("DROP INDEX idx_connectors_conflict; CREATE UNIQUE INDEX idx_connectors_conflict ON connectors(user_id,provider)"),
    db => db.exec(migration("0022_api_keys.sql").replace("UNIQUE(tenant_id,workspace_id,created_by,request_key)", "UNIQUE(tenant_id,request_key)")),
    db => { db.exec(migration("0013_membership_audit.sql")); db.exec("ALTER TABLE host_consent_records ADD COLUMN revoked_at INTEGER"); },
  ]) {
    const f = fixture();
    try {
      corrupt(f.db);
      await assert.rejects(runTenantsSchema({ action: "apply", request: f.request, env }), /missing columns|differs/);
      assert.ok(f.calls.every(sql => /^SELECT/.test(sql)));
    } finally { f.db.close(); }
  }
  const f = fixture();
  try {
    await runTenantsSchema({ action: "apply", request: f.request, env });
    f.db.exec("DROP TRIGGER platform_registry_reviews_authority; CREATE TRIGGER platform_registry_reviews_authority BEFORE INSERT ON platform_registry_reviews BEGIN SELECT 1; END;");
    f.calls.length = 0;
    await assert.rejects(runTenantsSchema({ action: "apply", request: f.request, env }), /explicit drift repair/);
    assert.ok(f.calls.every(sql => /^SELECT/.test(sql)));
  } finally { f.db.close(); }
});
test("unconfirmed independent schema readback cannot claim success", async () => {
  const f = fixture();
  try {
    f.omitReceipt();
    await assert.rejects(runTenantsSchema({ action: "apply", request: f.request, env }), /readback incomplete/);
  } finally { f.db.close(); }
});
test("all mutation authority failures stop before touching D1", async () => {
  for (const change of [{ CI: "false" }, { CIRCLE_BRANCH: "dev" }, { RELEASE_VALIDATE_ONLY: "true" }, { RELEASE_SCHEMA_PUBLISH: "false" }, { RELEASE_MODE: "rollback" }]) {
    let called = false;
    await assert.rejects(runTenantsSchema({ action: "apply", env: { ...env, ...change }, request: async () => { called = true; } }), /protected production/);
    assert.equal(called, false);
  }
});
test("expected schema is compiled from the exact reviewed owner migrations", () => {
  const schema = tenantsSchema();
  assert.equal(schema.sourceFiles.length, 11);
  assert.match(schema.sha256, /^[a-f0-9]{64}$/);
  assert.ok(schema.definitions.some(row => row.name === "workspace_configuration_apply" && row.type === "trigger"));
  assert.ok(!schema.definitions.some(row => ["tenants", "tenant_users", "workspaces"].includes(row.name)));
  assert.ok(schema.definitions.some(row => row.type === "table" && row.name === "connectors"));
});
test("protected executor preflights before validation exit and applies only before Tenants publication", () => {
  const source = readFileSync(new URL("./circleci-production.sh", import.meta.url), "utf8");
  const preflight = source.indexOf("production-tenants-schema.mjs preflight");
  const validationExit = source.indexOf('if [[ "${RELEASE_VALIDATE_ONLY:-false}" == true ]]');
  const apply = source.indexOf("production-tenants-schema.mjs apply");
  const deploy = source.indexOf('wrangler deploy -c services/tenants/wrangler.toml --env production --keep-vars --tag');
  assert.ok(preflight > 0 && preflight < validationExit && apply > validationExit && apply < deploy);
  assert.match(source, /tenants-version\.mjs "\$\(active_version tenants\)" "\$REPORT_DIR\/tenants-version\.json" "\$SHA"/);
  assert.match(source, /mcp-gateway \|\| "\$1" == tenants/);
});
