import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import test from "node:test";
import {
  DATABASE_ID,
  managedConnectionsSchema,
  runManagedConnectionsSchema,
} from "./production-managed-connections-schema.mjs";
import { selectTargets } from "./circleci-release-plan.mjs";

const env = {
  CI: "true",
  CIRCLE_BRANCH: "main",
  CIRCLE_WORKFLOW_ID: "fixture-workflow",
  RELEASE_MODE: "release",
  RELEASE_SCHEMA_PUBLISH: "true",
};

for (const migration of [
  "031_managed_connection_intents.sql",
  "033_personal_hubspot_company_grants.sql",
  "036_connection_authorization_fail_closed.sql",
]) {
  test(`a standalone ${migration} migration selects its Gateway publication`, () => {
    assert.deepEqual(selectTargets([`sql-migrations/d1/${migration}`]), ["gateway"]);
  });
}

test("the managed connection revocation migration selects only its Gateway publication", () => {
  assert.deepEqual(selectTargets(["sql-migrations/d1/044_managed_connection_revocations.sql"]), ["gateway"]);
});

for (const migration of [
  "042_mcp_server_instances.sql",
  "043_mcp_resource_prompt_discovery.sql",
]) {
  test(`the MCP ${migration} migration selects only its Gateway publication`, () => {
    assert.deepEqual(selectTargets([`sql-migrations/d1/${migration}`]), ["gateway"]);
  });
}

for (const migration of ["0012_workspace_activations.sql", "0013_activation_runs.sql"]) {
  test(`the operational ${migration} migration selects its Tenants owner publication`, () => {
    assert.deepEqual(selectTargets([`services/tenants/migrations/${migration}`]), ["tenants"]);
  });
}

function fixture() {
  const db = new DatabaseSync(":memory:"),
    calls = [];
  for (const file of [
    "013_capability_fabric_authority.sql",
    "014_connection_binding_authorization_status.sql",
  ]) {
    db.exec(readFileSync(new URL(`../../sql-migrations/d1/${file}`, import.meta.url), "utf8"));
  }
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
    f.db.exec(`INSERT INTO tenant_connections
      (id, tenant_id, workspace_id, connector_id, connection_type, provider, created_at, updated_at)
      VALUES ('existing', 'tenant', 'workspace', 'legacy', 'oauth2', 'legacy', 'now', 'now')`);
    const plan = await runManagedConnectionsSchema({ action: "preflight", request: f.request });
    assert.deepEqual(plan.missingTables, [
      "managed_connection_flows",
      "managed_connection_intents",
      "personal_hubspot_company_grants",
      "platform_activation_evidence",
      "platform_activation_runs",
      "platform_activation_steps",
      "platform_hydration_plans",
      "workspace_activations",
    ]);
    assert.equal(plan.applied, false);
    assert.ok(f.calls.every((sql) => /^SELECT/.test(sql)));
    assert.equal(
      (await runManagedConnectionsSchema({ action: "apply", request: f.request, env })).applied,
      true
    );
    f.db.exec(
      "INSERT INTO managed_connection_intents(id,tenant_id,workspace_id,owner_actor_id,provider_key,configuration_version,environment,created_at,updated_at) VALUES('keep','tenant','workspace','owner','notion','notion-mcp-v1','production','now','now')"
    );
    assert.equal(
      (await runManagedConnectionsSchema({ action: "apply", request: f.request, env })).applied,
      false
    );
    assert.equal(f.db.prepare("SELECT COUNT(*) AS n FROM managed_connection_intents").get().n, 1);
    assert.equal(
      f.db.prepare("SELECT provider FROM tenant_connections WHERE id='existing'").get().provider,
      "legacy"
    );
    assert.equal(
      f.db.prepare("SELECT COUNT(*) AS n FROM personal_hubspot_company_grants").get().n,
      0
    );
    assert.equal(f.db.prepare("SELECT COUNT(*) AS n FROM platform_activation_runs").get().n, 0);
    assert.equal(f.db.prepare("SELECT COUNT(*) AS n FROM workspace_activations").get().n, 0);
  } finally {
    f.db.close();
  }
});

test("missing authorization column is repaired pending without granting existing records", async () => {
  const f = fixture();
  try {
    f.db.exec("ALTER TABLE tenant_connections DROP COLUMN authorization_status");
    f.db.exec(`INSERT INTO tenant_connections
      (id, tenant_id, workspace_id, connector_id, connection_type, provider, created_at, updated_at)
      VALUES ('legacy', 'tenant', 'workspace', 'hubspot', 'oauth2', 'hubspot', 'before', 'before')`);
    const preflight = await runManagedConnectionsSchema({
      action: "preflight",
      request: f.request,
    });
    assert.equal(preflight.authorizationRepairRequired, true);
    assert.ok(f.calls.every((sql) => /^SELECT/.test(sql)));
    const applied = await runManagedConnectionsSchema({ action: "apply", request: f.request, env });
    assert.equal(applied.applied, true);
    const row = f.db
      .prepare("SELECT authorization_status, updated_at FROM tenant_connections WHERE id='legacy'")
      .get();
    assert.equal(row.authorization_status, "pending");
    assert.equal(row.updated_at, "before");
    assert.equal(
      (await runManagedConnectionsSchema({ action: "apply", request: f.request, env })).applied,
      false
    );
  } finally {
    f.db.close();
  }
});

test("unrelated connection schema drift still fails before mutations", async () => {
  const f = fixture();
  try {
    f.db.exec("ALTER TABLE tenant_connections DROP COLUMN owner_actor_id");
    await assert.rejects(
      runManagedConnectionsSchema({ action: "apply", request: f.request, env }),
      /owner_actor_id/
    );
    assert.ok(f.calls.every((sql) => /^SELECT/.test(sql)));
  } finally {
    f.db.close();
  }
});

test("activation schema drift fails before any production mutation", async () => {
  const f = fixture();
  try {
    f.db.exec(
      managedConnectionsSchema().sql.replace(
        "PRIMARY KEY (run_id, step_id)",
        "PRIMARY KEY (step_id)"
      )
    );
    await assert.rejects(
      runManagedConnectionsSchema({ action: "apply", request: f.request, env }),
      /platform_activation_steps.*explicit drift repair/
    );
    assert.ok(f.calls.every((sql) => /^SELECT/.test(sql)));
  } finally {
    f.db.close();
  }
});

test("repeat schema application preserves existing activation configuration and run evidence", async () => {
  const f = fixture();
  try {
    await runManagedConnectionsSchema({ action: "apply", request: f.request, env });
    f.db.exec(`
      INSERT INTO workspace_activations VALUES ('workspace', 1, 'tenant', 'actor', '{}', 'digest', 'before');
      INSERT INTO platform_activation_runs
        (run_id, tenant_id, workspace_id, actor_id, source_kind, source_ref, status, current_step, created_at, updated_at)
        VALUES ('run', 'tenant', 'workspace', 'actor', 'host', 'host-ref', 'awaiting_input', 'consent', 'before', 'before');
      INSERT INTO platform_activation_steps (run_id, tenant_id, step_id, ordinal, status)
        VALUES ('run', 'tenant', 'consent', 1, 'awaiting_input');
      INSERT INTO platform_activation_evidence
        (evidence_id, run_id, tenant_id, step_id, kind, source, payload_json, recorded_at)
        VALUES ('evidence', 'run', 'tenant', 'discovery', 'source', 'host-estate', '{}', 'before');
    `);
    const tables = [
      "workspace_activations",
      "platform_activation_runs",
      "platform_activation_steps",
      "platform_activation_evidence",
    ];
    const before = tables.map((table) => f.db.prepare(`SELECT * FROM ${table}`).all());
    assert.equal(
      (await runManagedConnectionsSchema({ action: "apply", request: f.request, env })).applied,
      false
    );
    assert.deepEqual(
      tables.map((table) => f.db.prepare(`SELECT * FROM ${table}`).all()),
      before
    );
  } finally {
    f.db.close();
  }
});

test("preflight rejects a grant index that no longer permits a new grant after revocation", async () => {
  const f = fixture();
  try {
    f.db.exec(
      managedConnectionsSchema().sql.replace(
        "WHERE revoked_at IS NULL",
        "WHERE revoked_at IS NOT NULL"
      )
    );
    await assert.rejects(
      runManagedConnectionsSchema({ action: "preflight", request: f.request }),
      /personal_hubspot_company_active.*explicit drift repair/
    );
    assert.ok(f.calls.every((sql) => /^SELECT/.test(sql)));
  } finally {
    f.db.close();
  }
});

test("preflight rejects changed ownership constraints instead of trusting column names", async () => {
  const f = fixture();
  try {
    f.db.exec(
      managedConnectionsSchema().sql.replace(
        "UNIQUE (tenant_id, workspace_id, owner_actor_id, provider_key, environment),",
        ""
      )
    );
    await assert.rejects(
      runManagedConnectionsSchema({ action: "apply", request: f.request, env }),
      /explicit drift repair/
    );
    assert.ok(f.calls.every((sql) => /^SELECT/.test(sql)));
  } finally {
    f.db.close();
  }
});

test("preflight preserves literal case when checking environment constraints", async () => {
  const f = fixture();
  try {
    f.db.exec(managedConnectionsSchema().sql.replace("'production'", "'PRODUCTION'"));
    await assert.rejects(
      runManagedConnectionsSchema({ action: "preflight", request: f.request }),
      /explicit drift repair/
    );
    assert.ok(f.calls.every((sql) => /^SELECT/.test(sql)));
  } finally {
    f.db.close();
  }
});

test("missing indexes are added without changing tables or records", async () => {
  const f = fixture();
  try {
    f.db.exec(managedConnectionsSchema().sql);
    f.db.exec("DROP INDEX idx_managed_connection_flows_expiry");
    const plan = await runManagedConnectionsSchema({ action: "preflight", request: f.request });
    assert.deepEqual(plan.missingTables, []);
    assert.deepEqual(plan.missingIndices, ["idx_managed_connection_flows_expiry"]);
    assert.equal(
      (await runManagedConnectionsSchema({ action: "apply", request: f.request, env })).applied,
      true
    );
  } finally {
    f.db.close();
  }
});

for (const extra of [
  { CI: "false" },
  { CIRCLE_BRANCH: "dev" },
  { RELEASE_VALIDATE_ONLY: "true" },
  { RELEASE_SCHEMA_PUBLISH: "false" },
  { RELEASE_MODE: "ci" },
  { CIRCLE_WORKFLOW_ID: "" },
]) {
  test(`apply rejects unprotected context before network access: ${JSON.stringify(extra)}`, async () => {
    await assert.rejects(
      runManagedConnectionsSchema({
        action: "apply",
        request: () => {
          throw new Error("network reached");
        },
        env: { ...env, ...extra },
      }),
      /protected production publication/
    );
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
