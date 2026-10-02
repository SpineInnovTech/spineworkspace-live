#!/usr/bin/env node
/**
 * Scaffold non-vendor P0.6 pre-flight freeze fields from canonical repo sources.
 *
 * Populates ONLY fields that do not invent provider names:
 *   - release_sha (git HEAD)
 *   - certification_branch
 *   - tenant (canonical Customer Zero id)
 *
 * CRM, support, communication, host, and trace lineage remain null until
 * resolved from One Access by the operator.
 *
 * Usage:
 *   node scripts/p0-6-preflight-scaffold.mjs          # print planned values
 *   node scripts/p0-6-preflight-scaffold.mjs --apply  # write yaml (non-vendor fields only)
 */
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const freezePath = join(root, "docs/evidence/2026-10-02/P0-6-PREFLIGHT-FREEZE.yaml");
const apply = process.argv.includes("--apply");

const releaseSha = execFileSync("git", ["rev-parse", "HEAD"], {
  cwd: root,
  encoding: "utf8",
}).trim();

const scaffold = {
  release_sha: releaseSha,
  certification_branch: "cursor/p0-6-runtime-certification",
  tenant: "iw-customer-zero",
};

function patchYamlField(content, field, value) {
  const re = new RegExp(`^(${field}:\\s*).*$`, "m");
  if (!re.test(content)) {
    throw new Error(`field not found in freeze yaml: ${field}`);
  }
  return content.replace(re, `$1${value}`);
}

let freeze = readFileSync(freezePath, "utf8");
const planned = [];

for (const [field, value] of Object.entries(scaffold)) {
  const currentMatch = freeze.match(new RegExp(`^${field}:\\s*(.+)$`, "m"));
  const current = currentMatch?.[1]?.trim().replace(/\s+#.*$/, "") ?? null;
  const isNull = !current || current === "null";
  if (isNull || field === "release_sha") {
    planned.push({ field, from: current ?? "null", to: value });
    if (apply) {
      freeze = patchYamlField(freeze, field, value);
    }
  }
}

console.log("=== P0.6 pre-flight scaffold (non-vendor fields only) ===");
for (const row of planned) {
  console.log(`${row.field}: ${row.from} -> ${row.to}`);
}
if (planned.length === 0) {
  console.log("(no changes — vendor-bound fields still require One Access)");
}

console.log("");
console.log("Operator must still populate from One Access:");
console.log("  workspace, user, role, host.*, crm.*, support.*, communication.*, work.*, goal.*, runtime.*, trace_lineage_template.*");
console.log("");
console.log("Registry hints (do not auto-apply): node scripts/p0-6-preflight-hints.mjs");

if (apply && planned.length > 0) {
  writeFileSync(freezePath, freeze, "utf8");
  console.log(`\nWrote ${freezePath}`);
}

process.exit(0);
