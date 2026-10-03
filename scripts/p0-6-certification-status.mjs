#!/usr/bin/env node
/**
 * Machine-readable P0.6 certification posture for operators and TRACEABILITY.
 *
 * Aggregates local gates, freeze state, deploy readiness, and gap blockers.
 * Does not perform live certification.
 *
 * Usage:
 *   node scripts/p0-6-certification-status.mjs
 *   node scripts/p0-6-certification-status.mjs --json
 */
import { execFileSync } from "node:child_process";
import { readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const evidenceDir = join(root, "docs/evidence/2026-10-02");
const gapCsvPath = join(evidenceDir, "SpineWorkspace_Gap_Register.csv");

function parseGapRegister() {
  const text = readFileSync(gapCsvPath, "utf8");
  const lines = text.trim().split("\n");
  const header = lines[0].split(",");
  const statusIdx = header.indexOf("status");
  const idIdx = header.indexOf("id");

  const rows = [];
  for (let i = 1; i < lines.length; i++) {
    const line = lines[i];
    if (!line.trim()) continue;
    const cols = [];
    let cur = "";
    let inQuotes = false;
    for (let j = 0; j < line.length; j++) {
      const ch = line[j];
      if (ch === '"') {
        inQuotes = !inQuotes;
        continue;
      }
      if (ch === "," && !inQuotes) {
        cols.push(cur);
        cur = "";
        continue;
      }
      cur += ch;
    }
    cols.push(cur);
    rows.push({ id: cols[idIdx], status: cols[statusIdx] });
  }
  return rows;
}

function listRecordedTraces(prefix) {
  try {
    return readdirSync(evidenceDir)
      .filter((name) => name.startsWith(prefix) && name.endsWith(".json") && !name.includes("template"))
      .sort();
  } catch {
    return [];
  }
}
const jsonOut = process.argv.includes("--json");

function runJson(cmd, args) {
  try {
    const out = execFileSync(cmd, args, {
      cwd: root,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "pipe"],
    }).trim();
    return { ok: true, code: 0, data: JSON.parse(out) };
  } catch (e) {
    const out = `${e.stdout ?? ""}`.trim();
    if (out.startsWith("{")) {
      try {
        return { ok: false, code: e.status ?? 1, data: JSON.parse(out) };
      } catch {
        /* fall through */
      }
    }
    return { ok: false, code: e.status ?? 1, raw: `${out}${e.stderr ?? ""}`.trim() };
  }
}

const localCert = runJson("node", ["scripts/verify-p0-6-certification.mjs", "--json"]);
const preflight = runJson("node", ["scripts/p0-6-preflight-validate.mjs", "--json"]);
const deploy = runJson("node", ["scripts/p0-6-deploy-readiness.mjs", "--json"]);
const capture = runJson("node", ["scripts/p0-6-capture-revisions.mjs", "--json"]);
const artifacts = runJson("node", ["scripts/p0-6-verify-operator-artifacts.mjs", "--json"]);

const blockersAgg = runJson("node", [
  "scripts/p0-6-preflight-blockers.mjs",
  "--json",
  "--from-d1-json",
  "docs/evidence/2026-10-03/p0-6-d1-freeze-candidates.json",
]);

const gapStatusById = new Map(parseGapRegister().map((row) => [row.id, row.status]));
const gapBlockerMeta = [
  { gap: "G21", certification: "C01", blocker: "Real multi-source live trace" },
  { gap: "G42", certification: "C10", blocker: "External host install live trace" },
  { gap: "G45", certification: "C12", blocker: "Rotation ledger operator sign-off" },
  { gap: "G46", certification: "C12", blocker: "Generator reproducibility debt (non-blocking)" },
];
const gapBlockers = gapBlockerMeta.map((meta) => ({
  ...meta,
  status: gapStatusById.get(meta.gap) ?? "Unknown",
}));

const productionProvenBlockers = [
  ...(preflight.ok && !preflight.data.populated
    ? [`Pre-flight freeze incomplete (${preflight.data.missing_fields?.length ?? "?"} fields)`]
    : []),
  ...(capture.ok && (capture.data.captured ?? 0) === 0
    ? ["Live worker revisions not captured"]
    : []),
  ...(localCert.ok ? localCert.data.production_proven_blockers ?? [] : ["Local certification gates unavailable"]),
  "C01–C14 PRODUCTION PROVEN traces not yet captured",
];

const traceabilityStatus =
  localCert.ok &&
  localCert.data.local_summary?.fail === 0 &&
  preflight.ok &&
  preflight.data.populated &&
  capture.ok &&
  (capture.data.captured ?? 0) > 0
    ? "In progress"
    : "In progress";

const report = {
  program: "P0.6-certification-status",
  release_sha: localCert.ok ? localCert.data.release_sha : null,
  traceability_status: traceabilityStatus,
  release_ready: false,
  local_certification: localCert.ok ? localCert.data.local_summary : null,
  preflight: preflight.ok ? preflight.data : { populated: false },
  deploy_readiness: deploy.ok ? deploy.data : null,
  capture_revisions: capture.ok ? capture.data : null,
  operator_artifacts: artifacts.ok ? artifacts.data.summary : null,
  recorded_live_traces: {
    c01: listRecordedTraces("c01-multi-source-trace-"),
    c10: listRecordedTraces("c10-host-install-trace-"),
    c14: listRecordedTraces("c14-renewal-risk-trace-"),
  },
  gap_blockers: gapBlockers,
  preflight_blockers: blockersAgg.data ?? null,
  ready_for_live_harness: blockersAgg.data?.ready_for_live_harness ?? false,
  production_proven_blockers: productionProvenBlockers,
  operator_commands: [
    "node scripts/p0-6-release-readiness-audit.mjs",
    "node scripts/p0-6-operator-runbook.mjs",
    "node scripts/p0-6-preflight-field-guide.mjs --missing-only",
    "node scripts/p0-6-scaffold-live-evidence.mjs --apply",
    "node scripts/p0-6-preflight-validate.mjs",
    "node scripts/p0-6-preview-deploy-plan.mjs",
    "node scripts/p0-6-capture-revisions.mjs --apply",
    "node scripts/p0-6-c01-multi-source-harness.mjs",
    "node scripts/p0-6-g42-host-install-harness.mjs",
    "node scripts/p0-6-c14-harness.mjs",
  ],
};

if (jsonOut) {
  console.log(JSON.stringify(report, null, 2));
} else {
  console.log("=== P0.6 certification status ===");
  console.log(`release_sha: ${report.release_sha ?? "unknown"}`);
  console.log(`traceability_status: ${report.traceability_status}`);
  console.log(`release_ready: ${report.release_ready}`);
  if (report.local_certification) {
    console.log(
      `local_gates: ${report.local_certification.pass} pass / ${report.local_certification.known_fail} known-fail / ${report.local_certification.fail} fail`
    );
  }
  console.log(`preflight_populated: ${report.preflight.populated}`);
  console.log(`ready_for_live_harness: ${report.ready_for_live_harness}`);
  console.log(`operator_artifacts: ${report.operator_artifacts?.pass ?? "?"} pass`);
  console.log(
    `recorded_traces: C01=${report.recorded_live_traces.c01.length} C10=${report.recorded_live_traces.c10.length} C14=${report.recorded_live_traces.c14.length}`
  );
  console.log("");
  console.log("PRODUCTION PROVEN blockers:");
  for (const b of report.production_proven_blockers) console.log(`  - ${b}`);
}

process.exit(0);
