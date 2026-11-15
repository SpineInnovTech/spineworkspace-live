#!/usr/bin/env node
// Validate the effective first-data route, without contacting live resources.
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { experimental_readRawConfig } from "wrangler";

export function readInitialDataConfigs(root = process.cwd()) {
  return Object.fromEntries(["loader", "connector-sync", "connector", "pipeline", "gateway", "mcp-connector"].map(service => [
    service, experimental_readRawConfig({ config: resolve(root, `services/${service}/wrangler.toml`) }).rawConfig,
  ]));
}

export function validateInitialDataBindings(configs, environment) {
  if (!["test", "prod"].includes(environment)) return ["Expected test or prod environment"];
  const errors = [];
  const check = (ok, message) => { if (!ok) errors.push(message); };
  const env = service => configs[service]?.env?.[environment] ?? {};
  const binding = (items, name) => items?.find(item => item.binding === name);
  const loader = env("loader"), sync = env("connector-sync"), connector = env("connector");
  const gateway = env("gateway"), pipeline = env("pipeline");
  const matches = (actual, expected, message) => check(Boolean(actual && expected && actual === expected), message);

  for (const [name, config] of [["loader", loader], ["connector-sync", sync]]) {
    check(Boolean(config.name), `${name}: named Worker missing`);
    check(config.workers_dev === false && config.preview_urls === false && !config.routes?.length && !config.route,
      `${name}: internal Worker must disable public routes and preview URLs`);
    matches(binding(config.services, "CONNECTOR")?.service, connector.name, `${name}: CONNECTOR must target this environment's Connector`);
    matches(binding(config.kv_namespaces, "CONNECTOR_STATUS")?.id, binding(gateway.kv_namespaces, "CONNECTOR_STATUS")?.id,
      `${name}: CONNECTOR_STATUS must match Gateway`);
    matches(binding(config.d1_databases, name === "loader" ? "EDGE_DB" : "DB")?.database_id, binding(gateway.d1_databases, "DB")?.database_id,
      `${name}: D1 must match Gateway`);
  }
  matches(binding(connector.services, "LOADER")?.service, loader.name, "connector: LOADER target mismatch");
  matches(binding(loader.services, "MCP")?.service, env("mcp-connector").name, "loader: MCP target mismatch");
  matches(binding(loader.kv_namespaces, "MCP_IDEMPOTENCY")?.id, binding(connector.kv_namespaces, "MCP_IDEMPOTENCY")?.id,
    "loader: MCP_IDEMPOTENCY must match Connector");
  const pipelineQueue = binding(loader.queues?.producers, "PIPELINE_QUEUE")?.queue;
  check(Boolean(pipelineQueue && pipeline.queues?.consumers?.some(q => q.queue === pipelineQueue)), "loader: PIPELINE_QUEUE needs a matching Pipeline consumer");
  const syncQueue = binding(sync.queues?.producers, "SYNC_QUEUE")?.queue;
  check(Boolean(syncQueue && sync.queues?.consumers?.some(q => q.queue === syncQueue)), "connector-sync: SYNC_QUEUE needs a matching consumer");
  const scheduler = sync.durable_objects?.bindings?.find(b => b.name === "SYNC_SCHEDULER");
  check(scheduler?.class_name === "SyncSchedulerDO" && !scheduler.script_name && !scheduler.environment,
    "connector-sync: scheduler must use this Worker's local SyncSchedulerDO");
  const migrations = sync.migrations ?? configs["connector-sync"]?.migrations;
  check(migrations?.some(m => m.new_sqlite_classes?.includes("SyncSchedulerDO")), "connector-sync: scheduler SQLite migration missing");
  return errors;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const errors = validateInitialDataBindings(readInitialDataConfigs(), process.argv[2]);
  if (errors.length) {
    errors.forEach(error => console.error(`FAIL initial-data bindings: ${error}`));
    process.exitCode = 1;
  } else {
    console.log(`OK initial-data bindings (${process.argv[2]}); live resource existence is separate`);
  }
}
