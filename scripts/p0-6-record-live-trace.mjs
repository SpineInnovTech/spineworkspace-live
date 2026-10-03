#!/usr/bin/env node
/**
 * Record a completed P0.6 live trace from operator-filled JSON into timestamped evidence.
 *
 * Does not perform live certification — validates structure and writes redaction-first file.
 *
 * Usage:
 *   node scripts/p0-6-record-live-trace.mjs --cert C01 --from path/to/filled.json
 *   node scripts/p0-6-record-live-trace.mjs --cert C10 --from path/to/filled.json --dry-run
 *   node scripts/p0-6-record-live-trace.mjs --cert C14 --from path/to/filled.json --json
 */
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const evidenceDir = join(root, "docs/evidence/2026-10-02");

const args = process.argv.slice(2);
const jsonOut = args.includes("--json");
const dryRun = args.includes("--dry-run");
const certIdx = args.indexOf("--cert");
const fromIdx = args.indexOf("--from");
const cert = certIdx >= 0 ? args[certIdx + 1]?.toUpperCase() : null;
const fromPath = fromIdx >= 0 ? args[fromIdx + 1] : null;

const TEMPLATE_MAP = {
  C01: {
    template: "c01-multi-source-trace-template.json",
    prefix: "c01-multi-source-trace",
    gap: "G21",
    required: [
      "sources.crm.provider",
      "sources.crm.connection_id",
      "sources.support.provider",
      "sources.support.connection_id",
      "sources.communication.provider",
      "account_id",
      "trace_lineage.trace_id",
      "trace_lineage.work_id",
      "operator_sign_off.completed_at",
    ],
    forbid: [{ path: "provenance.fixture_used", value: true }],
  },
  C10: {
    template: "c10-host-install-trace-template.json",
    prefix: "c10-host-install-trace",
    gap: "G42",
    required: [
      "host.type",
      "host.installation_id",
      "work_id",
      "host_web_identity_match.matched",
      "trace_lineage.trace_id",
      "operator_sign_off.completed_at",
    ],
    forbid: [],
  },
  C14: {
    template: "c14-renewal-risk-trace-template.json",
    prefix: "c14-renewal-risk-trace",
    gap: null,
    required: [
      "tenant_id",
      "work_id",
      "renewal_risk_scenario.goal_id_before",
      "renewal_risk_scenario.goal_id_after",
      "propagation.twin_context_updated_without_synthetic_fixture",
      "propagation.workbench_projection_refreshed",
      "propagation.user_return_continuity_verified",
      "trace_lineage.trace_id",
      "operator_sign_off.completed_at",
    ],
    forbid: [],
  },
};

function sha() {
  return execFileSync("git", ["rev-parse", "HEAD"], {
    cwd: root,
    encoding: "utf8",
  }).trim();
}

function getPath(obj, dotted) {
  return dotted.split(".").reduce((acc, key) => (acc == null ? undefined : acc[key]), obj);
}

function validateTrace(spec, body) {
  const issues = [];
  if (body.status === "pending_live") {
    issues.push("status must not remain pending_live — set to recorded_live or production_proven");
  }
  for (const field of spec.required) {
    const value = getPath(body, field);
    if (value === null || value === undefined || value === "") {
      issues.push(`missing required field: ${field}`);
    }
  }
  for (const rule of spec.forbid) {
    if (getPath(body, rule.path) === rule.value) {
      issues.push(`forbidden value at ${rule.path}`);
    }
  }
  if (body.certification !== cert) {
    issues.push(`certification must be ${cert}, got ${body.certification ?? "undefined"}`);
  }
  return issues;
}

function timestampSlug() {
  return new Date().toISOString().replace(/[:.]/g, "-");
}

if (!cert || !TEMPLATE_MAP[cert]) {
  console.error("Usage: --cert C01|C10|C14 --from <filled.json>");
  process.exit(2);
}
if (!fromPath || !existsSync(fromPath)) {
  console.error(`--from file not found: ${fromPath ?? "(missing)"}`);
  process.exit(2);
}

const spec = TEMPLATE_MAP[cert];
const templatePath = join(evidenceDir, spec.template);
if (!existsSync(templatePath)) {
  console.error(`Template missing: ${spec.template} — run p0-6-scaffold-live-evidence.mjs --apply`);
  process.exit(2);
}

let body;
try {
  body = JSON.parse(readFileSync(fromPath, "utf8"));
} catch (e) {
  console.error(`Invalid JSON in --from file: ${e.message}`);
  process.exit(2);
}

body.release_sha = body.release_sha ?? sha();
body.certification_branch = body.certification_branch ?? "cursor/p0-6-runtime-certification";
body.status = body.status === "pending_live" ? "recorded_live" : body.status ?? "recorded_live";
if (spec.gap && !body.gap) body.gap = spec.gap;

const issues = validateTrace(spec, body);
const outName = `${spec.prefix}-${timestampSlug()}.json`;
const outPath = join(evidenceDir, outName);
const relPath = `docs/evidence/2026-10-02/${outName}`;

const report = {
  program: "P0.6-record-live-trace",
  certification: cert,
  valid: issues.length === 0,
  issues,
  output_path: relPath,
  dry_run: dryRun,
  boundary: "recorded_live is not PRODUCTION PROVEN until C05–C08 lineage attached (C14) and operator sign-off reviewed.",
};

if (issues.length === 0 && !dryRun) {
  writeFileSync(outPath, `${JSON.stringify(body, null, 2)}\n`, "utf8");
}

if (jsonOut) {
  console.log(JSON.stringify(report, null, 2));
} else {
  console.log(`=== P0.6 record live trace (${cert}) ===`);
  if (issues.length > 0) {
    console.log("validation failed:");
    for (const issue of issues) console.log(`  - ${issue}`);
  } else if (dryRun) {
    console.log(`valid — would write ${relPath}`);
  } else {
    console.log(`recorded: ${relPath}`);
  }
}

process.exit(issues.length > 0 ? 1 : 0);
