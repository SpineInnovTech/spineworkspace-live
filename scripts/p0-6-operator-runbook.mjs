#!/usr/bin/env node
/**
 * P0.6 operator runbook — single entry for local gates + freeze guidance.
 *
 * Does not perform live certification. Surfaces blockers and next commands.
 *
 * Usage:
 *   node scripts/p0-6-operator-runbook.mjs
 *   node scripts/p0-6-operator-runbook.mjs --json
 */
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const freezePath = join(root, "docs/evidence/2026-10-02/P0-6-PREFLIGHT-FREEZE.yaml");

function freezeRuntimeRevisionsPopulated() {
  try {
    const freeze = readFileSync(freezePath, "utf8");
    const keys = [
      "gateway_revision",
      "pipeline_revision",
      "hermes_revision",
      "context_fetch_revision",
      "mcp_revision",
      "continuity_revision",
      "intelligence_revision",
    ];
    return keys.every((key) => {
      const m = freeze.match(new RegExp(`^\\s*${key}:\\s*(.+)$`, "m"));
      if (!m) return false;
      const v = m[1].split("#")[0].trim();
      return v && v !== "null";
    });
  } catch {
    return false;
  }
}
const jsonOut = process.argv.includes("--json");

function run(cmd, args, { allowFail = false } = {}) {
  try {
    const out = execFileSync(cmd, args, {
      cwd: root,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "pipe"],
    }).trim();
    return { ok: true, out, code: 0 };
  } catch (e) {
    const out = `${e.stdout ?? ""}${e.stderr ?? ""}`.trim();
    const code = e.status ?? 1;
    if (allowFail) return { ok: false, out, code };
    throw new Error(out);
  }
}

const steps = [];

const cert = run("node", ["scripts/smoke/verify-p0-6-certification.mjs", "--json"], {
  allowFail: true,
});
steps.push({
  id: "local-certification",
  command: "node scripts/smoke/verify-p0-6-certification.mjs",
  ok: cert.ok,
  exit_code: cert.code,
  summary: cert.ok ? JSON.parse(cert.out).local_summary : null,
});

const deploy = run("node", ["scripts/p0-6-deploy-readiness.mjs", "--json"], {
  allowFail: true,
});
steps.push({
  id: "deploy-readiness",
  command: "node scripts/p0-6-deploy-readiness.mjs",
  ok: deploy.ok,
  exit_code: deploy.code,
  ready: deploy.ok ? JSON.parse(deploy.out).ready_for_deploy_attempt : false,
});

const preflight = run("node", ["scripts/p0-6-preflight-validate.mjs", "--json"], {
  allowFail: true,
});
let preflightReport = { populated: false, missing_fields: ["validation failed"] };
if (preflight.out) {
  try {
    preflightReport = JSON.parse(preflight.out);
  } catch {
    /* keep default */
  }
}
steps.push({
  id: "preflight-validate",
  command: "node scripts/p0-6-preflight-validate.mjs",
  ok: preflightReport.populated === true,
  exit_code: preflight.code,
  missing_fields: preflightReport.missing_fields ?? ["validation failed"],
});

const capture = run("node", ["scripts/p0-6-capture-revisions.mjs", "--json"], {
  allowFail: true,
});
let captureReport = { captured: 0, auth_blocked: capture.code === 2 };
if (capture.out) {
  try {
    captureReport = JSON.parse(capture.out);
  } catch {
    /* keep default */
  }
}
const revisionsOk =
  captureReport.captured > 0 ||
  (captureReport.auth_blocked && freezeRuntimeRevisionsPopulated()) ||
  freezeRuntimeRevisionsPopulated();

steps.push({
  id: "capture-revisions",
  command: "node scripts/p0-6-capture-revisions.mjs --apply",
  ok: revisionsOk,
  exit_code: capture.code,
  auth_blocked: captureReport.auth_blocked ?? capture.code === 2,
  captured: captureReport.captured ?? 0,
  freeze_runtime_revisions: freezeRuntimeRevisionsPopulated(),
});

const artifacts = run("node", ["scripts/p0-6-verify-operator-artifacts.mjs", "--json"], {
  allowFail: true,
});
let artifactsReport = { summary: { pass: 0, fail: 1 } };
if (artifacts.out) {
  try {
    artifactsReport = JSON.parse(artifacts.out);
  } catch {
    /* keep default */
  }
}
steps.push({
  id: "operator-artifacts",
  command: "node scripts/p0-6-verify-operator-artifacts.mjs",
  ok: (artifactsReport.summary?.fail ?? 1) === 0,
  exit_code: artifacts.code,
  summary: artifactsReport.summary ?? null,
});

const preflightBlockersRun = run(
  "node",
  [
    "scripts/p0-6-preflight-blockers.mjs",
    "--json",
    "--from-d1-json",
    "docs/evidence/2026-10-03/p0-6-d1-freeze-candidates.json",
  ],
  { allowFail: true }
);
let blockersReport = { ready_for_live_harness: false, operator_actions: [] };
if (preflightBlockersRun.out) {
  try {
    blockersReport = JSON.parse(preflightBlockersRun.out);
  } catch {
    /* keep default */
  }
}
steps.push({
  id: "preflight-blockers",
  command: "node scripts/p0-6-preflight-blockers.mjs",
  ok: blockersReport.ready_for_live_harness === true,
  exit_code: preflightBlockersRun.code,
  operator_actions: blockersReport.operator_actions ?? [],
  missing_fields: blockersReport.missing_fields ?? [],
});

const envCheck = run("node", ["scripts/p0-6-operator-env-check.mjs", "--json"], {
  allowFail: true,
});
let envReport = { ready_for_operator_certification: false, missing_required: [] };
if (envCheck.out) {
  try {
    envReport = JSON.parse(envCheck.out);
  } catch {
    /* keep default */
  }
}
steps.push({
  id: "operator-env-check",
  command: "node scripts/p0-6-operator-env-check.mjs",
  ok: envReport.ready_for_operator_certification === true,
  exit_code: envCheck.code,
  missing_required: envReport.missing_required ?? [],
});

const nextCommands = [
  "node scripts/p0-6-operator-certification-run.mjs",
  "node scripts/p0-6-release-readiness-audit.mjs",
  "node scripts/p0-6-operator-env-check.mjs",
  "node scripts/p0-6-live-harness-bundle.mjs",
  "node scripts/p0-6-preflight-blockers.mjs",
  "node scripts/p0-6-ecosystem-freeze-candidates.mjs --write-template docs/evidence/2026-10-03/p0-6-preflight-freeze-operator-template.json",
  "# One Access: confirm bindings, fill template, set confirmed_by_one_access=true",
  "node scripts/p0-6-preflight-apply.mjs --from docs/evidence/2026-10-03/p0-6-preflight-freeze-operator-template.json --confirm-one-access --dry-run",
  "node scripts/p0-6-preflight-apply.mjs --from docs/evidence/2026-10-03/p0-6-preflight-freeze-operator-template.json --confirm-one-access",
  "node scripts/p0-6-preflight-hints.mjs --summary",
  "node scripts/p0-6-preflight-field-guide.mjs --missing-only",
  "node scripts/p0-6-preflight-scaffold.mjs --apply",
  "node scripts/p0-6-scaffold-live-evidence.mjs --apply",
  "node scripts/p0-6-preflight-validate.mjs",
  "node scripts/p0-6-deploy-readiness.mjs",
  "node scripts/p0-6-preview-deploy-plan.mjs",
  "# Execute deploy commands from plan (operator + Cloudflare auth)",
  "node scripts/p0-6-capture-revisions.mjs --apply",
  "node scripts/p0-6-c01-multi-source-harness.mjs",
  "node scripts/p0-6-g42-host-install-harness.mjs",
  "node scripts/p0-6-c14-harness.mjs",
  "# After live trace: node scripts/p0-6-record-live-trace.mjs --cert C01|C10|C14 --from <filled.json>",
];

const blockers = [];
if (!steps.find((s) => s.id === "local-certification")?.ok) {
  blockers.push("Local certification gates failing — fix before live work");
}
if (!steps.find((s) => s.id === "operator-artifacts")?.ok) {
  blockers.push("Operator evidence artifacts missing or invalid — run p0-6-scaffold-live-evidence.mjs --apply");
}
if (!preflightReport.populated) {
  blockers.push(`Pre-flight freeze incomplete (${preflightReport.missing_fields?.length ?? "?"} fields)`);
}
if (!blockersReport.ready_for_live_harness) {
  blockers.push("D1 CRM/support/communication connections missing — see p0-6-preflight-blockers.mjs");
}
if (!steps.find((s) => s.id === "deploy-readiness")?.ok) {
  blockers.push("Deploy readiness failing — bindings/migrations incomplete");
}
if (!revisionsOk) {
  blockers.push("Live worker revisions not captured — wrangler auth + deploy required");
}

const releaseAudit = run("node", ["scripts/p0-6-release-readiness-audit.mjs", "--json"], {
  allowFail: true,
});
let releaseAuditReport = { release_ready: false };
if (releaseAudit.out) {
  try {
    releaseAuditReport = JSON.parse(releaseAudit.out);
  } catch {
    /* keep default */
  }
}
steps.push({
  id: "release-readiness-audit",
  command: "node scripts/p0-6-release-readiness-audit.mjs",
  ok: releaseAuditReport.release_ready === true,
  exit_code: releaseAudit.code,
  unmet: releaseAuditReport.unmet_requirements ?? [],
});

const report = {
  program: "P0.6-operator-runbook",
  steps,
  blockers,
  ready_for_live_certification: blockers.length === 0,
  next_commands: nextCommands,
  evidence_templates: [
    "docs/evidence/2026-10-02/g45-rotation-ledger-template.json",
    "docs/evidence/2026-10-02/P0-6-PREFLIGHT-FREEZE.yaml",
    "docs/evidence/2026-10-02/c01-multi-source-trace-template.json",
    "docs/evidence/2026-10-02/c10-host-install-trace-template.json",
    "docs/evidence/2026-10-02/c14-renewal-risk-trace-template.json",
  ],
};

if (jsonOut) {
  console.log(JSON.stringify(report, null, 2));
} else {
  console.log("=== P0.6 operator runbook ===");
  for (const step of steps) {
    console.log(`[${step.ok ? "OK" : "BLOCKED"}] ${step.id} (exit ${step.exit_code})`);
  }
  console.log("");
  console.log(`ready_for_live_certification: ${report.ready_for_live_certification}`);
  if (blockers.length > 0) {
    console.log("blockers:");
    for (const b of blockers) console.log(`  - ${b}`);
  }
  console.log("");
  console.log("Next commands:");
  for (const cmd of nextCommands) console.log(`  ${cmd}`);
}

process.exit(report.ready_for_live_certification ? 0 : 2);
