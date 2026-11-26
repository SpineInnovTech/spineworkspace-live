#!/usr/bin/env -S npx tsx

/**
 * Resource Provisioning Generator
 *
 * Generates Cloudflare Wrangler commands to create all missing resources
 * needed to fix resource isolation violations.
 */

import { readFileSync, readdirSync } from "fs";
import { join } from "path";

interface ResourceCommand {
  type: "d1" | "kv" | "vectorize" | "r2" | "queue";
  command: string;
  environment: string;
  service: string;
  resourceName: string;
}

function generateD1Command(
  databaseName: string,
  environment: string,
  service: string
): ResourceCommand {
  const envSuffix = environment === "dev" ? "dev" : environment === "test" ? "test" : "prod";
  const uniqueName = `${databaseName}-${envSuffix}`;
  return {
    type: "d1",
    command: `wrangler d1 create ${uniqueName}`,
    environment,
    service,
    resourceName: uniqueName,
  };
}

function generateKVCommand(
  namespaceName: string,
  environment: string,
  service: string
): ResourceCommand {
  const envSuffix = environment === "dev" ? "dev" : environment === "test" ? "test" : "prod";
  const uniqueName = `${namespaceName}-${envSuffix}`;
  return {
    type: "kv",
    command: `wrangler kv namespace create ${uniqueName}`,
    environment,
    service,
    resourceName: uniqueName,
  };
}

function generateVectorizeCommand(
  indexName: string,
  environment: string,
  service: string
): ResourceCommand {
  const envSuffix = environment === "dev" ? "dev" : environment === "test" ? "test" : "prod";
  const uniqueName = `${indexName}-${envSuffix}`;
  return {
    type: "vectorize",
    command: `wrangler vectorize create ${uniqueName}`,
    environment,
    service,
    resourceName: uniqueName,
  };
}

function main() {
  const commands: ResourceCommand[] = [];

  // Critical shared D1 databases that need to be split
  const sharedD1Databases = [
    "ed1f534a-df1e-4783-8a74-8d6d70d067ff", // spine-cache - shared by 17 services
    "6a8b5b3c-18c7-4d0e-aa10-20d0b71a1abc", // spine-staging - shared by spine
    "b829f7b0-7889-43d5-ba65-5ff31a2be8d6", // workflow db - shared by workflow
  ];

  // Services that share the main spine-cache database
  const spineCacheServices = [
    "agent-registry",
    "connector",
    "connector-sync",
    "continuity",
    "folder-watcher",
    "gateway",
    "intelligence",
    "iw-agent-runtime",
    "knowledge",
    "loader",
    "mcp-connector",
    "pipeline",
    "spine",
    "telemetry",
    "tenants",
    "twin-orchestrator",
    "workflow",
  ];

  // Generate D1 commands for shared databases
  for (const service of spineCacheServices) {
    for (const env of ["test", "prod"]) {
      commands.push(generateD1Command("spineworkspace-spine-cache", env, service));
    }
  }

  // Spine database needs isolation
  for (const env of ["test", "prod"]) {
    commands.push(generateD1Command("spineworkspace-spine-staging", env, "spine"));
  }

  // Workflow database needs isolation
  for (const env of ["test", "prod"]) {
    commands.push(generateD1Command("spineworkspace-workflow", env, "workflow"));
  }

  // Missing D1 databases identified in audit
  const missingD1Databases = [
    {
      service: "gateway",
      databases: [
        "RATE_LIMITS",
        "SESSIONS",
        "CONNECTOR_STATUS",
        "SIGNAL_CACHE",
        "METRICS",
        "OAUTH_STATE_KV",
        "FILES",
      ],
    },
    {
      service: "pipeline",
      databases: [
        "CANONICAL_SPINE_DB",
        "CACHE",
        "KV_CACHE",
        "SIGNAL_CACHE",
        "METRICS",
        "SCHEMA_CACHE",
      ],
    },
    { service: "knowledge", databases: ["STATE", "VECTORIZE_INDEX", "AI_SEARCH", "FILES"] },
    { service: "intelligence", databases: ["FILES"] },
    { service: "iw-agent-runtime", databases: ["CACHE", "FILES"] },
    { service: "twin-orchestrator", databases: ["CACHE", "VECTORIZE_INDEX", "AI_SEARCH"] },
    { service: "schema-ai", databases: ["SCHEMA_DB", "SCHEMA_CACHE"] },
    { service: "signals", databases: ["SIGNALS_DB"] },
    { service: "store", databases: ["FILES"] },
    { service: "task-management", databases: ["TASK_DB"] },
    { service: "tenants", databases: ["OAUTH_STATE_KV", "CONNECTOR_STATUS"] },
    { service: "webhook-ingress", databases: ["CONNECTOR_STATUS"] },
    { service: "workflow", databases: ["CONNECTION_META", "RATE_LIMIT"] },
    { service: "billing", databases: ["WEBHOOK_REPLAY"] },
    {
      service: "connector",
      databases: ["MCP_IDEMPOTENCY", "CONNECTOR_STATUS", "FILES", "EDGE_DB"],
    },
    { service: "connector-sync", databases: ["CONNECTOR_STATUS"] },
    { service: "continuity", databases: ["FILES"] },
    { service: "folder-watcher", databases: ["AI_SEARCH"] },
    { service: "loader", databases: ["MCP_IDEMPOTENCY", "EDGE_DB"] },
    { service: "mcp-connector", databases: ["MCP_IDEMPOTENCY"] },
    { service: "telemetry", databases: ["LOGS_DB"] },
  ];

  for (const { service, databases } of missingD1Databases) {
    for (const database of databases) {
      for (const env of ["dev", "test", "prod"]) {
        commands.push(generateD1Command(database, env, service));
      }
    }
  }

  // Generate KV namespace commands for shared namespaces
  const sharedKVNamespaces = [
    "8f61d841d2574061ac1d547187d72a58", // gateway, hermes, workflow
    "f7a3d773ff2841f7954d3cfeae82594f", // connector, connector-sync, gateway, tenants, webhook-ingress
    "16510bf2287a45d8b24163ddafd3d302", // connector, loader, mcp-connector
    "18aa20dfeb304f0ba592d9070964dd31", // iw-agent-runtime, pipeline, twin-orchestrator
    "747166a3165444d1a9c9c8c54abbd93a", // gateway, pipeline
    "e80ee409f5be4bf8a9556c0917c113e2", // gateway, pipeline
    "d610b2da55bf437ba90444f93077e1c6", // gateway, tenants
    "d546c00b8ee84d0497e4a4b3ac661db8", // knowledge
    "194227e14a9844b896cebe6564af3ec1", // hermes
    "5f0718b2fb7048cf97a077f9787651ee", // billing
    "39608aa63c5340bf953575dec34416ed", // workflow
  ];

  // Services that need KV namespaces
  const kvNeededServices = [
    "gateway",
    "pipeline",
    "connector",
    "connector-sync",
    "tenants",
    "webhook-ingress",
    "knowledge",
    "hermes",
    "billing",
    "workflow",
    "iw-agent-runtime",
    "twin-orchestrator",
    "loader",
    "mcp-connector",
  ];

  // Generate KV commands for missing namespaces
  const missingKVNamespaces = [
    {
      service: "gateway",
      namespaces: [
        "RATE_LIMITS",
        "SESSIONS",
        "CONNECTOR_STATUS",
        "SIGNAL_CACHE",
        "METRICS",
        "OAUTH_STATE_KV",
        "FILES",
      ],
    },
    {
      service: "pipeline",
      namespaces: [
        "CACHE_DB",
        "CANONICAL_SPINE_DB",
        "CACHE",
        "KV_CACHE",
        "SIGNAL_CACHE",
        "METRICS",
        "SCHEMA_CACHE",
      ],
    },
    { service: "knowledge", namespaces: ["DB", "STATE", "VECTORIZE_INDEX", "AI_SEARCH", "FILES"] },
    { service: "intelligence", namespaces: ["D1", "FILES"] },
    { service: "iw-agent-runtime", namespaces: ["D1", "CACHE", "FILES"] },
    { service: "twin-orchestrator", namespaces: ["D1", "CACHE", "VECTORIZE_INDEX", "AI_SEARCH"] },
    { service: "schema-ai", namespaces: ["SCHEMA_DB", "SCHEMA_CACHE"] },
    { service: "signals", namespaces: ["SIGNALS_DB"] },
    { service: "store", namespaces: ["FILES"] },
    { service: "task-management", namespaces: ["TASK_DB"] },
    { service: "tenants", namespaces: ["DB", "OAUTH_STATE_KV", "CONNECTOR_STATUS"] },
    { service: "webhook-ingress", namespaces: ["CONNECTOR_STATUS"] },
    { service: "workflow", namespaces: ["ANALYTICS_DB", "DB", "CONNECTION_META", "RATE_LIMIT"] },
    { service: "billing", namespaces: ["WEBHOOK_REPLAY"] },
    { service: "connector", namespaces: ["EDGE_DB", "FILES"] },
    { service: "connector-sync", namespaces: ["DB"] },
    { service: "continuity", namespaces: ["DB", "FILES"] },
    { service: "folder-watcher", namespaces: ["SPINE_CACHE_DB", "AI_SEARCH"] },
    { service: "loader", namespaces: ["EDGE_DB"] },
    { service: "mcp-connector", namespaces: ["DB"] },
    { service: "telemetry", namespaces: ["LOGS_DB"] },
    { service: "spine", namespaces: ["DB"] },
    { service: "agent-registry", namespaces: ["DB"] },
  ];

  for (const { service, namespaces } of missingKVNamespaces) {
    for (const namespace of namespaces) {
      for (const env of ["dev", "test", "prod"]) {
        commands.push(generateKVCommand(namespace, env, service));
      }
    }
  }

  // Output provisioning script
  console.log("#!/bin/bash");
  console.log("# Resource Provisioning Script");
  console.log("# Generated: " + new Date().toISOString());
  console.log("# Total commands: " + commands.length);
  console.log("");
  console.log("set -e");
  console.log("");
  console.log("# Provisioning commands grouped by resource type");
  console.log("");

  // Group commands by type
  const byType = new Map<string, ResourceCommand[]>();
  for (const cmd of commands) {
    if (!byType.has(cmd.type)) {
      byType.set(cmd.type, []);
    }
    byType.get(cmd.type)!.push(cmd);
  }

  // Output commands by type
  for (const [type, typeCommands] of byType) {
    console.log(`# ${type.toUpperCase()} Resources`);
    console.log(`# Count: ${typeCommands.length}`);
    console.log("");

    for (const cmd of typeCommands) {
      console.log(`# ${cmd.service} (${cmd.environment})`);
      console.log(cmd.command);
    }

    console.log("");
  }

  // Summary
  console.log("# Summary");
  console.log(`# Total D1 databases to create: ${byType.get("d1")?.length || 0}`);
  console.log(`# Total KV namespaces to create: ${byType.get("kv")?.length || 0}`);
  console.log(`# Total Vectorize indexes to create: ${byType.get("vectorize")?.length || 0}`);
  console.log(`# Total R2 buckets to create: ${byType.get("r2")?.length || 0}`);
  console.log(`# Total Queues to create: ${byType.get("queue")?.length || 0}`);
  console.log("");
  console.log("# After running this script, update wrangler.toml files with the new resource IDs");
  console.log(
    "# Then run: npx tsx scripts/inventory/audit-resource-isolation.ts to verify all violations are fixed"
  );
}

main();
