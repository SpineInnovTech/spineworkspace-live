#!/usr/bin/env node
/**
 * Verify P0.6 operator evidence artifacts exist with expected structure.
 *
 * Does not prove PRODUCTION PROVEN — confirms scaffold targets are present.
 *
 * Usage:
 *   node scripts/p0-6-verify-operator-artifacts.mjs
 *   node scripts/p0-6-verify-operator-artifacts.mjs --json
 */
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const evidenceDir = join(root, "docs/evidence/2026-10-02");
const jsonOut = process.argv.includes("--json");

function sha() {
  return execFileSync("git", ["rev-parse", "HEAD"], {
    cwd: root,
    encoding: "utf8",
  }).trim();
}

const LIVE_TRACE_TEMPLATES = [
  {
    path: "docs/evidence/2026-10-02/c01-multi-source-trace-template.json",
    certification: "C01",
    required: ["certification", "gap", "status", "sources", "trace_lineage"],
  },
  {
    path: "docs/evidence/2026-10-02/c10-host-install-trace-template.json",
    certification: "C10",
    required: ["certification", "gap", "status", "host", "trace_lineage"],
  },
  {
    path: "docs/evidence/2026-10-02/c14-renewal-risk-trace-template.json",
    certification: "C14",
    required: ["certification", "status", "renewal_risk_scenario", "trace_lineage"],
  },
];

const OTHER_ARTIFACTS = [
  {
    path: "docs/evidence/2026-10-02/g45-rotation-ledger-template.json",
    gap: "G45",
    required: ["gap", "status", "rotated_credentials", "consumer_verification"],
  },
  {
    path: "docs/evidence/2026-10-02/P0-6-PREFLIGHT-FREEZE.yaml",
    kind: "yaml",
  },
];

const checks = [];

for (const template of LIVE_TRACE_TEMPLATES) {
  const abs = join(root, template.path);
  const row = {
    id: template.certification,
    path: template.path,
    ok: false,
    issues: [],
  };
  if (!existsSync(abs)) {
    row.issues.push("missing file — run node scripts/p0-6-scaffold-live-evidence.mjs --apply");
  } else {
    try {
      const body = JSON.parse(readFileSync(abs, "utf8"));
      for (const key of template.required) {
        if (body[key] === undefined) row.issues.push(`missing key: ${key}`);
      }
      if (body.status !== "pending_live") {
        row.issues.push(`expected status pending_live, got ${body.status ?? "undefined"}`);
      }
    } catch (e) {
      row.issues.push(`invalid JSON: ${e.message}`);
    }
  }
  row.ok = row.issues.length === 0;
  checks.push(row);
}

for (const artifact of OTHER_ARTIFACTS) {
  const abs = join(root, artifact.path);
  const row = {
    id: artifact.gap ?? "preflight-freeze",
    path: artifact.path,
    ok: false,
    issues: [],
  };
  if (!existsSync(abs)) {
    row.issues.push("missing file");
  } else if (artifact.kind === "yaml") {
    row.ok = true;
  } else {
    try {
      const body = JSON.parse(readFileSync(abs, "utf8"));
      for (const key of artifact.required ?? []) {
        if (body[key] === undefined) row.issues.push(`missing key: ${key}`);
      }
    } catch (e) {
      row.issues.push(`invalid JSON: ${e.message}`);
    }
    row.ok = row.issues.length === 0;
  }
  checks.push(row);
}

const report = {
  program: "P0.6-verify-operator-artifacts",
  release_sha: sha(),
  checks,
  summary: {
    pass: checks.filter((c) => c.ok).length,
    fail: checks.filter((c) => !c.ok).length,
  },
  boundary: "Artifact presence only — live C01/C10/C14/G45 proof still operator-blocked.",
};

if (jsonOut) {
  console.log(JSON.stringify(report, null, 2));
} else {
  console.log("=== P0.6 operator artifact verification ===");
  for (const row of checks) {
    console.log(`[${row.ok ? "OK" : "FAIL"}] ${row.id} — ${row.path}`);
    for (const issue of row.issues) console.log(`       ${issue}`);
  }
  console.log("");
  console.log(`summary: ${report.summary.pass} pass, ${report.summary.fail} fail`);
}

process.exit(report.summary.fail > 0 ? 1 : 0);
