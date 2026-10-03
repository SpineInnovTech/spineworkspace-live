#!/usr/bin/env node
/**
 * Per-field resolution guide for P0.6 pre-flight freeze population.
 *
 * Does NOT write the freeze — operators confirm One Access bindings first.
 *
 * Usage:
 *   node scripts/p0-6-preflight-field-guide.mjs
 *   node scripts/p0-6-preflight-field-guide.mjs --json
 *   node scripts/p0-6-preflight-field-guide.mjs --missing-only
 */
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const jsonOut = process.argv.includes("--json");
const missingOnly = process.argv.includes("--missing-only");
const freezePath = join(root, "docs/evidence/2026-10-02/P0-6-PREFLIGHT-FREEZE.yaml");

const FIELD_GUIDE = {
  tenant: {
    source: "canonical",
    resolution: "Use iw-customer-zero (set by p0-6-preflight-scaffold.mjs --apply)",
  },
  workspace: {
    source: "one_access",
    resolution:
      "Customer Zero workspace id from One Access / gateway JWT claims (D1 candidate: node scripts/p0-6-d1-freeze-candidates.mjs)",
  },
  user: {
    source: "one_access",
    resolution:
      "Release certification user principal id (One Access subject; D1 candidate: p0-6-d1-freeze-candidates.mjs owner_actor_id)",
  },
  role: {
    source: "one_access",
    resolution: "Trusted role resolved by One Access for certification actor",
  },
  "host.type": {
    source: "one_access",
    resolution: "Approved host plane (e.g. ChatGPT) from host-controlled capability binding",
  },
  "host.installation_id": {
    source: "one_access",
    resolution: "Host installation id for the frozen host binding",
  },
  "crm.provider": {
    source: "hints",
    resolution: "Run p0-6-preflight-hints.mjs — eligible surface: apollo, pipedrive-openapi",
  },
  "crm.connection_id": {
    source: "hints",
    resolution:
      "auth_binding_id from hints for chosen crm.provider (One Access must confirm; absent from D1 until connected)",
  },
  "support.provider": {
    source: "one_access",
    resolution:
      "NOT on eligible MCP surface — confirm authorized support.ticket.read provider in One Access (registry: zendesk, intercom, hubspot; see hints for observed bindings)",
  },
  "support.connection_id": {
    source: "one_access",
    resolution: "auth_binding_id or Spine connection id for frozen support.provider",
  },
  "communication.provider": {
    source: "hints",
    resolution: "Run p0-6-preflight-hints.mjs — eligible: gmail, google-calendar",
  },
  "work.work_id": {
    source: "live_trace",
    resolution: "Create renewal-risk Work item during C14 setup; record durable work_id",
  },
  "goal.objective_id": {
    source: "live_trace",
    resolution: "Persisted tenant objective id for renewal-risk scenario",
  },
  "goal.goal_id": {
    source: "live_trace",
    resolution: "Goal id linked to frozen objective (goal change propagation proof)",
  },
  "goal.kpi_id": {
    source: "live_trace",
    resolution: "KPI id evaluated for renewal-risk attention chain",
  },
  "runtime.gateway_revision": {
    source: "wrangler",
    resolution: "node scripts/p0-6-capture-revisions.mjs --apply (after deploy)",
  },
  "runtime.continuity_revision": {
    source: "wrangler",
    resolution: "node scripts/p0-6-capture-revisions.mjs --apply (after continuity deploy)",
  },
  "trace_lineage_template.trace_id": {
    source: "live_trace",
    resolution: "Root trace_id from first C01 multi-source ingest (C05 lineage anchor)",
  },
  "trace_lineage_template.work_id": {
    source: "live_trace",
    resolution: "Same as work.work_id — lineage template work anchor",
  },
};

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
const hintsJson = execFileSync("node", ["scripts/p0-6-preflight-hints.mjs", "--json"], {
  cwd: root,
  encoding: "utf8",
});
const hints = JSON.parse(hintsJson);

const fields = Object.keys(FIELD_GUIDE).map((field) => {
  const value = values[field];
  const populated = value !== null && value !== undefined && value !== "";
  const guide = FIELD_GUIDE[field];
  const entry = {
    field,
    populated,
    current: populated ? value : null,
    source: guide.source,
    resolution: guide.resolution,
  };

  if (field === "crm.provider" && hints.suggested_freeze_mapping?.crm?.length) {
    entry.hint_candidates = hints.suggested_freeze_mapping.crm.map((r) => r.provider);
  }
  if (field === "crm.connection_id" && hints.suggested_freeze_mapping?.crm?.length) {
    entry.hint_candidates = hints.suggested_freeze_mapping.crm.flatMap(
      (r) => r.connection_id_candidates
    );
  }
  if (field === "communication.provider" && hints.suggested_freeze_mapping?.communication?.length) {
    entry.hint_candidates = hints.suggested_freeze_mapping.communication.map((r) => r.provider);
  }
  if (field === "support.provider" && hints.suggested_freeze_mapping?.support?.length) {
    entry.hint_candidates = hints.suggested_freeze_mapping.support.map((r) => r.provider);
  }
  if (field === "support.connection_id" && hints.suggested_freeze_mapping?.support?.length) {
    entry.hint_candidates = hints.suggested_freeze_mapping.support.flatMap(
      (r) => r.connection_id_candidates
    );
  }

  return entry;
});

const missing = fields.filter((f) => !f.populated);
const report = {
  freeze_path: "docs/evidence/2026-10-02/P0-6-PREFLIGHT-FREEZE.yaml",
  release_sha: values.release_sha ?? null,
  populated: missing.length === 0,
  missing_count: missing.length,
  fields: missingOnly ? missing : fields,
  next_commands: [
    "node scripts/p0-6-preflight-blockers.mjs",
    "node scripts/p0-6-preflight-scaffold.mjs --apply",
    "node scripts/p0-6-preflight-hints.mjs --summary",
    "node scripts/p0-6-preflight-field-guide.mjs --missing-only",
    "node scripts/p0-6-preflight-validate.mjs",
  ],
};

if (jsonOut) {
  console.log(JSON.stringify(report, null, 2));
} else {
  console.log("=== P0.6 pre-flight field guide ===");
  console.log(`release_sha: ${report.release_sha}`);
  console.log(`missing: ${report.missing_count} / ${fields.length}`);
  console.log("");
  for (const row of report.fields) {
    const mark = row.populated ? "[ok]" : "[  ]";
    console.log(`${mark} ${row.field}`);
    if (!row.populated) {
      console.log(`     source: ${row.source}`);
      console.log(`     ${row.resolution}`);
      if (row.hint_candidates?.length) {
        console.log(`     candidates: ${row.hint_candidates.join(", ")}`);
      }
    }
  }
}

process.exit(report.populated ? 0 : 2);
