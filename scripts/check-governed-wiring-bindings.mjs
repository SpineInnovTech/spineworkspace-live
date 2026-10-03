#!/usr/bin/env node
/**
 * Static proof that governed Workbench + Twin execution bindings are declared
 * in wrangler.toml (deploy still required for runtime PROVEN).
 *
 * Usage: node scripts/check-governed-wiring-bindings.mjs
 */
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

function serviceBindings(wranglerPath) {
  const src = readFileSync(wranglerPath, "utf8");
  const bindings = new Set();
  for (const m of src.matchAll(/binding\s*=\s*"([^"]+)"/g)) {
    bindings.add(m[1]);
  }
  return bindings;
}

const checks = [
  {
    id: "gateway-governed-bindings",
    path: join(root, "services/gateway/wrangler.toml"),
    requiredBindings: ["GOVERN", "HERMES"],
  },
  {
    id: "intelligence-twin-governed-bindings",
    path: join(root, "services/intelligence/wrangler.toml"),
    requiredBindings: ["CAPABILITY_GOVERN", "HERMES"],
  },
  {
    id: "hermes-pipeline-promotion-binding",
    path: join(root, "services/hermes/wrangler.toml"),
    requiredBindings: ["PIPELINE", "GOVERN", "CONNECTOR"],
  },
];

let failed = 0;
for (const check of checks) {
  const bindings = serviceBindings(check.path);
  let checkFailed = false;
  for (const b of check.requiredBindings) {
    if (!bindings.has(b)) {
      console.error(`FAIL ${check.id}: missing service binding ${b} in ${check.path}`);
      failed++;
      checkFailed = true;
    }
  }
  if (!checkFailed) {
    console.log(`OK ${check.id}: ${check.requiredBindings.join(", ")}`);
  }
}

if (failed > 0) {
  process.exit(1);
}
console.log("Governed wiring binding declarations: OK");
