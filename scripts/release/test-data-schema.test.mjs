import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { test } from "node:test";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { compileTestOnboardingSchema } from "./test-onboarding-schema.mjs";
import { compileTestDataSchema } from "./test-data-schema.mjs";

test("data schema compilation works from the Pipeline test runner directory", () => {
  const result = execFileSync(
    process.execPath,
    [
      "--input-type=module",
      "-e",
      `import { compileTestDataSchema } from ${JSON.stringify(new URL("./test-data-schema.mjs", import.meta.url).href)}; console.log(compileTestDataSchema('canonical').sha256);`,
    ],
    { cwd: fileURLToPath(new URL("../../services/pipeline/", import.meta.url)), encoding: "utf8" }
  );
  assert.equal(result.trim(), compileTestDataSchema("canonical").sha256);
});

test("operational additions replay without losing identity or OAuth records", () => {
  const db = new DatabaseSync(":memory:");
  try {
    db.exec("PRAGMA foreign_keys=ON");
    db.exec(compileTestOnboardingSchema().sql);
    db.exec(`
      INSERT INTO tenants(id,name,slug) VALUES('tenant-a','Synthetic','synthetic');
      INSERT INTO tenant_users(id,tenant_id,principal_id,email,name,role) VALUES('member-a','tenant-a','actor-a','a@example.test','A','owner');
      INSERT INTO workspaces(id,tenant_id,name) VALUES('workspace-a','tenant-a','Work');
      INSERT INTO oauth_clients(client_id,client_secret_hash,client_name,tenant_id) VALUES('public-client','','Public','');
      INSERT INTO oauth_refresh_tokens(token_hash,client_id,tenant_id,user_id,scopes,expires_at,created_at) VALUES('hash','public-client','tenant-a','actor-a','continuity:read',9999999999,1);
    `);
    const before = db.prepare("SELECT * FROM oauth_refresh_tokens").all();
    const addition = compileTestDataSchema("operational").sql;
    assert.doesNotMatch(addition, /\b(?:DROP|ALTER|DELETE)\s+(?:TABLE|FROM)/i);
    db.exec(addition);
    db.exec(addition);
    assert.deepEqual(db.prepare("SELECT * FROM oauth_refresh_tokens").all(), before);
    assert.equal(db.prepare("SELECT principal_id FROM tenant_users").get().principal_id, "actor-a");
    assert.equal(db.prepare("SELECT count(*) n FROM org_memory").get().n, 0);
    assert.throws(
      () =>
        db.exec(
          "INSERT INTO grow_data(id,type,name,created_at,updated_at) VALUES('a','account','A','now','now')"
        ),
      /NOT NULL/
    );
    db.exec(
      "INSERT INTO org_memory(id,tenant_id,title,content,created_at,updated_at) VALUES('m','tenant-a','Title writer','Content','now','now')"
    );
    assert.equal(
      db.prepare("SELECT governance_state FROM org_memory").get().governance_state,
      "staging"
    );
    assert.deepEqual(db.prepare("PRAGMA foreign_key_check").all(), []);
  } finally {
    db.close();
  }
});

test("canonical bootstrap creates resolution, history, graph and outbox without business seed rows", () => {
  const db = new DatabaseSync(":memory:");
  try {
    db.exec("PRAGMA foreign_keys=ON");
    const schema = compileTestDataSchema("canonical").sql;
    db.exec(schema);
    db.exec(schema);
    for (const name of [
      "spine_entities",
      "spine_relationships",
      "spine_timeline",
      "spine_entity_resolution",
      "pipeline_outbox_events",
    ]) {
      assert.equal(db.prepare(`SELECT count(*) n FROM ${name}`).get().n, 0);
    }
    db.exec(
      "INSERT INTO spine_entity_resolution(id,tenant_id,canonical_id,entity_type,provider,external_id,created_at,updated_at) VALUES('r','tenant-a','a','Organization','host','source-a',1,1)"
    );
    assert.equal(
      db
        .prepare(
          "SELECT canonical_id FROM spine_entity_resolution WHERE tenant_id=? AND provider=? AND external_id=?"
        )
        .get("tenant-a", "host", "source-a").canonical_id,
      "a"
    );
    assert.deepEqual(db.prepare("PRAGMA foreign_key_check").all(), []);
  } finally {
    db.close();
  }
});

test("fresh operational Work schema matches additive migrations and preserves monotonic intent identity", () => {
  const fresh = new DatabaseSync(":memory:");
  const upgraded = new DatabaseSync(":memory:");
  try {
    fresh.exec(compileTestDataSchema("operational").sql);
    upgraded.exec(
      readFileSync(
        new URL("../../sql-migrations/103_work_canonical_retry_outbox.sql", import.meta.url),
        "utf8"
      )
    );
    upgraded.exec(
      readFileSync(
        new URL("../../sql-migrations/109_work_retry_revisions.sql", import.meta.url),
        "utf8"
      )
    );
    const columns = (database, table) =>
      database
        .prepare(`PRAGMA table_info(${table})`)
        .all()
        .map(({ name, type, notnull, dflt_value, pk }) => ({ name, type, notnull, dflt_value, pk }))
        .sort((a, b) => a.name.localeCompare(b.name));
    for (const table of ["pipeline_work_write_revisions", "pipeline_work_retry_events"]) {
      assert.deepEqual(columns(fresh, table), columns(upgraded, table));
    }
    fresh.exec("INSERT INTO pipeline_work_write_revisions(intent_id) VALUES('first'),('second')");
    assert.deepEqual(
      fresh
        .prepare("SELECT revision FROM pipeline_work_write_revisions ORDER BY revision")
        .all()
        .map((row) => row.revision),
      [1, 2]
    );
    fresh.exec(`INSERT INTO pipeline_work_retry_events(id,tenant_id,record_type,record_id,payload,created_at,revision)
      VALUES('first','tenant-a','work','work-a','{}','now',1)`);
    assert.throws(
      () =>
        fresh.exec(`INSERT INTO pipeline_work_retry_events(id,tenant_id,record_type,record_id,payload,created_at,revision)
      VALUES('other','tenant-a','work','work-a','{}','now',1)`),
      /UNIQUE/
    );
  } finally {
    fresh.close();
    upgraded.close();
  }
});


test("fresh private Knowledge source schema matches migration028 without inferred ownership",()=>{
  const fresh=new DatabaseSync(":memory:"); const upgraded=new DatabaseSync(":memory:");
  try {
    fresh.exec(compileTestDataSchema("operational").sql);
    upgraded.exec(readFileSync(new URL("../../sql-migrations/d1/0001_unified_schema.sql",import.meta.url),"utf8"));
    upgraded.exec("INSERT INTO ai_conversations(id,tenant_id,user_id,title) VALUES('legacy','tenant-a','actor-a','Legacy')");
    upgraded.exec(readFileSync(new URL("../../sql-migrations/d1/028_knowledge_private_scopes.sql",import.meta.url),"utf8"));
    const columns=(db,table)=>db.prepare(`PRAGMA table_info(${table})`).all().map(({name,type,notnull,dflt_value,pk})=>({name,type,notnull,dflt_value,pk})).sort((a,b)=>a.name.localeCompare(b.name));
    for(const table of ["ai_conversations","ai_messages","ai_memories","triage_results","files","file_versions","file_embeddings","document_chunks","extraction_feedback"]){assert.deepEqual(columns(fresh,table),columns(upgraded,table));}
    assert.equal(upgraded.prepare("SELECT workspace_id FROM ai_conversations WHERE id='legacy'").get().workspace_id,null);
    assert.equal(fresh.prepare("SELECT count(*) n FROM ai_conversations").get().n,0);
  } finally {fresh.close();upgraded.close();}
});
