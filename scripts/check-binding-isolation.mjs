#!/usr/bin/env node
/**
 * Binding isolation + completeness guard.
 *
 * Catches the defect classes that silently block or corrupt a release:
 *
 *   1. UNUSABLE   — a stateful binding whose id is empty or a placeholder, so
 *                   `wrangler deploy` fails (or silently misbehaves).
 *   2. SHARED     — the SAME resource id used by both env.test and env.prod.
 *                   Wrangler binds by ID, not by name, so a config can look
 *                   isolated (`-test` / `-prod` names) while both environments
 *                   actually point at one resource. CLAUDE.md forbids this.
 *   3. PROD-IN-TEST — an env.test block binding a `-prod` Worker.
 *
 * SHARED covers D1, KV, R2 buckets, Vectorize indexes AND queues: a queue reused
 * across environments lets test events enter the production pipeline.
 *
 * Services in the core release lane FAIL the check. Services outside the lane
 * are reported as warnings, so the backlog stays visible without blocking.
 *
 * Usage: node scripts/check-binding-isolation.mjs [--strict]
 *   --strict  treat off-lane warnings as failures too
 */

import { readFileSync, readdirSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const STRICT = process.argv.includes("--strict");

/** Parsed from deploy-platform.sh so the two can never drift. */
function coreServices() {
  const sh = readFileSync(join(ROOT, "scripts/release/deploy-platform.sh"), "utf8");
  const block = sh.match(/^CORE_SERVICES=\(([\s\S]*?)^\)/m);
  if (!block) throw new Error("Could not parse CORE_SERVICES from deploy-platform.sh");
  return block[1]
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith("#"));
}

const ID_KEYS = ["database_id", "id", "index_name", "bucket_name", "queue"];
const PLACEHOLDER = /^(|placeholder.*|todo.*|changeme.*|xxx+|<.*>)$/i;

/**
 * Minimal section-aware scan. We only need env attribution and key/value pairs,
 * so a real TOML parser would be overkill (and is not a dependency here).
 */
function scanConfig(text) {
  const rows = [];
  let env = "default";
  let table = "";
  for (const raw of text.split("\n")) {
    const line = raw.trim();
    if (line.startsWith("#")) continue;
    const header = line.match(/^\[\[?([^\]]+)\]\]?$/);
    if (header) {
      table = header[1];
      const m = table.match(/^env\.([A-Za-z0-9_-]+)/);
      env = m ? m[1] : "default";
      continue;
    }
    const kv = line.match(/^([A-Za-z0-9_]+)\s*=\s*"([^"]*)"/);
    if (!kv) continue;
    rows.push({ env, table, key: kv[1], value: kv[2] });
  }
  return rows;
}

const findings = [];
const servicesDir = join(ROOT, "services");
const core = new Set(coreServices());

for (const service of readdirSync(servicesDir).sort()) {
  const config = join(servicesDir, service, "wrangler.toml");
  if (!existsSync(config)) continue;
  const rows = scanConfig(readFileSync(config, "utf8"));
  const inLane = core.has(service);

  // 1. UNUSABLE ids on stateful bindings
  for (const r of rows) {
    const stateful = /d1_databases|kv_namespaces|r2_buckets|vectorize|queues/.test(r.table);
    if (!stateful) continue;
    if (!ID_KEYS.includes(r.key)) continue;
    if (r.key === "database_id" || r.key === "id") {
      if (PLACEHOLDER.test(r.value)) {
        findings.push({
          service,
          inLane,
          kind: "UNUSABLE",
          detail: `${r.table} ${r.key}="${r.value}" (env.${r.env}) — deploy cannot bind this`,
        });
      }
    }
  }

  // 2. SHARED resource id between env.test and env.prod
  const byEnv = (e) =>
    rows.filter(
      (r) =>
        r.env === e &&
        /d1_databases|kv_namespaces|r2_buckets|vectorize|queues/.test(r.table) &&
        ["database_id", "id", "index_name", "bucket_name", "queue"].includes(r.key)
    );
  for (const t of byEnv("test")) {
    for (const p of byEnv("prod")) {
      if (t.key === p.key && t.value === p.value && !PLACEHOLDER.test(t.value)) {
        findings.push({
          service,
          inLane,
          kind: "SHARED",
          detail: `${t.table} ${t.key}="${t.value}" is used by BOTH env.test and env.prod`,
        });
      }
    }
  }

  // 3. PROD worker bound from an env.test block
  for (const r of rows) {
    if (r.env === "test" && r.key === "service" && r.value.endsWith("-prod")) {
      findings.push({
        service,
        inLane,
        kind: "PROD-IN-TEST",
        detail: `env.test binds production Worker "${r.value}"`,
      });
    }
  }
}

// De-duplicate (a shared id can be reported once per pair)
const seen = new Set();
const unique = findings.filter((f) => {
  const k = `${f.service}|${f.kind}|${f.detail}`;
  if (seen.has(k)) return false;
  seen.add(k);
  return true;
});

const blocking = unique.filter((f) => f.inLane || STRICT);
const backlog = unique.filter((f) => !f.inLane && !STRICT);

const label = (f) => `${f.kind.padEnd(13)} ${f.service.padEnd(28)} ${f.detail}`;

if (blocking.length) {
  console.error("Binding isolation FAILURES (core release lane):\n");
  for (const f of blocking) console.error(`  FAIL  ${label(f)}`);
  console.error("");
}
if (backlog.length) {
  console.log("Binding backlog (services outside the core lane):\n");
  for (const f of backlog) console.log(`  WARN  ${label(f)}`);
  console.log("");
}

if (blocking.length) {
  console.error(
    `Binding isolation check failed: ${blocking.length} issue(s) in the core release lane.`
  );
  process.exit(1);
}

console.log(
  backlog.length
    ? `Binding isolation check passed for the core lane (${backlog.length} off-lane item(s) tracked above).`
    : "Binding isolation check passed: no unusable or shared bindings found."
);
