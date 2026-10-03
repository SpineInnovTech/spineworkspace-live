#!/usr/bin/env node
/**
 * Validate P0-6 pre-flight freeze before C01/C14 live certification.
 *
 * Usage:
 *   node scripts/p0-6-preflight-validate.mjs
 *   node scripts/p0-6-preflight-validate.mjs --json
 *   node scripts/p0-6-preflight-validate.mjs --guide
 */
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const jsonOut = process.argv.includes("--json");
const showGuide = process.argv.includes("--guide");
const freezePath = join(root, "docs/evidence/2026-10-02/P0-6-PREFLIGHT-FREEZE.yaml");

const REQUIRED_FIELDS = [
  "tenant",
  "workspace",
  "user",
  "role",
  "host.type",
  "host.installation_id",
  "crm.provider",
  "crm.connection_id",
  "support.provider",
  "support.connection_id",
  "communication.provider",
  "work.work_id",
  "goal.objective_id",
  "goal.goal_id",
  "goal.kpi_id",
  "runtime.gateway_revision",
  "runtime.continuity_revision",
  "trace_lineage_template.trace_id",
  "trace_lineage_template.work_id",
];

function parseSimpleYaml(content) {
  const values = {};
  const stack = [];
  for (const line of content.split("\n")) {
    if (!line.trim() || line.trim().startsWith("#")) continue;
    const indent = line.search(/\S/);
    const trimmed = line.trim();
    const match = trimmed.match(/^([a-z0-9_]+):\s*(.*)$/i);
    if (!match) continue;
    const [, key, raw] = match;
    while (stack.length > 0 && stack[stack.length - 1].indent >= indent) {
      stack.pop();
    }
    const path = [...stack.map((entry) => entry.key), key].join(".");
    let value = raw.split("#")[0].trim();
    if (value.startsWith('"') && value.endsWith('"')) value = value.slice(1, -1);
    if (value === "null" || value === "") value = null;
    values[path] = value;
    if (value === null && raw.trim() === "") {
      stack.push({ indent, key });
    }
  }
  return values;
}

const freeze = readFileSync(freezePath, "utf8");
const values = parseSimpleYaml(freeze);
const missing = REQUIRED_FIELDS.filter((field) => {
  const value = values[field];
  return value === null || value === undefined || value === "";
});

const report = {
  freeze_path: "docs/evidence/2026-10-02/P0-6-PREFLIGHT-FREEZE.yaml",
  populated: missing.length === 0,
  required_fields: REQUIRED_FIELDS.length,
  missing_fields: missing,
  release_sha: values.release_sha ?? null,
  certification_branch: values.certification_branch ?? null,
};

if (jsonOut) {
  console.log(JSON.stringify(report, null, 2));
} else {
  console.log("=== P0.6 Pre-flight freeze validation ===");
  console.log(`populated: ${report.populated}`);
  if (missing.length > 0) {
    console.log("missing:");
    for (const field of missing) console.log(`  - ${field}`);
    console.log("");
    console.log("Field guide: node scripts/p0-6-preflight-field-guide.mjs --missing-only");
  } else {
    console.log("all required fields present");
  }
}

if (showGuide && missing.length > 0) {
  execFileSync("node", ["scripts/p0-6-preflight-field-guide.mjs", "--missing-only"], {
    cwd: root,
    stdio: "inherit",
  });
}

process.exit(report.populated ? 0 : 2);
