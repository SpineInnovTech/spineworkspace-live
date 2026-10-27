import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { test } from "node:test";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { compileTestOnboardingSchema } from "./test-onboarding-schema.mjs";

test("schema compilation works from a service test runner's working directory", () => {
  const result = execFileSync(process.execPath, ["--input-type=module", "-e",
    `import { compileTestOnboardingSchema } from ${JSON.stringify(new URL("./test-onboarding-schema.mjs", import.meta.url).href)}; console.log(compileTestOnboardingSchema().sha256);`],
    { cwd: fileURLToPath(new URL("../../services/mcp-connector/", import.meta.url)), encoding: "utf8" });
  assert.equal(result.trim(), compileTestOnboardingSchema().sha256);
});

test("fresh operational schema supports signup, host receipts and sync readback without seed data", () => {
  const db = new DatabaseSync(":memory:");
  try {
    db.exec("PRAGMA foreign_keys=ON");
    db.exec(compileTestOnboardingSchema().sql);
    assert.equal(db.prepare("SELECT count(*) AS n FROM tenants").get().n, 0);
    db.exec(`
      INSERT INTO tenants (id, name, slug) VALUES ('test-org', 'Synthetic org', 'synthetic');
      INSERT INTO tenant_users (id, tenant_id, principal_id, email, name, role) VALUES ('membership-1', 'test-org', 'principal-1', 'synthetic@example.test', 'Synthetic', 'owner');
      INSERT INTO workspaces (id, tenant_id, name) VALUES ('test-workspace', 'test-org', 'My work');
      INSERT INTO tenant_spine_config (tenant_id, domains, allowed_entity_types) VALUES ('test-org', '["ACCOUNT_SUCCESS"]', '["account"]');
      UPDATE tenant_users SET metadata = '{"work_profile":{"domain":"account-success"}}' WHERE tenant_id = 'test-org' AND principal_id = 'principal-1';
      INSERT INTO host_estate_reports (id, tenant_id, host, report_id, schema_version, reported_at, received_at, attestation, reported_by, summary_json) VALUES ('receipt-1', 'test-org', 'openai-chatgpt', 'report-1', '1', '2026-10-27', '2026-10-27', 'oauth_exchange', 'principal-1', '{"mcp_servers":1}');
      INSERT INTO sync_checkpoints (id, tenant_id, provider, entity_type, phase) VALUES ('checkpoint-1', 'test-org', 'host_adapter', 'account', 'creamy');
      UPDATE sync_checkpoints SET records_processed = 1, records_written = 0, status = 'completed' WHERE id = 'checkpoint-1' AND tenant_id = 'test-org';
    `);
    assert.equal(db.prepare("SELECT json_extract(metadata, '$.work_profile.domain') AS domain FROM tenant_users WHERE tenant_id=? AND principal_id=?").get('test-org', 'principal-1').domain, 'account-success');
    assert.equal(db.prepare("SELECT allowed_entity_types FROM tenant_spine_config WHERE tenant_id=?").get('test-org').allowed_entity_types, '["account"]');
    assert.equal(db.prepare("SELECT count(*) AS n FROM host_estate_reports WHERE tenant_id=?").get('another-org').n, 0);
    assert.deepEqual({ ...db.prepare("SELECT records_processed, records_written, status FROM sync_checkpoints WHERE tenant_id=?").get('test-org') }, { records_processed: 1, records_written: 0, status: 'completed' });
    assert.deepEqual(db.prepare("PRAGMA foreign_key_check").all(), []);
  } finally { db.close(); }
});

test("Base Workbench views reference the actual Gateway tenant key and reject unknown tenants", () => {
  const db = new DatabaseSync(":memory:");
  try {
    db.exec("PRAGMA foreign_keys=ON");
    db.exec(compileTestOnboardingSchema().sql);
    const insert = db.prepare(`INSERT INTO tenant_view_registry
      (tenant_id, view_id, package_id, department_key, view_name, ui_pattern, route_template,
       data_contract_json, projection_query_json, fetch_plan_json, created_at, updated_at)
      VALUES (?, 'my-work', 'base', 'ACCOUNT_SUCCESS', 'My work', 'list', '/dashboard', '{}', '{}', '{}', '2026-10-27', '2026-10-27')`);
    assert.throws(() => insert.run('missing-org'), /FOREIGN KEY/);
    db.exec("INSERT INTO tenants (id, name, slug) VALUES ('test-org', 'Synthetic', 'synthetic')");
    insert.run('test-org');
    assert.equal(db.prepare("SELECT count(*) AS n FROM tenant_view_registry WHERE tenant_id=?").get('test-org').n, 1);
    assert.deepEqual(db.prepare("PRAGMA foreign_key_check").all(), []);
  } finally { db.close(); }
});
