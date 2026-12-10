#!/usr/bin/env node
/**
 * Hostname ownership gate.
 *
 * Every hostname declared in any `apps/<app>/wrangler.jsonc` must have an entry in `config/deployments/host-ownership.json`
 * naming its current owner, its intended owner and why. Two failure modes this exists to prevent, both of which have
 * already happened in this repository:
 *
 *   1. A hostname added to a Worker config that no registry knows about — `business-intelligence.spineworkspace.com`
 *      existed in `apps/web/wrangler.jsonc` with no entry anywhere, and two marketing tests then failed on a host count
 *      nobody had updated.
 *   2. An entry describing a host that no longer exists — a registry that outlives its subject reads as coverage.
 *
 * It also fails when two entries claim the same host in the same environment, because "exactly one owner" is the property
 * that makes a transfer safe.
 *
 *   node scripts/validate/check-host-ownership.mjs
 */

import { readdirSync, readFileSync, existsSync } from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const APPS = path.join(ROOT, "apps");
const REGISTRY = path.join(ROOT, "config/deployments/host-ownership.json");

if (!existsSync(REGISTRY)) {
  console.error(`Missing ${path.relative(ROOT, REGISTRY)}`);
  process.exit(1);
}

const registry = JSON.parse(readFileSync(REGISTRY, "utf8"));
const entries = registry.hosts ?? [];
const byKey = new Map();
const problems = [];

for (const entry of entries) {
  if (!entry.host || !entry.environment) {
    problems.push(`entry missing host/environment: ${JSON.stringify(entry)}`);
    continue;
  }
  const key = `${entry.environment}:${entry.host}`;
  if (byKey.has(key)) problems.push(`${key} declared twice in the registry — exactly one owner is the point`);
  byKey.set(key, entry);
  if (!entry.owner || entry.owner === "UNASSIGNED") problems.push(`${key} has no owner`);
  if (!entry.note) problems.push(`${key} has no note explaining the assignment`);
  if (entry.state === "transfer-pending" && !String(entry.intendedOwner).startsWith("external:")) {
    problems.push(`${key} is marked transfer-pending but its intended owner is not external`);
  }
}

/** Every hostname a Worker actually declares, per environment. */
const declared = new Set();
for (const dir of readdirSync(APPS)) {
  const config = path.join(APPS, dir, "wrangler.jsonc");
  if (!existsSync(config)) continue;
  const text = readFileSync(config, "utf8").replace(/\/\/.*/g, "");
  for (const match of text.matchAll(/"(prod|test)"\s*:/g)) {
    const block = text.slice(match.index + match[0].length, match.index + match[0].length + 6000);
    for (const pattern of block.matchAll(/"pattern"\s*:\s*"([^"]+)"/g)) {
      declared.add(`${match[1]}:${pattern[1]}`);
    }
  }
}

for (const key of declared) {
  if (!byKey.has(key)) problems.push(`${key} is declared in a wrangler config but absent from the ownership registry`);
}
for (const key of byKey.keys()) {
  if (!declared.has(key)) problems.push(`${key} is in the registry but no wrangler config declares it (stale entry)`);
}

const transferPending = entries.filter((e) => e.state === "transfer-pending").length;
console.log(
  `${entries.length} registry entries · ${declared.size} declared hostnames · ${transferPending} awaiting transfer`
);
if (problems.length) {
  console.error(`\n✗ host ownership failed (${problems.length}):`);
  for (const problem of problems) console.error(`  - ${problem}`);
  process.exit(1);
}
console.log("✓ every declared hostname has exactly one owner with a stated reason");
