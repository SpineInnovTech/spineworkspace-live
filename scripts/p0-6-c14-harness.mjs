#!/usr/bin/env node
/**
 * P0.6 C14 renewal-risk loop harness.
 *
 * Runs local gates first, then validates pre-flight freeze + Capability-First
 * authorized source plane. When freeze is populated and plane ready, emits the
 * live Customer Zero checklist for operator execution.
 *
 * Usage:
 *   node scripts/p0-6-c14-harness.mjs
 *   node scripts/p0-6-c14-harness.mjs --json
 */
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { evaluateAuthorizedSourcePlane } from "./lib/p0-6-authorized-source-plane.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const jsonOut = process.argv.includes("--json");

function run(cmd, args) {
  return execFileSync(cmd, args, { cwd: root, encoding: "utf8" }).trim();
}

function loadJson(rel) {
  const abs = join(root, rel);
  if (!existsSync(abs)) return null;
  try {
    return JSON.parse(readFileSync(abs, "utf8"));
  } catch {
    return null;
  }
}

const localCert = run("node", ["scripts/smoke/verify-p0-6-certification.mjs", "--json"]);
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

const hostEstate = loadJson("docs/evidence/2026-10-03/p0-6-host-estate-snapshot.json");
const managed = loadJson("docs/evidence/2026-10-03/p0-6-composio-connection-status.json");
const template = loadJson("docs/evidence/2026-10-03/p0-6-preflight-freeze-operator-template.json");
const plane = evaluateAuthorizedSourcePlane({ host: hostEstate, managed });

const liveChecklist = [
  "C01: Ingest real CRM + support + communication artifacts for frozen providers (host|managed — no fixtures, no IW Nango silo)",
  "C02: Verify goal/KPI projection reflects persisted tenant objective chain",
  "C05: Execute governed consequential action with full trace lineage",
  "C06: Independently verify provider read-back (G31)",
  "C07: Confirm durable outcome propagation to Pipeline/Spine",
  "C08: Inject at least one failure-matrix fault and capture recovery evidence",
  "C09: Cross-tenant negative probe on Work/continuity IDs",
  "C10: Same Work identity across host↔web (G42) using frozen host.type/installation_id",
  "C13: Prove live Supermemory ingest + Twin historical recall on deployed workers",
  "C14: Goal change propagates to Twin/web without synthetic context; user returns and continues",
];

const planeGaps = [];
if (!plane.categories.crm.ready) {
  planeGaps.push(
    "CRM plane not ready — re-auth Pipedrive on Devin host OR complete managed Composio Pipedrive/HubSpot OAuth"
  );
}
if (!plane.categories.support.ready) {
  planeGaps.push("Support plane not ready — managed Linear ACTIVE expected; confirm freeze");
}
if (!plane.categories.communication.ready) {
  planeGaps.push("Communication plane not ready — host customer-io/mailerlite expected");
}

const blockers = [
  ...(localReport.local_summary?.fail > 0 ? ["Local certification gates failing"] : []),
  ...(!preflight.populated ? ["Pre-flight freeze incomplete"] : []),
  ...(preflight.populated && !tenant ? ["Tenant id missing in freeze"] : []),
  ...(!plane.ready
    ? ["authorized_multi_source_plane not ready (host|managed|iw-native for CRM+support+comm)"]
    : []),
  ...(template && template.confirmed_by_one_access !== true
    ? ["Freeze operator template not confirmed_by_one_access"]
    : []),
];

const report = {
  certification: "C14",
  ownership_model: "discover-host-and-managed-only",
  release_sha: localReport.release_sha,
  local_gates: localReport.local_summary,
  preflight,
  authorized_source_plane: {
    ready: plane.ready,
    categories: {
      crm: plane.categories.crm.preferred_plane,
      support: plane.categories.support.preferred_plane,
      communication: plane.categories.communication.preferred_plane,
    },
    warnings: plane.warnings,
  },
  proposed_ready_fields: template?.proposed_ready_fields ?? [],
  proposed_blocked_fields: template?.proposed_blocked_fields ?? [],
  plane_gaps: planeGaps,
  live_checklist: liveChecklist,
  evidence_template: "docs/evidence/2026-10-02/c14-renewal-risk-trace-template.json",
  evidence_output: "docs/evidence/2026-10-02/c14-renewal-risk-trace-<timestamp>.json",
  record_command:
    "node scripts/p0-6-record-live-trace.mjs --cert C14 --from <filled.json>",
  ready_for_live_execution: blockers.length === 0 && plane.ready,
  blockers,
  operator_replay: [
    "node scripts/p0-6-refresh-capability-plane.mjs",
    "CRM unblock: Devin Pipedrive re-auth OR managed Composio Pipedrive/HubSpot OAuth",
    "Copy proposed_value → value → One Access confirm → apply",
    "C01 + C10 live traces first, then C14 goal-change loop",
    "node scripts/p0-6-record-live-trace.mjs --cert C14 --from <filled.json>",
  ],
  capability_first:
    "Prefer host-connected discovery; managed Composio next; do not create siloed IW-owned Nango OAuth for C14.",
  boundary:
    "Deterministic fixtures do not satisfy PRODUCTION PROVEN. Plane ready + One Access freeze + live traces required.",
};

if (jsonOut) {
  console.log(JSON.stringify(report, null, 2));
} else {
  console.log("=== P0.6 C14 renewal-risk harness ===");
  console.log(`ownership_model: ${report.ownership_model}`);
  console.log(`release_sha: ${report.release_sha}`);
  console.log(
    `local_gates: ${report.local_gates.pass} pass / ${report.local_gates.known_fail} known-fail / ${report.local_gates.fail} fail`
  );
  console.log(`preflight_populated: ${report.preflight.populated}`);
  console.log(`source_plane_ready: ${plane.ready}`);
  console.log(
    `categories: crm=${report.authorized_source_plane.categories.crm ?? "none"} support=${report.authorized_source_plane.categories.support ?? "none"} communication=${report.authorized_source_plane.categories.communication ?? "none"}`
  );
  console.log(`ready_for_live_execution: ${report.ready_for_live_execution}`);
  if (blockers.length > 0) {
    console.log("blockers:");
    for (const b of blockers) console.log(`  - ${b}`);
  }
  if (planeGaps.length > 0) {
    console.log("plane_gaps:");
    for (const g of planeGaps) console.log(`  - ${g}`);
  }
  console.log("");
  console.log("Live checklist (operator):");
  for (const step of liveChecklist) console.log(`  - ${step}`);
}

process.exit(report.ready_for_live_execution ? 0 : 2);
