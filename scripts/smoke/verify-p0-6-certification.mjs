#!/usr/bin/env node
/**
 * P0.6 Runtime Certification — local gate orchestrator (C12 subset + C11 inventory).
 *
 * This script certifies what CAN be proven at the release SHA without Customer Zero
 * live credentials. Full C01–C14 production proof requires the pre-flight freeze
 * (docs/evidence/2026-10-02/P0-6-PREFLIGHT-FREEZE.yaml) and live runtime access.
 *
 * Usage:
 *   node scripts/smoke/verify-p0-6-certification.mjs
 *   node scripts/smoke/verify-p0-6-certification.mjs --json
 *
 * Exit 0 when all LOCAL gates pass (pre-existing failures are recorded honestly).
 */
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const jsonOut = process.argv.includes("--json");

function sha() {
  return execFileSync("git", ["rev-parse", "HEAD"], { cwd: root, encoding: "utf8" }).trim();
}

function run(cmd, args, { allowFail = false } = {}) {
  try {
    const out = execFileSync(cmd, args, {
      cwd: root,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "pipe"],
      maxBuffer: 16 * 1024 * 1024,
    });
    return { ok: true, out: out.trim() };
  } catch (e) {
    const out = `${e.stdout ?? ""}${e.stderr ?? ""}`.trim();
    if (allowFail) return { ok: false, out };
    throw new Error(`${cmd} ${args.join(" ")} failed:\n${out}`);
  }
}

const LOCAL_GATES = [
  {
    id: "C12-authority-convergence",
    cert: "C12",
    cmd: ["node", "scripts/smoke/verify-authority-convergence.mjs"],
    dimension: "WIRED",
  },
  {
    id: "C12-p0-regression-authority",
    cert: "C12",
    cmd: [
      "pnpm",
      "--filter",
      "./packages/capability",
      "exec",
      "vitest",
      "run",
      "src/authority-lineage.test.ts",
    ],
    dimension: "WIRED",
  },
  {
    id: "C12-p0-regression-approval",
    cert: "C12",
    cmd: [
      "pnpm",
      "--filter",
      "./services/intelligence",
      "exec",
      "vitest",
      "run",
      "src/govern/proposal.test.ts",
      "src/govern/approval-lineage.test.ts",
    ],
    dimension: "WIRED",
  },
  {
    id: "C12-p0-regression-continuity-bridge",
    cert: "C12",
    cmd: [
      "pnpm",
      "--filter",
      "./services/mcp-connector",
      "exec",
      "vitest",
      "run",
      "src/continuity-bridge.test.ts",
    ],
    dimension: "WIRED",
  },
  {
    id: "C12-p0-regression-work-continuity",
    cert: "C12",
    cmd: [
      "pnpm",
      "--filter",
      "./services/pipeline",
      "exec",
      "vitest",
      "run",
      "src/canonical/work-continuity-writer.test.ts",
    ],
    dimension: "WIRED",
  },
  {
    id: "C12-p0-regression-gateway",
    cert: "C12",
    cmd: [
      "pnpm",
      "--filter",
      "./services/gateway",
      "exec",
      "vitest",
      "run",
      "src/workbench-capabilities.test.ts",
      "src/host-execution.test.ts",
    ],
    dimension: "WIRED",
  },
  {
    id: "C13-supermemory-grounding-bridge",
    cert: "C13",
    cmd: [
      "pnpm",
      "--filter",
      "./services/continuity",
      "exec",
      "vitest",
      "run",
      "src/supermemory-grounding-bridge.test.ts",
    ],
    dimension: "WIRED",
  },
  {
    id: "C13-failure-matrix-contract",
    cert: "C13",
    cmd: ["node", "--test", "scripts/p0-6-failure-matrix.test.mjs"],
    dimension: "WIRED",
  },
  {
    id: "C03-live-wiring-audit",
    cert: "C03",
    cmd: ["node", "--test", "scripts/p0-6-live-wiring-audit.test.mjs"],
    dimension: "WIRED",
  },
  {
    id: "C01-live-evidence-scaffold",
    cert: "C01",
    cmd: ["node", "--test", "scripts/p0-6-scaffold-live-evidence.test.mjs"],
    dimension: "DEFINED",
  },
  {
    id: "C12-operator-artifacts",
    cert: "C12",
    cmd: ["node", "scripts/p0-6-verify-operator-artifacts.mjs"],
    dimension: "DEFINED",
  },
  {
    id: "C01-record-live-trace-contract",
    cert: "C01",
    cmd: ["node", "--test", "scripts/p0-6-record-live-trace.test.mjs"],
    dimension: "DEFINED",
  },
  {
    id: "C13-twin-historical-recall",
    cert: "C13",
    cmd: [
      "node",
      "--test",
      "services/iw-agent-runtime/src/ecosystem/supermemory-recall.test.ts",
    ],
    dimension: "WIRED",
  },
  {
    id: "C13-continuity-historical-recall",
    cert: "C13",
    cmd: [
      "pnpm",
      "--filter",
      "./services/continuity",
      "exec",
      "vitest",
      "run",
      "src/supermemory-recall.test.ts",
    ],
    dimension: "WIRED",
  },
  {
    id: "C14-preflight-validate",
    cert: "C14",
    cmd: ["node", "scripts/p0-6-preflight-validate.mjs"],
    dimension: "DEFINED",
    allowFail: true,
    note: "Expected fail until Customer Zero freeze populated by operator",
  },
  {
    id: "C11-gateway-bindings-inventory",
    cert: "C11",
    cmd: ["node", "scripts/smoke/verify-gateway-bindings.mjs"],
    dimension: "DEFINED",
    allowFail: true,
    note: "Honest inventory — missing bindings are certification blockers for PRODUCTION PROVEN",
  },
  {
    id: "C11-agent-runtime-bindings",
    cert: "C11",
    cmd: ["node", "scripts/smoke/verify-agent-runtime-bindings.mjs"],
    dimension: "WIRED",
  },
  {
    id: "G45-credential-containment-audit",
    cert: "C12",
    cmd: ["node", "scripts/p0-6-g45-credential-audit.mjs"],
    dimension: "WIRED",
  },
  {
    id: "G44-local-release-cert-bundle",
    cert: "C12",
    cmd: ["node", "scripts/p0-6-g44-local-release-cert.mjs", "--stdout-only"],
    dimension: "WIRED",
  },
  {
    id: "C00-environment-freeze-inventory",
    cert: "C00",
    cmd: ["node", "scripts/p0-6-c00-environment-freeze.mjs"],
    dimension: "DEFINED",
  },
  {
    id: "C11-deploy-readiness",
    cert: "C11",
    cmd: ["node", "scripts/p0-6-deploy-readiness.mjs"],
    dimension: "WIRED",
  },
  {
    id: "C11-preview-deploy-plan",
    cert: "C11",
    cmd: ["node", "scripts/p0-6-preview-deploy-plan.mjs"],
    dimension: "WIRED",
  },
  {
    id: "C00-capture-revisions",
    cert: "C00",
    cmd: [
      "node",
      "scripts/p0-6-capture-revisions.mjs",
      "--from-json",
      "docs/evidence/2026-10-03/p0-6-runtime-revisions-live.json",
      "--verify",
    ],
    dimension: "RUNTIME OBSERVED",
  },
  {
    id: "C12-architecture-boundaries",
    cert: "C12",
    cmd: ["node", "scripts/validate/check-architecture-boundaries.mjs", "--strict"],
    dimension: "WIRED",
    note: "R18 canon terminology + MCP count aligned on current branch (G46 → Partial)",
  },
];

const LIVE_ONLY = [
  "C00",
  "C01",
  "C02",
  "C03",
  "C04",
  "C05",
  "C06",
  "C07",
  "C08",
  "C09",
  "C10",
  "C13",
  "C14",
];

const results = [];
let localPass = 0;
let localFail = 0;
let localKnownFail = 0;

for (const gate of LOCAL_GATES) {
  const r = run(gate.cmd[0], gate.cmd.slice(1), { allowFail: gate.allowFail });
  const status = r.ok ? "PASS" : gate.allowFail ? "KNOWN_FAIL" : "FAIL";
  if (status === "PASS") localPass++;
  else if (status === "KNOWN_FAIL") localKnownFail++;
  else localFail++;
  results.push({
    id: gate.id,
    cert: gate.cert,
    dimension: gate.dimension,
    status,
    note: gate.note ?? null,
    tail: r.out.split("\n").slice(-3).join("\n"),
  });
}

const freezePath = join(root, "docs/evidence/2026-10-02/P0-6-PREFLIGHT-FREEZE.yaml");
const freeze = readFileSync(freezePath, "utf8");
const preflightReady = !/:\snull\s*#/.test(freeze) && !/:\snull$/.test(freeze.split("\n").slice(5).join("\n"));

const report = {
  program: "P0.6-runtime-certification",
  release_sha: sha(),
  preflight_freeze_path: "docs/evidence/2026-10-02/P0-6-PREFLIGHT-FREEZE.yaml",
  preflight_populated: preflightReady,
  local_gates: results,
  local_summary: { pass: localPass, known_fail: localKnownFail, fail: localFail },
  live_only_certifications: LIVE_ONLY,
  production_proven_blockers: [
    ...(results.some((r) => r.id === "C11-gateway-bindings-inventory" && r.status !== "PASS")
      ? ["Gateway service bindings incomplete (verify-gateway-bindings)"]
      : []),
    ...(!preflightReady ? ["Pre-flight freeze not populated — C01 cannot start"] : []),
    "Customer Zero tenant + authorized CRM/support/communication providers not frozen",
    "Live trace lineage C05–C08 not yet captured",
  ],
};

if (jsonOut) {
  console.log(JSON.stringify(report, null, 2));
} else {
  console.log("=== P0.6 Runtime Certification — local gate report ===");
  console.log(`release_sha: ${report.release_sha}`);
  console.log(`preflight_populated: ${report.preflight_populated}`);
  console.log("");
  for (const r of results) {
    console.log(`[${r.cert}] ${r.id}: ${r.status}${r.note ? ` (${r.note})` : ""}`);
  }
  console.log("");
  console.log(
    `LOCAL SUMMARY: ${localPass} pass, ${localKnownFail} known-fail (inventory/pre-existing), ${localFail} fail`
  );
  console.log("");
  console.log("LIVE-ONLY (require pre-flight freeze + Customer Zero):");
  console.log(LIVE_ONLY.join(", "));
  console.log("");
  console.log("PRODUCTION PROVEN blockers:");
  for (const b of report.production_proven_blockers) console.log(`  - ${b}`);
}

process.exit(localFail > 0 ? 1 : 0);
