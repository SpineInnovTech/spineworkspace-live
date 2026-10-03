#!/usr/bin/env node
/**
 * P0.6 operator certification run — phased gate sequence toward Release-ready.
 *
 * Runs local gates, env check, D1 blockers, live harness bundle, and release audit.
 * Does not perform live ingest or write vendor freeze fields.
 *
 * Usage:
 *   node scripts/p0-6-operator-certification-run.mjs
 *   node scripts/p0-6-operator-certification-run.mjs --json
 *   node scripts/p0-6-operator-certification-run.mjs --stop-on-blocker
 */
import { execFileSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const jsonOut = process.argv.includes("--json");
const stopOnBlocker = process.argv.includes("--stop-on-blocker");
const execOpts = {
  cwd: root,
  encoding: "utf8",
  stdio: ["ignore", "pipe", "pipe"],
  maxBuffer: 16 * 1024 * 1024,
};

function summarizePhaseData(id, data) {
  if (!data || typeof data !== "object") return data;
  switch (id) {
    case "operator-env":
      return {
        ready_for_operator_certification: data.ready_for_operator_certification,
        ready_for_live_d1_query: data.ready_for_live_d1_query,
        missing_required: data.missing_required,
      };
    case "local-certification":
      return {
        release_sha: data.release_sha,
        local_summary: data.local_summary,
        production_proven_blockers: data.production_proven_blockers,
      };
    case "deploy-readiness":
      return {
        ready_for_deploy_attempt: data.ready_for_deploy_attempt,
        binding_summary: data.binding_summary ?? data.summary,
      };
    case "preflight-validate":
      return {
        populated: data.populated,
        missing_fields: data.missing_fields,
      };
    case "preflight-blockers":
      return {
        ready_for_live_harness: data.ready_for_live_harness,
        missing_fields: data.missing_fields,
        operator_actions: data.operator_actions,
        d1_blockers: data.d1_blockers,
      };
    case "live-harness-bundle":
      return {
        ready_for_live_execution: data.ready_for_live_execution,
        shared_blockers: data.shared_blockers,
        harnesses: (data.harnesses ?? []).map((h) => ({
          certification: h.certification,
          gap: h.gap,
          ready_for_live_execution: h.ready_for_live_execution,
          blockers: h.blockers,
        })),
      };
    case "release-readiness-audit":
      return {
        release_ready: data.release_ready,
        traceability_status: data.traceability_status,
        unmet_requirements: data.unmet_requirements,
        gap_register_summary: data.gap_register_summary,
        operator_readiness: data.operator_readiness,
      };
    default:
      return data;
  }
}

function runPhase(id, command, args, { jsonArgs = [], allowFail = false } = {}) {
  const allArgs = jsonOut ? [...args, ...jsonArgs] : args;
  try {
    const out = execFileSync(command, allArgs, execOpts).trim();
    let data = null;
    if (jsonOut && out) {
      try {
        data = summarizePhaseData(id, JSON.parse(out));
      } catch {
        data = { parse_error: true, raw_preview: out.slice(0, 500) };
      }
    }
    return { id, ok: true, exit_code: 0, data };
  } catch (e) {
    const out = `${e.stdout ?? ""}`.trim();
    let data = null;
    if (jsonOut && out) {
      try {
        data = summarizePhaseData(id, JSON.parse(out));
      } catch {
        data = { parse_error: true, raw_preview: out.slice(0, 500) };
      }
    }
    const phase = {
      id,
      ok: false,
      exit_code: e.status ?? 1,
      data,
      error_preview: out ? out.slice(0, 500) : `${e.stderr ?? ""}`.trim().slice(0, 500),
    };
    if (!allowFail) throw Object.assign(new Error(`phase ${id} failed`), { phase });
    return phase;
  }
}

const phases = [];
let blocked = false;

function addPhase(spec) {
  if (blocked && stopOnBlocker) return;
  const phase = runPhase(spec.id, "node", [join("scripts", spec.script), ...spec.args], spec);
  phases.push(phase);
  if (!phase.ok && spec.required !== false) {
    blocked = true;
  }
}

addPhase({
  id: "operator-env",
  script: "p0-6-operator-env-check.mjs",
  args: [],
  jsonArgs: ["--json"],
  allowFail: true,
  required: false,
});

addPhase({
  id: "local-certification",
  script: "verify-p0-6-certification.mjs",
  args: [],
  jsonArgs: ["--json"],
});

addPhase({
  id: "deploy-readiness",
  script: "p0-6-deploy-readiness.mjs",
  args: [],
  jsonArgs: ["--json"],
});

addPhase({
  id: "preflight-validate",
  script: "p0-6-preflight-validate.mjs",
  args: [],
  jsonArgs: ["--json"],
  allowFail: true,
  required: false,
});

addPhase({
  id: "preflight-blockers",
  script: "p0-6-preflight-blockers.mjs",
  args: [
    "--from-d1-json",
    "docs/evidence/2026-10-03/p0-6-d1-freeze-candidates.json",
  ],
  jsonArgs: ["--json"],
  allowFail: true,
  required: false,
});

if (!blocked || !stopOnBlocker) {
  addPhase({
    id: "live-harness-bundle",
    script: "p0-6-live-harness-bundle.mjs",
    args: [],
    jsonArgs: ["--json"],
    allowFail: true,
    required: false,
  });
}

if (!blocked || !stopOnBlocker) {
  addPhase({
    id: "release-readiness-audit",
    script: "p0-6-release-readiness-audit.mjs",
    args: [],
    jsonArgs: ["--json"],
    allowFail: true,
    required: false,
  });
}

const releaseAudit = phases.find((p) => p.id === "release-readiness-audit");
const report = {
  program: "P0.6-operator-certification-run",
  ran_at: new Date().toISOString(),
  stop_on_blocker: stopOnBlocker,
  phases,
  release_ready: releaseAudit?.data?.release_ready === true,
  traceability_status: releaseAudit?.data?.traceability_status ?? "In progress",
  ready_for_live_execution:
    phases.find((p) => p.id === "live-harness-bundle")?.data?.ready_for_live_execution ===
    true,
  operator_next: [
    "node scripts/p0-6-nango-connect-guide.mjs",
    "node scripts/p0-6-mcp-d1-query-snippet.mjs  # cloud agent: Cloudflare MCP execute → refresh D1 snapshot",
    "node scripts/p0-6-d1-freeze-candidates.mjs --from-json docs/evidence/2026-10-03/mcp-d1-connections-snapshot.json --write-evidence docs/evidence/2026-10-03/p0-6-d1-freeze-candidates.json",
    "node scripts/p0-6-ecosystem-freeze-candidates.mjs --write-template docs/evidence/2026-10-03/p0-6-preflight-freeze-operator-template.json",
    "# One Access: confirm bindings → confirmed_by_one_access=true",
    "node scripts/p0-6-preflight-apply.mjs --from docs/evidence/2026-10-03/p0-6-preflight-freeze-operator-template.json --confirm-one-access",
    "node scripts/p0-6-c01-multi-source-harness.mjs",
    "node scripts/p0-6-g42-host-install-harness.mjs",
    "node scripts/p0-6-c14-harness.mjs",
    "node scripts/p0-6-record-live-trace.mjs --cert C01|C10|C14 --from <filled.json>",
    "node scripts/p0-6-operator-certification-run.mjs",
  ],
  boundary:
    "Phased local/aggregate gates only — no JWT mint, no live ingest, no auto freeze writes.",
};

if (jsonOut) {
  console.log(JSON.stringify(report, null, 2));
} else {
  console.log("=== P0.6 operator certification run ===");
  for (const phase of phases) {
    console.log(`[${phase.ok ? "OK" : "BLOCKED"}] ${phase.id} (exit ${phase.exit_code})`);
  }
  console.log("");
  console.log(`release_ready: ${report.release_ready}`);
  console.log(`traceability_status: ${report.traceability_status}`);
  console.log(`ready_for_live_execution: ${report.ready_for_live_execution}`);
  if (!report.release_ready) {
    console.log("");
    console.log("Operator next:");
    for (const cmd of report.operator_next) console.log(`  ${cmd}`);
  }
}

const exitCode = report.release_ready ? 0 : blocked && stopOnBlocker ? 1 : 2;
process.exit(exitCode);
