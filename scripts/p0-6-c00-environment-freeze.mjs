#!/usr/bin/env node
/**
 * C00 environment freeze helper — declared prod worker inventory + operator commands.
 *
 * Records wrangler-declared prod worker names for certification services.
 * Live revision IDs require Cloudflare credentials (`wrangler versions list`).
 *
 * Usage:
 *   node scripts/p0-6-c00-environment-freeze.mjs
 *   node scripts/p0-6-c00-environment-freeze.mjs --json
 */
import { readFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const jsonOut = process.argv.includes("--json");

const SERVICE_MAP = [
  { key: "gateway", path: "services/gateway/wrangler.toml", freezeField: "runtime.gateway_revision" },
  { key: "pipeline", path: "services/pipeline/wrangler.toml", freezeField: "runtime.pipeline_revision" },
  { key: "hermes", path: "services/hermes/wrangler.toml", freezeField: "runtime.hermes_revision" },
  { key: "context_fetch", path: "services/context-fetch/wrangler.toml", freezeField: "runtime.context_fetch_revision" },
  { key: "mcp", path: "services/mcp-connector/wrangler.toml", freezeField: "runtime.mcp_revision" },
  { key: "continuity", path: "services/continuity/wrangler.toml", freezeField: "runtime.continuity_revision" },
  { key: "intelligence", path: "services/intelligence/wrangler.toml", freezeField: "runtime.intelligence_revision" },
];

function parseProdWorkerName(tomlPath) {
  const abs = join(root, tomlPath);
  if (!existsSync(abs)) return { found: false, worker: null, error: "missing wrangler.toml" };
  const content = readFileSync(abs, "utf8");
  const prodName = content.match(/\[env\.prod\]\s*\nname\s*=\s*"([^"]+)"/);
  if (prodName) {
    return { found: true, worker: prodName[1], error: null, source: "env.prod" };
  }
  const topName = content.match(/^name\s*=\s*"([^"]+)"/m);
  if (topName) {
    return {
      found: true,
      worker: topName[1],
      error: null,
      source: "top-level (no env.prod — deploy gap)",
    };
  }
  return { found: false, worker: null, error: "no worker name in wrangler.toml" };
}

const inventory = [];
let missing = 0;

for (const svc of SERVICE_MAP) {
  const parsed = parseProdWorkerName(svc.path);
  if (!parsed.found) missing++;
  const deployGap = parsed.source?.includes("no env.prod");
  inventory.push({
    service: svc.key,
    wrangler: svc.path,
    freeze_field: svc.freezeField,
    prod_worker: parsed.worker,
    name_source: parsed.source ?? null,
    status: parsed.found ? (deployGap ? "declared_top_level" : "declared") : "missing",
    error: parsed.error,
    capture_command: parsed.worker
      ? `wrangler versions list --name ${parsed.worker} --json`
      : null,
  });
}

const deployGaps = inventory.filter((r) => r.status === "declared_top_level").length;

const report = {
  certification: "C00",
  declared_workers: inventory.filter((r) => r.status.startsWith("declared")).length,
  deploy_gaps: deployGaps,
  required_workers: SERVICE_MAP.length,
  inventory,
  operator_steps: [
    "Deploy certification workers to preview or prod per release plan.",
    "Run: node scripts/p0-6-capture-revisions.mjs --apply (requires wrangler auth)",
    "Or manually: wrangler versions list --name <worker> --json → runtime.*_revision fields",
    "Record SUPERMEMORY_API_KEY on spineworkspace-continuity before C13 live proof.",
    "Apply D1 migration sql-migrations/d1/022_template_instances.sql before G15 live use.",
  ],
  boundary:
    "Declared worker names are config evidence only — not PRODUCTION PROVEN without live version ids.",
};

if (jsonOut) {
  console.log(JSON.stringify(report, null, 2));
} else {
  console.log("=== C00 environment freeze — declared prod workers ===");
  for (const row of inventory) {
    if (row.status === "declared" || row.status === "declared_top_level") {
      const tag = row.status === "declared_top_level" ? " (top-level — add env.prod)" : "";
      console.log(`${row.service}: ${row.prod_worker}${tag}`);
    } else {
      console.log(`${row.service}: MISSING (${row.error})`);
    }
  }
  console.log("");
  console.log(`declared: ${report.declared_workers}/${report.required_workers}`);
  console.log("");
  console.log("Operator steps:");
  for (const step of report.operator_steps) console.log(`  - ${step}`);
}

report.pass = missing === 0;

process.exit(missing > 0 ? 1 : 0);
