#!/usr/bin/env node
/**
 * Stage Cap-First live-trace drafts from promoted freeze template.
 *
 * Prefills host/support/communication (and CRM when present) into draft
 * evidence under docs/evidence/2026-10-03/. Does NOT mark PRODUCTION PROVEN.
 * Does NOT invent IW Nango connection ids.
 *
 * Usage:
 *   node scripts/p0-6-stage-live-trace-drafts.mjs
 *   node scripts/p0-6-stage-live-trace-drafts.mjs --write
 *   node scripts/p0-6-stage-live-trace-drafts.mjs --json
 */
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const jsonOut = process.argv.includes("--json");
const doWrite = process.argv.includes("--write");
const freezePath = join(
  root,
  "docs/evidence/2026-10-03/p0-6-preflight-freeze-operator-template.json"
);
const outDir = join(root, "docs/evidence/2026-10-03");

function sha() {
  return execFileSync("git", ["rev-parse", "HEAD"], {
    cwd: root,
    encoding: "utf8",
  }).trim();
}

function fieldValue(fields, key) {
  const e = fields?.[key];
  if (!e || typeof e !== "object") return null;
  return e.value ?? e.proposed_value ?? null;
}

if (!existsSync(freezePath)) {
  console.error("missing freeze template");
  process.exit(2);
}

const tpl = JSON.parse(readFileSync(freezePath, "utf8"));
const fields = tpl.fields ?? {};
const crmProvider = fieldValue(fields, "crm.provider");
const crmConn = fieldValue(fields, "crm.connection_id");
const supportProvider = fieldValue(fields, "support.provider");
const supportConn = fieldValue(fields, "support.connection_id");
const commProvider = fieldValue(fields, "communication.provider");
const commArtifact = fieldValue(fields, "communication.artifact_id");
const hostType = fieldValue(fields, "host.type");
const hostInstall = fieldValue(fields, "host.installation_id");

const drafts = {
  "p0-6-c01-live-trace-draft.json": {
    certification: "C01",
    gap: "G21",
    status: crmProvider && crmConn ? "ready_for_live_ingest" : "blocked_crm_plane",
    ownership_model: "discover-host-and-managed-only",
    release_sha: sha(),
    certification_branch: "cursor/p0-6-context-fetch-v2-6413",
    tenant_id: "iw-customer-zero",
    confirmed_by_one_access: tpl.confirmed_by_one_access === true,
    sources: {
      crm: {
        provider: crmProvider,
        connection_id: crmConn,
        ownership: crmProvider ? "managed" : null,
        artifact_ref: null,
        ingested_at: null,
        blocker: crmProvider
          ? null
          : "Complete managed Composio Pipedrive/HubSpot OAuth or Devin host Pipedrive re-auth — do not open IW Nango",
      },
      support: {
        provider: supportProvider,
        connection_id: supportConn,
        ownership: "managed",
        artifact_ref: null,
        ingested_at: null,
      },
      communication: {
        provider: commProvider,
        artifact_id: commArtifact,
        ownership: "host",
        ingested_at: null,
      },
    },
    provenance: {
      fixture_used: false,
      authorized_path: "host|managed",
      capability_first: true,
    },
    operator_sign_off: {
      completed_at: null,
      notes: "Draft only — PRODUCTION PROVEN requires live ingest + record-live-trace.",
    },
  },
  "p0-6-c10-live-trace-draft.json": {
    certification: "C10",
    gap: "G42",
    status: hostType && hostInstall ? "ready_for_host_web_identity" : "blocked_host_freeze",
    ownership_model: "discover-host-and-managed-only",
    release_sha: sha(),
    certification_branch: "cursor/p0-6-context-fetch-v2-6413",
    tenant_id: "iw-customer-zero",
    confirmed_by_one_access: tpl.confirmed_by_one_access === true,
    host: {
      type: hostType,
      installation_id: hostInstall,
      oauth_posture: "host_estate_discovered",
    },
    work_id: null,
    host_web_identity_match: {
      host_work_id: null,
      web_work_id: null,
      continuity_thread_id: null,
      matched: null,
    },
    operator_sign_off: {
      completed_at: null,
      notes: "Draft — live host↔web Work identity match still required for G42 close.",
    },
  },
  "p0-6-c14-live-trace-draft.json": {
    certification: "C14",
    status:
      crmProvider && supportProvider && commProvider
        ? "ready_for_goal_change_loop"
        : "blocked_on_crm_or_one_access",
    ownership_model: "discover-host-and-managed-only",
    release_sha: sha(),
    certification_branch: "cursor/p0-6-context-fetch-v2-6413",
    tenant_id: "iw-customer-zero",
    confirmed_by_one_access: tpl.confirmed_by_one_access === true,
    plane: {
      crm: crmProvider ? "managed" : null,
      support: supportProvider ? "managed" : null,
      communication: commProvider ? "host" : null,
    },
    renewal_risk_scenario: {
      objective_id: null,
      goal_id_before: null,
      goal_id_after: null,
      kpi_id: null,
    },
    propagation: {
      twin_context_updated_without_synthetic_fixture: null,
      workbench_projection_refreshed: null,
      user_return_continuity_verified: null,
    },
    operator_sign_off: {
      completed_at: null,
      notes: "Draft — C14 PRODUCTION PROVEN requires live goal-change loop after C01/C10.",
    },
  },
};

const written = [];
if (doWrite) {
  mkdirSync(outDir, { recursive: true });
  for (const [name, body] of Object.entries(drafts)) {
    const abs = join(outDir, name);
    writeFileSync(abs, `${JSON.stringify(body, null, 2)}\n`);
    written.push(`docs/evidence/2026-10-03/${name}`);
  }
}

const report = {
  program: "P0.6-stage-live-trace-drafts",
  ownership_model: "discover-host-and-managed-only",
  write: doWrite,
  written,
  staged: {
    crm_ready: Boolean(crmProvider && crmConn),
    support_ready: Boolean(supportProvider && supportConn),
    communication_ready: Boolean(commProvider && commArtifact),
    host_ready: Boolean(hostType && hostInstall),
    one_access_confirmed: tpl.confirmed_by_one_access === true,
  },
  boundary:
    "Drafts are not PRODUCTION PROVEN. Fixtures forbidden. No IW Nango silos.",
};

const evidencePath = join(outDir, "p0-6-stage-live-trace-drafts.json");
writeFileSync(evidencePath, `${JSON.stringify(report, null, 2)}\n`);

if (jsonOut) {
  console.log(JSON.stringify(report, null, 2));
} else {
  console.log("=== P0.6 stage live trace drafts ===");
  console.log(`crm_ready: ${report.staged.crm_ready}`);
  console.log(`support_ready: ${report.staged.support_ready}`);
  console.log(`communication_ready: ${report.staged.communication_ready}`);
  console.log(`host_ready: ${report.staged.host_ready}`);
  console.log(`one_access: ${report.staged.one_access_confirmed}`);
  if (doWrite) {
    for (const p of written) console.log(`  wrote ${p}`);
  }
}

process.exit(report.staged.crm_ready ? 0 : 2);
