#!/usr/bin/env node
/**
 * Apply operator-confirmed P0.6 pre-flight freeze fields from JSON template.
 *
 * Requires explicit One Access confirmation flag — never auto-applies registry hints.
 *
 * Usage:
 *   node scripts/p0-6-preflight-apply.mjs --from docs/evidence/.../template.json --confirm-one-access
 *   node scripts/p0-6-preflight-apply.mjs --from ... --confirm-one-access --dry-run
 */
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const defaultFreezePath = join(root, "docs/evidence/2026-10-02/P0-6-PREFLIGHT-FREEZE.yaml");

const fromIdx = process.argv.indexOf("--from");
const fromPath = fromIdx >= 0 ? process.argv[fromIdx + 1] : null;
const freezeIdx = process.argv.indexOf("--freeze");
const freezePath =
  freezeIdx >= 0
    ? process.argv[freezeIdx + 1].startsWith("/")
      ? process.argv[freezeIdx + 1]
      : join(root, process.argv[freezeIdx + 1])
    : defaultFreezePath;
const confirm = process.argv.includes("--confirm-one-access");
const dryRun = process.argv.includes("--dry-run");

if (!fromPath) {
  console.error("Usage: node scripts/p0-6-preflight-apply.mjs --from <json> --confirm-one-access");
  process.exit(2);
}
if (!confirm) {
  console.error("Refusing to apply without --confirm-one-access");
  process.exit(2);
}

const absFrom = fromPath.startsWith("/") ? fromPath : join(root, fromPath);
const payload = JSON.parse(readFileSync(absFrom, "utf8"));

if (payload.confirmed_by_one_access !== true) {
  console.error("JSON must set confirmed_by_one_access: true after operator verification");
  process.exit(2);
}

const APPLY_FIELDS = [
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
  "communication.artifact_id",
  "work.work_id",
  "work.continuity_run_id",
  "work.continuity_thread_id",
  "goal.objective_id",
  "goal.goal_id",
  "goal.kpi_id",
  "trace_lineage_template.tenant_id",
  "trace_lineage_template.workspace_id",
  "trace_lineage_template.user_id",
  "trace_lineage_template.work_id",
  "trace_lineage_template.trace_id",
  "trace_lineage_template.correlation_id",
  "trace_lineage_template.causation_id",
  "trace_lineage_template.capability_run_id",
  "trace_lineage_template.approval_id",
  "trace_lineage_template.delegation_id",
  "trace_lineage_template.execution_id",
  "trace_lineage_template.outcome_event_id",
  "trace_lineage_template.verification_id",
  "trace_lineage_template.reconciliation_id",
  "trace_lineage_template.continuity_run_id",
];

function getFieldValue(payloadFields, path) {
  const entry = payloadFields?.[path];
  if (entry == null) return undefined;
  if (typeof entry === "object" && "value" in entry) return entry.value;
  return entry;
}

/** Replace a scalar YAML line, stripping any trailing inline comment. */
function replaceScalarLine(content, keyPattern, value) {
  const str = String(value);
  return content.replace(
    new RegExp(`^(${keyPattern}:\\s*)(?:null|[^\\n#]+)(?:\\s*#.*)?$`, "m"),
    `$1${str}`
  );
}

function patchYaml(content, path, value) {
  if (value === null || value === undefined || value === "") return content;
  const str = String(value);
  if (path === "workspace") {
    return replaceScalarLine(content, "workspace", str);
  }
  if (path === "user") {
    return replaceScalarLine(content, "user", str);
  }
  if (path === "role") {
    return replaceScalarLine(content, "role", str);
  }
  if (path === "host.type") {
    return content.replace(/^(\s*type:\s*).+$/m, `$1${str}`);
  }
  if (path === "host.installation_id") {
    return content.replace(/^(\s*installation_id:\s*).+$/m, `$1${str}`);
  }
  if (path === "crm.provider") {
    return content.replace(/(\ncrm:\n\s*provider:\s*).+$/m, `$1${str}`);
  }
  if (path === "crm.connection_id") {
    return content.replace(
      /(\ncrm:\n\s*provider:[^\n]*\n\s*connection_id:\s*).+$/m,
      `$1${str}`
    );
  }
  if (path === "support.provider") {
    return content.replace(/(\nsupport:\n\s*provider:\s*).+$/m, `$1${str}`);
  }
  if (path === "support.connection_id") {
    return content.replace(
      /(\nsupport:\n\s*provider:[^\n]*\n\s*connection_id:\s*).+$/m,
      `$1${str}`
    );
  }
  if (path === "communication.provider") {
    return content.replace(/(\ncommunication:\n\s*provider:\s*).+$/m, `$1${str}`);
  }
  if (path === "communication.artifact_id") {
    return content.replace(
      /(\ncommunication:\n\s*provider:[^\n]*\n\s*artifact_id:\s*).+$/m,
      `$1${str}`
    );
  }
  if (path === "work.work_id") {
    return content.replace(/(\nwork:\n\s*work_id:\s*).+$/m, `$1${str}`);
  }
  if (path === "work.continuity_run_id") {
    return content.replace(/(\nwork:\n(?:\s*[^\n]+\n)*?\s*continuity_run_id:\s*).+$/m, `$1${str}`);
  }
  if (path === "work.continuity_thread_id") {
    return content.replace(
      /(\nwork:\n(?:\s*[^\n]+\n)*?\s*continuity_thread_id:\s*).+$/m,
      `$1${str}`
    );
  }
  if (path === "goal.objective_id") {
    return content.replace(/(\ngoal:\n\s*objective_id:\s*).+$/m, `$1${str}`);
  }
  if (path === "goal.goal_id") {
    return content.replace(/(\ngoal:\n(?:\s*[^\n]+\n)*?\s*goal_id:\s*).+$/m, `$1${str}`);
  }
  if (path === "goal.kpi_id") {
    return content.replace(/(\ngoal:\n(?:\s*[^\n]+\n)*?\s*kpi_id:\s*).+$/m, `$1${str}`);
  }
  if (path.startsWith("trace_lineage_template.")) {
    const key = path.split(".")[1];
    return content.replace(
      new RegExp(
        `(\\ntrace_lineage_template:\\n(?:\\s*[^\\n]+\\n)*?\\s*${key}:\\s*).+$`,
        "m"
      ),
      `$1${str}`
    );
  }
  throw new Error(`unsupported freeze field path: ${path}`);
}

let freeze = readFileSync(freezePath, "utf8");
const applied = [];
const skipped = [];

for (const path of APPLY_FIELDS) {
  const value = getFieldValue(payload.fields, path);
  if (value === null || value === undefined || value === "") {
    skipped.push(path);
    continue;
  }
  const next = patchYaml(freeze, path, value);
  if (next === freeze) {
    throw new Error(`failed to patch freeze field: ${path}`);
  }
  freeze = next;
  applied.push({ path, value });
}

console.log("=== P0.6 pre-flight apply (operator-confirmed) ===");
console.log(`source: ${fromPath}`);
console.log(`dry_run: ${dryRun}`);
for (const row of applied) {
  console.log(`  applied ${row.path}: ${row.value}`);
}
if (skipped.length > 0) {
  console.log(`skipped (null/empty): ${skipped.join(", ")}`);
}

if (dryRun) {
  console.log(`\nDry-run: no write to ${freezePath}`);
} else {
  writeFileSync(freezePath, freeze, "utf8");
  console.log(`\nWrote ${freezePath}`);
}

process.exit(0);
