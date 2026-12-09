#!/usr/bin/env -S npx tsx

import { readFileSync } from "node:fs";

const GATEWAY_WRANGLER = "services/gateway/wrangler.toml";
const SERVICES_DIR = "services";

type EnvServices = Record<string, string[]>;

function parseEnvServices(content: string): EnvServices {
  const result: EnvServices = {};
  const lines = content.split("\n");
  let currentEnv: string | null = null;

  for (const line of lines) {
    const trimmed = line.trim();
    const envMatch = trimmed.match(/^\[env\.(test|prod)\]$/);
    if (envMatch) {
      currentEnv = envMatch[1];
      continue;
    }

    const serviceMatch = trimmed.match(/^\[\[env\.(test|prod)\.services\]\]$/);
    if (serviceMatch) {
      currentEnv = serviceMatch[1];
      continue;
    }

    const bindingMatch = trimmed.match(/^binding\s*=\s*"([^"]+)"/);
    const serviceMatchLine = trimmed.match(/^service\s*=\s*"([^"]+)"/);
    if (bindingMatch && serviceMatchLine && currentEnv) {
      const binding = bindingMatch[1];
      const service = serviceMatchLine[1];
      result[currentEnv] = result[currentEnv] || [];
      result[currentEnv].push({ binding, service });
    }
  }

  return result;
}

function findServiceNames(): Record<string, string | undefined> {
  const names: Record<string, string | undefined> = {};
  const entries = require("node:fs").readdirSync(SERVICES_DIR, { withFileTypes: true });
  for (const entry of entries) {
    if (!entry.isDirectory()) continue;
    const tomlPath = `${SERVICES_DIR}/${entry.name}/wrangler.toml`;
    try {
      const content = readFileSync(tomlPath, "utf-8");
      const nameMatch = content.match(/^name\s*=\s*"([^"]+)"/m);
      names[entry.name] = nameMatch ? nameMatch[1] : undefined;
    } catch {
      // skip missing wrangler.toml
    }
  }
  return names;
}

function main() {
  const content = readFileSync(GATEWAY_WRANGLER, "utf-8");
  const envServices = parseEnvServices(content);
  const serviceNames = findServiceNames();

  const violations: string[] = [];

  const testServices = envServices.test || [];
  const prodServices = envServices.prod || [];

  const testTargets = new Set(testServices.map((s) => s.service));
  const prodTargets = new Set(prodServices.map((s) => s.service));

  for (const target of testTargets) {
    if (prodTargets.has(target)) {
      violations.push(`Shared service target: ${target} used in both test and prod`);
    }
  }

  for (const env of ["test", "prod"] as const) {
    for (const { binding, service } of envServices[env] || []) {
      const expectedName = serviceNames[service];
      if (!expectedName) {
        violations.push(`Unresolved service target: ${binding} -> ${service} (no wrangler.toml)`);
      }
    }
  }

  console.log("🔍 Gateway Binding Leak Check\n");
  console.log("=".repeat(80));
  if (violations.length === 0) {
    console.log("✅ No test/prod service leaks or unresolved targets detected.");
    process.exit(0);
  }

  for (const violation of violations) {
    console.log(`❌ ${violation}`);
  }
  console.log("\n❌ DEPLOYMENT BLOCKED: Fix binding leaks before release.");
  process.exit(1);
}

main();
