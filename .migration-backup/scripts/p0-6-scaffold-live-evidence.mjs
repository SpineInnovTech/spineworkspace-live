#!/usr/bin/env node
/**
 * Scaffold redaction-first live trace evidence templates for P0.6 runtime proof.
 *
 * Does not perform live certification — creates operator fill targets only.
 *
 * Usage:
 *   node scripts/p0-6-scaffold-live-evidence.mjs
 *   node scripts/p0-6-scaffold-live-evidence.mjs --apply
 *   node scripts/p0-6-scaffold-live-evidence.mjs --json
 */
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const evidenceDir = join(root, "docs/evidence/2026-10-02");
const apply = process.argv.includes("--apply");
const jsonOut = process.argv.includes("--json");

function sha() {
  return execFileSync("git", ["rev-parse", "HEAD"], {
    cwd: root,
    encoding: "utf8",
  }).trim();
}

const templates = [
  {
    path: "docs/evidence/2026-10-02/c01-multi-source-trace-template.json",
    body: {
      certification: "C01",
      gap: "G21",
      status: "pending_live",
      release_sha: sha(),
      certification_branch: "cursor/p0-6-runtime-certification",
      preflight_freeze_sha: null,
      tenant_id: null,
      sources: {
        crm: {
          provider: null,
          connection_id: null,
          artifact_ref: null,
          ingested_at: null,
        },
        support: {
          provider: null,
          connection_id: null,
          artifact_ref: null,
          ingested_at: null,
        },
        communication: {
          provider: null,
          artifact_id: null,
          ingested_at: null,
        },
      },
      account_id: null,
      goal_chain: {
        objective_id: null,
        goal_id: null,
        kpi_id: null,
      },
      trace_lineage: {
        trace_id: null,
        correlation_id: null,
        work_id: null,
      },
      provenance: {
        freshness_observed: null,
        authorized_path: null,
        fixture_used: false,
      },
      operator_sign_off: {
        completed_at: null,
        notes: "Redaction-first — ids and outcomes only; no secret values or raw payloads.",
      },
    },
  },
  {
    path: "docs/evidence/2026-10-02/c10-host-install-trace-template.json",
    body: {
      certification: "C10",
      gap: "G42",
      status: "pending_live",
      release_sha: sha(),
      certification_branch: "cursor/p0-6-runtime-certification",
      host: {
        type: null,
        installation_id: null,
        oauth_posture: null,
      },
      work_id: null,
      tenant_id: null,
      host_web_identity_match: {
        host_work_id: null,
        web_work_id: null,
        continuity_thread_id: null,
        matched: null,
      },
      trace_lineage: {
        trace_id: null,
        capability_run_id: null,
      },
      negative_probe: {
        revoked_token_denied: null,
        evidence_ref: null,
      },
      operator_sign_off: {
        completed_at: null,
        notes: "Record external OAuth posture honestly (e.g. private_alpha_only).",
      },
    },
  },
  {
    path: "docs/evidence/2026-10-02/c14-renewal-risk-trace-template.json",
    body: {
      certification: "C14",
      status: "pending_live",
      release_sha: sha(),
      certification_branch: "cursor/p0-6-runtime-certification",
      tenant_id: null,
      work_id: null,
      renewal_risk_scenario: {
        objective_id: null,
        goal_id_before: null,
        goal_id_after: null,
        kpi_id: null,
        goal_change_observed_at: null,
      },
      surfaces: {
        host: { session_id: null, continuity_thread_id: null },
        web: { session_id: null, continuity_thread_id: null },
      },
      propagation: {
        twin_context_updated_without_synthetic_fixture: null,
        workbench_projection_refreshed: null,
        user_return_continuity_verified: null,
      },
      trace_lineage: {
        trace_id: null,
        correlation_id: null,
        execution_id: null,
        verification_id: null,
      },
      operator_sign_off: {
        completed_at: null,
        notes: "Full C05–C08 lineage must attach before PRODUCTION PROVEN.",
      },
    },
  },
];

const actions = [];
for (const template of templates) {
  const abs = join(root, template.path);
  const exists = existsSync(abs);
  actions.push({
    path: template.path,
    exists,
    action: exists ? "skip" : apply ? "write" : "pending",
  });
  if (!exists && apply) {
    mkdirSync(evidenceDir, { recursive: true });
    writeFileSync(abs, `${JSON.stringify(template.body, null, 2)}\n`, "utf8");
  }
}

const report = {
  program: "P0.6-scaffold-live-evidence",
  release_sha: sha(),
  apply,
  templates: actions,
  boundary: "Templates are not PRODUCTION PROVEN — operator copies to timestamped files after live traces.",
};

if (jsonOut) {
  console.log(JSON.stringify(report, null, 2));
} else {
  console.log("=== P0.6 live evidence scaffold ===");
  for (const row of actions) {
    console.log(`[${row.action}] ${row.path}`);
  }
  if (!apply) {
    console.log("");
    console.log("Run with --apply to write missing templates.");
  }
}

process.exit(0);
