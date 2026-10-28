import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { test } from "node:test";
import assert from "node:assert/strict";
import { compileTestOnboardingSchema } from "./test-onboarding-schema.mjs";
import { compileTestDataSchema } from "./test-data-schema.mjs";

const baseline = readFileSync(new URL("../../sql-migrations/d1/0001_unified_schema.sql", import.meta.url), "utf8");
const migration = readFileSync(new URL("../../sql-migrations/d1/027_workbench_action_ledger.sql", import.meta.url), "utf8");
function verifyRuntimeWrites(db) {
  db.prepare("INSERT INTO action_proposals(id,tenant_id,action_type,autonomy_level,confidence_score,parameters,priority,status,created_at) VALUES('current-plan','tenant-a','workbench.capability.test',0,1,'{}','medium','pending','now')").run();
  db.prepare("INSERT INTO action_runs(id,tenant_id,plan_id,status,actor_id,created_at,updated_at) VALUES('current-run','tenant-a','current-plan','running','user-a','now','now')").run();
  db.prepare("INSERT INTO action_audit(id,tenant_id,action,entity_id,capability_id,provider,context_id,actor_id,created_at) VALUES('current-audit','tenant-a','prepared','current-plan','test','test','context-a','user-a','now')").run();
  assert.equal(db.prepare("SELECT plan_id FROM action_runs WHERE tenant_id='tenant-a'").get().plan_id, "current-plan");
  assert.equal(db.prepare("SELECT id FROM action_runs WHERE tenant_id='tenant-b'").get(), undefined);
  assert.deepEqual(db.prepare("PRAGMA foreign_key_check").all(), []);
}
test("unified D1 baseline plus additive ledger preserves existing rows without inventing outcomes", () => {
  const db = new DatabaseSync(":memory:");
  try {
    db.exec(baseline);
    db.exec("INSERT INTO action_proposals(id,tenant_id,action_type,status) VALUES('legacy-plan','tenant-legacy','existing','pending'); INSERT INTO action_runs(id,tenant_id,action_proposal_id,status) VALUES('legacy-run','tenant-legacy','legacy-plan','running');");
    const proposal = db.prepare("SELECT * FROM action_proposals WHERE id='legacy-plan'").get();
    const run = db.prepare("SELECT * FROM action_runs WHERE id='legacy-run'").get();
    db.exec(migration);
    assert.deepEqual(db.prepare("SELECT * FROM action_proposals WHERE id='legacy-plan'").get(), proposal);
    assert.deepEqual({ ...db.prepare("SELECT * FROM action_runs WHERE id='legacy-run'").get() }, { ...run, plan_id: null, actor_id: null, updated_at: null });
    assert.equal(db.prepare("SELECT count(*) AS n FROM action_audit").get().n, 0);
    verifyRuntimeWrites(db);
  } finally { db.close(); }
});
test("fresh checked-in onboarding and operational compilers contain the working action ledger", () => {
  const db = new DatabaseSync(":memory:");
  try {
    db.exec(compileTestOnboardingSchema().sql);
    db.exec(compileTestDataSchema("operational").sql);
    verifyRuntimeWrites(db);
  } finally { db.close(); }
});
test("the incompatible oldest proposal shape fails visibly instead of being silently certified", () => {
  const db = new DatabaseSync(":memory:");
  try {
    db.exec(readFileSync(new URL("../../sql-migrations/d1/001_initial_spine.sql", import.meta.url), "utf8"));
    assert.throws(() => db.exec(migration), /no such column: (?:status|priority)/);
  } finally { db.close(); }
});
