#!/usr/bin/env node
/**
 * Build an operator template for P0.6 pre-flight freeze fields from registry + D1 hints.
 *
 * Does NOT write the freeze — emits a JSON template for One Access confirmation.
 *
 * Usage:
 *   node scripts/p0-6-ecosystem-freeze-candidates.mjs
 *   node scripts/p0-6-ecosystem-freeze-candidates.mjs --json
 *   node scripts/p0-6-ecosystem-freeze-candidates.mjs --write-template docs/evidence/2026-10-03/p0-6-preflight-freeze-operator-template.json
 */
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const jsonOut = process.argv.includes("--json");
const writeIdx = process.argv.indexOf("--write-template");
const writePath =
  writeIdx >= 0 ? process.argv[writeIdx + 1] : null;
const fromD1Idx = process.argv.indexOf("--from-d1-json");
const fromD1Path =
  fromD1Idx >= 0
    ? process.argv[fromD1Idx + 1]
    : join(root, "docs/evidence/2026-10-03/p0-6-d1-freeze-candidates.json");

function runJson(script, args) {
  try {
    const out = execFileSync("node", [script, ...args], {
      cwd: root,
      encoding: "utf8",
    });
    return JSON.parse(out);
  } catch (e) {
    const out = e.stdout?.trim();
    if (out) return JSON.parse(out);
    throw e;
  }
}

const hints = runJson("scripts/p0-6-preflight-hints.mjs", ["--summary", "--json"]);
let d1 = null;
try {
  d1 = runJson("scripts/p0-6-d1-freeze-candidates.mjs", [
    "--from-json",
    fromD1Path,
    "--json",
  ]);
} catch {
  d1 = null;
}

function registryCandidates(rows) {
  return (rows ?? []).map((row) => ({
    provider: row.provider,
    connection_id_candidates: row.connection_id_candidates ?? [],
    confidence: row.confidence ?? "registry_hint_only",
    profile_state: row.profile_state ?? null,
  }));
}

const template = {
  schema: "p0-6-preflight-freeze-operator-v1",
  tenant: "iw-customer-zero",
  confirmed_by_one_access: false,
  confirmed_at: null,
  confirmed_by: null,
  instructions: [
    "Complete only after One Access confirms authorized bindings for this tenant.",
    "Set field values below, then set confirmed_by_one_access=true.",
    "Apply: node scripts/p0-6-preflight-apply.mjs --from <this-file> --confirm-one-access",
    "Validate: node scripts/p0-6-preflight-validate.mjs",
  ],
  fields: {
    workspace: {
      value: null,
      observational_candidates: d1?.candidates?.workspace?.values ?? [],
      source: "one_access",
    },
    user: {
      value: null,
      observational_candidates: d1?.candidates?.user?.values ?? [],
      source: "one_access",
    },
    role: {
      value: null,
      source: "one_access",
    },
    "host.type": {
      value: null,
      source: "one_access",
    },
    "host.installation_id": {
      value: null,
      source: "one_access",
    },
    "crm.provider": {
      value: null,
      registry_candidates: registryCandidates(hints.summary?.crm),
      source: "one_access",
    },
    "crm.connection_id": {
      value: null,
      registry_candidates: registryCandidates(hints.summary?.crm),
      source: "one_access",
    },
    "support.provider": {
      value: null,
      registry_candidates: registryCandidates(hints.summary?.support),
      source: "one_access",
    },
    "support.connection_id": {
      value: null,
      registry_candidates: registryCandidates(hints.summary?.support),
      source: "one_access",
    },
    "communication.provider": {
      value: null,
      registry_candidates: registryCandidates(hints.summary?.communication),
      source: "one_access",
    },
    "communication.artifact_id": {
      value: null,
      source: "one_access",
    },
    "work.work_id": {
      value: null,
      source: "live_trace",
    },
    "goal.objective_id": {
      value: null,
      source: "live_trace",
    },
    "goal.goal_id": {
      value: null,
      source: "live_trace",
    },
    "goal.kpi_id": {
      value: null,
      source: "live_trace",
    },
    "trace_lineage_template.trace_id": {
      value: null,
      source: "live_trace",
    },
    "trace_lineage_template.work_id": {
      value: null,
      source: "live_trace",
    },
  },
  boundary:
    "Registry candidates are hints only (often host-scoped, status unknown). Do not certify until One Access confirms.",
};

if (writePath) {
  const abs = writePath.startsWith("/") ? writePath : join(root, writePath);
  writeFileSync(abs, `${JSON.stringify(template, null, 2)}\n`, "utf8");
  console.log(`Wrote ${abs}`);
}

if (jsonOut) {
  console.log(JSON.stringify(template, null, 2));
} else if (!writePath) {
  console.log("=== P0.6 ecosystem freeze candidates (operator template) ===");
  console.log(`tenant: ${template.tenant}`);
  console.log(`confirmed_by_one_access: ${template.confirmed_by_one_access}`);
  console.log("");
  for (const [field, meta] of Object.entries(template.fields)) {
    const cands =
      meta.observational_candidates?.length
        ? meta.observational_candidates.join(", ")
        : meta.registry_candidates?.length
          ? meta.registry_candidates
              .map(
                (r) =>
                  `${r.provider}[${(r.connection_id_candidates ?? []).join("|") || "no-id"}]`
              )
              .join("; ")
          : "(none)";
    console.log(`  ${field}: ${cands}`);
  }
  console.log("");
  console.log(`boundary: ${template.boundary}`);
}

process.exit(0);
