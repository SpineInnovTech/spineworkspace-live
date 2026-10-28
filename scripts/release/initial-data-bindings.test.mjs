import assert from "node:assert/strict";
import { test } from "node:test";
import { readInitialDataConfigs, validateInitialDataBindings } from "./initial-data-bindings.mjs";

const configs = readInitialDataConfigs();
for (const environment of ["test", "prod"]) {
  test(`${environment} declares the complete first-data and sync route`, () => {
    assert.deepEqual(validateInitialDataBindings(configs, environment), []);
  });
}

test("missing non-inherited queues and scheduler fail release validation", () => {
  const broken = structuredClone(configs);
  delete broken.loader.env.test.queues;
  delete broken["connector-sync"].env.test.queues;
  delete broken["connector-sync"].env.test.durable_objects;
  const errors = validateInitialDataBindings(broken, "test").join("\n");
  assert.match(errors, /PIPELINE_QUEUE/);
  assert.match(errors, /SYNC_QUEUE/);
  assert.match(errors, /scheduler/);
});

test("wrong service/database/status targets fail rather than accepting names alone", () => {
  const broken = structuredClone(configs);
  broken.connector.env.test.services.find(b => b.binding === "LOADER").service = "integratewise-loader-staging";
  broken.loader.env.test.d1_databases[0].database_id = "wrong-db";
  broken.loader.env.test.kv_namespaces.find(b => b.binding === "CONNECTOR_STATUS").id = "wrong-kv";
  const errors = validateInitialDataBindings(broken, "test").join("\n");
  assert.match(errors, /LOADER target mismatch/);
  assert.match(errors, /D1 must match/);
  assert.match(errors, /CONNECTOR_STATUS must match/);
});

test("public URLs and cross-Worker schedulers fail validation", () => {
  const broken = structuredClone(configs);
  broken.loader.env.test.workers_dev = true;
  broken["connector-sync"].env.test.durable_objects.bindings[0].script_name = "spineworkspace-connector-sync";
  const errors = validateInitialDataBindings(broken, "test").join("\n");
  assert.match(errors, /disable public routes/);
  assert.match(errors, /local SyncSchedulerDO/);
});

test("legacy Loader environment aliases retain the same binding contract", () => {
  for (const [alias, canonical] of [["staging", "test"], ["production", "prod"]]) {
    const expected = structuredClone(configs.loader.env[canonical]);
    expected.name = configs.loader.env[alias].name;
    assert.deepEqual(configs.loader.env[alias], expected);
  }
});
