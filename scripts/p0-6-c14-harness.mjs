#!/usr/bin/env node
/**
 * P0.6 C14 renewal-risk loop harness.
 *
 * Runs local gates first, then validates pre-flight freeze. When freeze is
 * populated, emits the live Customer Zero checklist for operator execution.
 *
 * Usage:
 *   node scripts/p0-6-c14-harness.mjs
 *   node scripts/p0-6-c14-harness.mjs --json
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

const localCert = run("node", ["scripts/verify-p0-6-certification.mjs", "--json"]);
const localReport = JSON.parse(localCert);

let preflight;
try {
  const preflightOut = run("node", ["scripts/p0-6-preflight-validate.mjs", "--json"]);
  preflight = JSON.parse(preflightOut);
} catch {
  preflight = { populated: false, missing_fields: ["preflight validation failed"] };
}

const freezePath = join(root, "docs/evidence/2026-10-02/P0-6-PREFLIGHT-FREEZE.yaml");
const freeze = readFileSync(freezePath, "utf8");
const tenantMatch = freeze.match(/^tenant:\s*(.+)$/m);
const tenant = tenantMatch?.[1]?.trim().replace(/^null.*$/, "") || null;

const liveChecklist = [
  "C01: Ingest real CRM + support + communication artifacts for frozen providers (no fixtures)",
  "C02: Verify goal/KPI projection reflects persisted tenant objective chain",
  "C05: Execute governed consequential action with full trace lineage",
  "C06: Independently verify provider read-back (G31)",
  "C07: Confirm durable outcome propagation to Pipeline/Spine",
  "C08: Inject at least one failure-matrix fault and capture recovery evidence",
  "C09: Cross-tenant negative probe on Work/continuity IDs",
  "C13: Prove live Supermemory ingest + Twin historical recall on deployed workers",
  "C14: Goal change propagates to Twin/web without synthetic context; user returns and continues",
];

const blockers = [
  ...(localReport.local_summary?.fail > 0 ? ["Local certification gates failing"] : []),
  ...(!preflight.populated ? ["Pre-flight freeze incomplete"] : []),
  ...(preflight.populated && !tenant ? ["Tenant id missing in freeze"] : []),
];

const report = {
  certification: "C14",
  release_sha: localReport.release_sha,
  local_gates: localReport.local_summary,
  preflight,
  live_checklist: liveChecklist,
  evidence_template: "docs/evidence/2026-10-02/c14-renewal-risk-trace-template.json",
  evidence_output: "docs/evidence/2026-10-02/c14-renewal-risk-trace-<timestamp>.json",
  record_command:
    "node scripts/p0-6-record-live-trace.mjs --cert C14 --from <filled.json>",
  ready_for_live_execution: blockers.length === 0,
  blockers,
};

if (jsonOut) {
  console.log(JSON.stringify(report, null, 2));
} else {
  console.log("=== P0.6 C14 renewal-risk harness ===");
  console.log(`release_sha: ${report.release_sha}`);
  console.log(
    `local_gates: ${report.local_gates.pass} pass / ${report.local_gates.known_fail} known-fail / ${report.local_gates.fail} fail`
  );
  console.log(`preflight_populated: ${report.preflight.populated}`);
  console.log(`ready_for_live_execution: ${report.ready_for_live_execution}`);
  if (blockers.length > 0) {
    console.log("blockers:");
    for (const b of blockers) console.log(`  - ${b}`);
  }
  console.log("");
  console.log("Live checklist (operator):");
  for (const step of liveChecklist) console.log(`  - ${step}`);
}

process.exit(report.ready_for_live_execution ? 0 : 2);
