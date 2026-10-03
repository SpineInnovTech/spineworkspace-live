#!/usr/bin/env node
/**
 * P0.6 operator checkpoint — aggregate audit, env, D1 blockers, harness readiness.
 *
 * Optional D1 refresh from MCP JSON stdin/file before audit.
 *
 * Usage:
 *   node scripts/p0-6-operator-checkpoint.mjs
 *   node scripts/p0-6-operator-checkpoint.mjs --json
 *   cat mcp-output.json | node scripts/p0-6-operator-checkpoint.mjs --refresh-stdin-json
 *   node scripts/p0-6-operator-checkpoint.mjs --from-mcp-json docs/evidence/2026-10-03/mcp-d1-connections-snapshot.json
 */
import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const jsonOut = process.argv.includes("--json");
const refreshStdin = process.argv.includes("--refresh-stdin-json");
const fromMcpIdx = process.argv.indexOf("--from-mcp-json");
const fromMcpPath = fromMcpIdx >= 0 ? process.argv[fromMcpIdx + 1] : null;

function runJson(script, args = [], { allowFail = false } = {}) {
  try {
    const out = execFileSync("node", [join("scripts", script), ...args], {
      cwd: root,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "pipe"],
    }).trim();
    return { ok: true, data: JSON.parse(out) };
  } catch (e) {
    const out = `${e.stdout ?? ""}`.trim();
    if (allowFail && out) {
      try {
        return { ok: false, data: JSON.parse(out) };
      } catch {
        /* fall through */
      }
    }
    return { ok: false, raw: out || `${e.stderr ?? ""}`.trim(), exit: e.status ?? 1 };
  }
}

let d1Refresh = null;
if (refreshStdin) {
  const args = ["--stdin-json", "--json"];
  d1Refresh = runJson("p0-6-refresh-d1-evidence.mjs", args, { allowFail: true });
} else if (fromMcpPath) {
  d1Refresh = runJson(
    "p0-6-refresh-d1-evidence.mjs",
    ["--from-json", fromMcpPath, "--json"],
    { allowFail: true }
  );
}

const env = runJson("p0-6-operator-env-check.mjs", ["--json"], { allowFail: true });
const sourcePlane = runJson("p0-6-authorized-source-plane.mjs", ["--json"], {
  allowFail: true,
});
const audit = runJson("p0-6-release-readiness-audit.mjs", ["--json"], { allowFail: true });
const blockers = runJson(
  "p0-6-preflight-blockers.mjs",
  ["--from-d1-json", "docs/evidence/2026-10-03/p0-6-d1-freeze-candidates.json", "--json"],
  { allowFail: true }
);
const harness = runJson("p0-6-live-harness-bundle.mjs", ["--json"], { allowFail: true });

const report = {
  program: "P0.6-operator-checkpoint",
  checked_at: new Date().toISOString(),
  release_sha: audit.data?.release_sha ?? null,
  release_ready: audit.data?.release_ready === true,
  traceability_status: audit.data?.traceability_status ?? "In progress",
  d1_refresh: d1Refresh?.data ?? null,
  operator_env: {
    ready_for_operator_certification: env.data?.ready_for_operator_certification === true,
    missing_required: env.data?.missing_required ?? [],
  },
  audit_summary: {
    checks: audit.data?.checks ?? null,
    gap_register_summary: audit.data?.gap_register_summary ?? null,
    live_traces: audit.data?.live_traces ?? null,
  },
  authorized_source_plane: {
    ready: sourcePlane.data?.ready === true,
    categories: sourcePlane.data?.categories
      ? {
          crm: sourcePlane.data.categories.crm?.preferred_plane ?? null,
          support: sourcePlane.data.categories.support?.preferred_plane ?? null,
          communication: sourcePlane.data.categories.communication?.preferred_plane ?? null,
        }
      : null,
  },
  d1_blockers: blockers.data?.d1_certification_blockers ?? [],
  crm_ready:
    sourcePlane.data?.categories?.crm?.ready === true ||
    d1Refresh?.data?.crm_ready === true,
  ready_for_live_harness: blockers.data?.ready_for_live_harness === true,
  harness_ready: harness.data?.ready_for_live_execution === true,
  operator_next: [
    "node scripts/p0-6-capture-host-estate.mjs  # discover already-connected host estate (no IW-owned OAuth)",
    "# On Devin host: re-auth Pipedrive (401) + Gmail (connect_failed) — owner of ecosystem connections",
    "node scripts/p0-6-authorized-source-plane.mjs",
    "node scripts/p0-6-ecosystem-freeze-candidates.mjs --write-template docs/evidence/2026-10-03/p0-6-preflight-freeze-operator-template.json",
    "# One Access: confirm host/managed binding ids → p0-6-preflight-apply.mjs --confirm-one-access",
    "# Managed only if host cannot supply; IW-native Nango/D1 exceptional — never siloed parallel OAuth",
    "node scripts/p0-6-c01-multi-source-harness.mjs",
    "node scripts/p0-6-g42-host-install-harness.mjs",
    "node scripts/p0-6-c14-harness.mjs",
    "node scripts/p0-6-record-live-trace.mjs --cert C01|C10|C14 --from <filled.json>",
    "node scripts/p0-6-release-readiness-audit.mjs",
  ],
  capability_first:
    "Do not own connectors. Discover host-connected estate or use managed only. IW-native Nango/D1 exceptional — siloed IW OAuth is of no strategic use.",
  composio_boundary:
    "Composio managed OAuth keeps credentials with the managed plane — record ConnectionBinding; do not force parallel Nango solely for D1.",
  boundary: "Checkpoint only — no freeze writes, no live ingest, no gap CSV mutation.",
};

const evidencePath = join(
  root,
  "docs/evidence/2026-10-03/p0-6-operator-checkpoint.json"
);
writeFileSync(evidencePath, `${JSON.stringify(report, null, 2)}\n`);

if (jsonOut) {
  console.log(JSON.stringify(report, null, 2));
} else {
  console.log("=== P0.6 operator checkpoint ===");
  console.log(`release_ready: ${report.release_ready}`);
  console.log(`traceability_status: ${report.traceability_status}`);
  console.log(
    `crm_ready (host|managed|iw): ${report.crm_ready} plane=${sourcePlane.data?.categories?.crm?.preferred_plane ?? "none"}`
  );
  console.log(
    `comm_ready: ${sourcePlane.data?.categories?.communication?.ready === true} plane=${sourcePlane.data?.categories?.communication?.preferred_plane ?? "none"}`
  );
  console.log(`ready_for_live_harness: ${report.ready_for_live_harness}`);
  console.log(`operator_env ready: ${report.operator_env.ready_for_operator_certification}`);
  if (sourcePlane.data?.warnings?.length) {
    console.log("");
    console.log("Source-plane warnings:");
    for (const w of sourcePlane.data.warnings) console.log(`  - ${w}`);
  }
  if (report.d1_blockers.length > 0) {
    console.log("");
    console.log("IW-native D1 gaps (exceptional path only — prefer host/managed):");
    for (const b of report.d1_blockers) console.log(`  - ${b}`);
  }
  console.log("");
  console.log(`evidence: docs/evidence/2026-10-03/p0-6-operator-checkpoint.json`);
}

process.exit(report.release_ready ? 0 : 2);
