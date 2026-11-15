#!/usr/bin/env node
// Phase 1 — one reproducible local verification command.
//
//   pnpm local:verify          # all stages
//   pnpm local:verify --fast   # toolchain + install + env + static gates only
//
// Every stage runs existing repository checks; this script only orchestrates
// them and writes a machine-readable report to
// docs/local-verification/local-verify-report.json.
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

const root = new URL("../../", import.meta.url).pathname;
const fast = process.argv.includes("--fast");
const sourceSha = spawnSync("git", ["rev-parse", "HEAD"], { cwd: root, encoding: "utf8" }).stdout?.trim() ?? "unknown";
const runId = `${new Date().toISOString().replace(/[:.]/g, "-")}-${sourceSha.slice(0, 8)}`;
const reportDir = join(root, "docs/local-verification/reports");
const reportPath = join(reportDir, `${runId}.json`);
const latestPath = join(root, "docs/local-verification/local-verify-report.json");

const MANDATORY_V1 = [
  "@spineworkspace/web",
  "@spineworkspace/gateway",
  "@spineworkspace/mcp-connector",
  "@spineworkspace/tenants",
  "@spineworkspace/schema-ai",
  "@spineworkspace/govern",
  "@spineworkspace/twin-orchestrator",
  "@spineworkspace/billing",
  "spineworkspace-admin-service",
  "@spineworkspace/service-projection",
  "@spineworkspace/workbench-edge",
  "@spineworkspace/intelligence",
  "@spineworkspace/pipeline",
  "@spineworkspace/knowledge",
  "@spineworkspace/service-context",
  "@spineworkspace/continuity",
  "@spineworkspace/core-engine",
  "@spineworkspace/service-capability",
  "@spineworkspace/signals",
  "@spineworkspace/memory",
  "@spineworkspace/config-fabric",
  "@spineworkspace/workbench-config",
  "@spineworkspace/capability",
];

const results = [];
const run = (stage, name, command, args, { blocking = true } = {}) => {
  const started = Date.now();
  const result = spawnSync(command, args, { cwd: root, encoding: "utf8", shell: false, env: process.env });
  const status = result.status === 0 ? "pass" : "fail";
  results.push({
    stage,
    name,
    command: [command, ...args].join(" "),
    blocking,
    status,
    exitCode: result.status,
    durationMs: Date.now() - started,
    tail: (result.stderr || result.stdout || "").split("\n").filter(Boolean).slice(-8),
  });
  const mark = status === "pass" ? "PASS" : blocking ? "FAIL" : "WARN";
  console.log(`[${mark}] ${stage} / ${name} (${Date.now() - started}ms)`);
  return status === "pass";
};

// Stage 0 — toolchain
const pkg = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
const nodeMajor = Number(process.versions.node.split(".")[0]);
results.push({
  stage: "toolchain",
  name: "node-version",
  blocking: true,
  status: nodeMajor >= 22 ? "pass" : "fail",
  detail: `node ${process.versions.node} (CI uses 22.x)`,
});
console.log(`[${nodeMajor >= 22 ? "PASS" : "FAIL"}] toolchain / node-version (${process.versions.node})`);
const pnpm = spawnSync("pnpm", ["--version"], { encoding: "utf8" });
const wantPnpm = pkg.packageManager?.split("@")[1];
results.push({
  stage: "toolchain",
  name: "pnpm-version",
  blocking: true,
  status: pnpm.stdout?.trim() === wantPnpm ? "pass" : "fail",
  detail: `pnpm ${pnpm.stdout?.trim()} vs packageManager ${wantPnpm}`,
});
console.log(`[${pnpm.stdout?.trim() === wantPnpm ? "PASS" : "FAIL"}] toolchain / pnpm-version (${pnpm.stdout?.trim()})`);

// Stage 1 — install state
if (!existsSync(join(root, "node_modules"))) {
  run("install", "pnpm install --frozen-lockfile", "pnpm", ["install", "--frozen-lockfile"]);
} else {
  results.push({ stage: "install", name: "node_modules", blocking: true, status: "pass", detail: "present" });
  console.log("[PASS] install / node_modules");
}

// Stage 2 — environment: validate required variable NAMES only, never values.
const envFile = join(root, ".env.development.local");
const envNames = new Set();
if (existsSync(envFile)) {
  for (const line of readFileSync(envFile, "utf8").split("\n")) {
    const match = line.match(/^\s*([A-Z][A-Z0-9_]*)\s*=/);
    if (match) envNames.add(match[1]);
  }
}
for (const name of Object.keys(process.env)) {
  if (/^[A-Z][A-Z0-9_]*$/.test(name)) envNames.add(name);
}
const REQUIRED_ENV = ["NEXT_PUBLIC_NEON_AUTH_URL", "DATABASE_URL"];
const missingEnv = REQUIRED_ENV.filter((name) => !envNames.has(name));
results.push({
  stage: "env",
  name: "env-file",
  blocking: false,
  status: existsSync(envFile) ? "pass" : "fail",
  detail: existsSync(envFile) ? ".env.development.local present" : "no .env.development.local (frontend-only checks still run)",
});
results.push({
  stage: "env",
  name: "required-variable-names",
  blocking: false,
  status: missingEnv.length === 0 ? "pass" : "fail",
  detail: missingEnv.length === 0 ? `${REQUIRED_ENV.length} required names present` : `missing: ${missingEnv.join(", ")}`,
});
console.log(`[${existsSync(envFile) ? "PASS" : "WARN"}] env / env-file`);
console.log(`[${missingEnv.length === 0 ? "PASS" : "WARN"}] env / required-variable-names${missingEnv.length ? ` (missing: ${missingEnv.join(", ")})` : ""}`);

// Stage 3 — static gates (existing repo checks)
const staticGates = [
  ["check:deployment-policy"],
  ["check:external-hosting"],
  ["check:governed-url-literals"],
  ["check:infrastructure-config-fabric"],
  ["fabric:check"],
  ["check:architecture"],
];
for (const [script] of staticGates) {
  run("static-gates", script, "pnpm", ["run", script]);
}

// Stage 3b — contract parity guardrail (local == production contracts)
run("contract-parity", "api-service-contract-parity", "node", ["scripts/local-verify/parity-check.mjs"]);
run("contract-parity", "contract-inventory", "node", ["scripts/local-verify/contract-inventory.mjs"], { blocking: false });

if (!fast) {
  // Stage 4 — typecheck + build of mandatory V1 components
  const filters = MANDATORY_V1.flatMap((name) => ["--filter", name]);
  run("build", "typecheck mandatory V1", "pnpm", ["exec", "turbo", "typecheck", ...filters]);
  run("build", "build mandatory V1", "pnpm", ["exec", "turbo", "build", ...filters]);

  // Stage 5 — unit tests of mandatory V1 components that define them
  run("test", "test mandatory V1", "pnpm", ["exec", "turbo", "test", "--continue", ...filters], { blocking: false });
}

// Report — every run gets a unique file; latest.json is only a convenience copy.
mkdirSync(reportDir, { recursive: true });
const failed = results.filter((r) => r.status === "fail" && r.blocking);
const warned = results.filter((r) => r.status === "fail" && !r.blocking);
const report = {
  runId,
  sourceSha,
  generatedAt: new Date().toISOString(),
  mode: fast ? "fast" : "full",
  toolchain: { node: process.versions.node, ciNode: "22.x", nodeParity: process.versions.node.startsWith("22.") ? "exact" : "minimum-only" },
  totals: { pass: results.filter((r) => r.status === "pass").length, failed: failed.length, warnings: warned.length },
  results,
};
writeFileSync(reportPath, JSON.stringify(report, null, 2));
writeFileSync(latestPath, JSON.stringify(report, null, 2));
console.log(`\nReport: ${reportPath}`);
console.log(`Totals: ${results.length} checks, ${failed.length} blocking failures, ${warned.length} warnings`);
process.exit(failed.length > 0 ? 1 : 0);
