#!/usr/bin/env node
/**
 * P0.6 C01 / G21 multi-source Business Context harness.
 *
 * Validates pre-flight freeze + local gates, then emits the live operator
 * checklist for real CRM + support + communication ingest (no fixtures).
 *
 * Usage:
 *   node scripts/p0-6-c01-multi-source-harness.mjs
 *   node scripts/p0-6-c01-multi-source-harness.mjs --json
 */
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const jsonOut = process.argv.includes("--json");

function run(cmd, args) {
  return execFileSync(cmd, args, { cwd: root, encoding: "utf8" }).trim();
}

let preflight;
try {
  preflight = JSON.parse(run("node", ["scripts/p0-6-preflight-validate.mjs", "--json"]));
} catch {
  preflight = { populated: false, missing_fields: ["preflight validation failed"] };
}

const freeze = readFileSync(
  join(root, "docs/evidence/2026-10-02/P0-6-PREFLIGHT-FREEZE.yaml"),
  "utf8"
);

function readField(path) {
  const re = new RegExp(`^${path.replace(/\./g, "\\.")}:\\s*(.+)$`, "m");
  const m = freeze.match(re);
  if (!m) return null;
  const v = m[1].split("#")[0].trim();
  return v === "null" || v === "" ? null : v;
}

const frozenProviders = {
  crm: readField("crm.provider"),
  support: readField("support.provider"),
  communication: readField("communication.provider"),
  tenant: readField("tenant"),
  work_id: readField("work.work_id"),
  goal_kpi_id: readField("goal.kpi_id"),
};

const liveChecklist = [
  "C01.1: Ingest real CRM artifact via frozen crm.provider + crm.connection_id (authorized host or managed path preferred; IW-native loader exceptional)",
  "C01.2: Ingest real support artifact via frozen support.provider + support.connection_id (host binding or One Access)",
  "C01.3: Ingest permitted communication artifact via frozen communication.provider (host/managed preferred)",
  "C01.4: Verify all three sources resolve to same account_id and goal-linked Business Context chain",
  "C01.5: Confirm provenance + freshness fields on canonical write (no authorized-integration-fixture); resolver source must be host|managed|iw-native",
  "C01.6: Capture trace_id + correlation_id in trace_lineage_template and journey evidence file",
  "C02: Re-run KPI projection — goal/KPI reflects persisted tenant objective (not synthetic)",
];

const blockers = [
  ...(!preflight.populated ? ["Pre-flight freeze incomplete"] : []),
  ...(!frozenProviders.crm ? ["crm.provider not frozen"] : []),
  ...(!frozenProviders.support ? ["support.provider not frozen — resolve from One Access (not eligible MCP)"] : []),
  ...(!frozenProviders.communication ? ["communication.provider not frozen"] : []),
  ...(!frozenProviders.tenant ? ["tenant not frozen"] : []),
];

const report = {
  certification: "C01",
  gap: "G21",
  preflight,
  frozen_providers: frozenProviders,
  live_checklist: liveChecklist,
  evidence_template: "docs/evidence/2026-10-02/c01-multi-source-trace-template.json",
  evidence_output:
    "docs/evidence/2026-10-02/c01-multi-source-trace-<timestamp>.json",
  record_command:
    "node scripts/p0-6-record-live-trace.mjs --cert C01 --from <filled.json>",
  ready_for_live_execution: blockers.length === 0,
  blockers,
  capability_first:
    "Prefer host-connected discovery; managed next; do not create siloed IW-owned OAuth solely for C01.",
  boundary:
    "Deterministic authorized-integration-fixture does not satisfy PRODUCTION PROVEN.",
};

if (jsonOut) {
  console.log(JSON.stringify(report, null, 2));
} else {
  console.log("=== P0.6 C01 multi-source harness (G21) ===");
  console.log(`preflight_populated: ${preflight.populated}`);
  console.log(`ready_for_live_execution: ${report.ready_for_live_execution}`);
  if (blockers.length > 0) {
    console.log("blockers:");
    for (const b of blockers) console.log(`  - ${b}`);
  }
  console.log("");
  console.log("Live checklist:");
  for (const step of liveChecklist) console.log(`  - ${step}`);
  console.log("");
  console.log(`Evidence: ${report.evidence_output}`);
}

process.exit(report.ready_for_live_execution ? 0 : 2);
