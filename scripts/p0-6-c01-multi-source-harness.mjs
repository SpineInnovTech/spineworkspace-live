#!/usr/bin/env node
/**
 * P0.6 C01 / G21 multi-source Business Context harness.
 *
 * Validates pre-flight freeze + local gates, surfaces Capability-First
 * host/managed proposals, then emits the live operator checklist for real
 * CRM + support + communication ingest (no fixtures, no IW OAuth silos).
 *
 * Usage:
 *   node scripts/p0-6-c01-multi-source-harness.mjs
 *   node scripts/p0-6-c01-multi-source-harness.mjs --json
 */
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildHostFreezeCandidates } from "./lib/p0-6-host-freeze-candidates.mjs";
import { evaluateAuthorizedSourcePlane } from "./lib/p0-6-authorized-source-plane.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const jsonOut = process.argv.includes("--json");

function run(cmd, args) {
  return execFileSync(cmd, args, { cwd: root, encoding: "utf8" }).trim();
}

function loadJson(rel) {
  const abs = join(root, rel);
  if (!existsSync(abs)) return null;
  try {
    return JSON.parse(readFileSync(abs, "utf8"));
  } catch {
    return null;
  }
}

let preflight;
try {
  preflight = JSON.parse(run("node", ["scripts/p0-6-preflight-validate.mjs", "--json"]));
} catch {
  preflight = { populated: false, missing_fields: ["preflight validation failed"] };
}

const freeze = readFileSync(
  join(root, "docs/evidence/2026-10-02/P0-6-PREFLIGHT-FREEZE.yaml"),
  "utf8"
);

function readField(path) {
  const re = new RegExp(`^${path.replace(/\./g, "\\.")}:\\s*(.+)$`, "m");
  const m = freeze.match(re);
  if (!m) return null;
  const v = m[1].split("#")[0].trim();
  return v === "null" || v === "" ? null : v;
}

const frozenProviders = {
  crm: readField("crm.provider"),
  crm_connection_id: readField("crm.connection_id"),
  support: readField("support.provider"),
  support_connection_id: readField("support.connection_id"),
  communication: readField("communication.provider"),
  communication_artifact_id: readField("communication.artifact_id"),
  tenant: readField("tenant"),
  work_id: readField("work.work_id"),
  goal_kpi_id: readField("goal.kpi_id"),
};

const hostEstate = loadJson("docs/evidence/2026-10-03/p0-6-host-estate-snapshot.json");
const managed = loadJson("docs/evidence/2026-10-03/p0-6-composio-connection-status.json");
const plane = evaluateAuthorizedSourcePlane({ host: hostEstate, managed });
const hostFreeze = buildHostFreezeCandidates({ host: hostEstate, managed });

const supportManagedActive = hostFreeze.support.managed_active ?? [];
const linearActive = supportManagedActive.find(
  (c) => c.provider === "linear" && (c.status === "active" || c.confidence === "managed_active")
);

const proposedBindings = {
  crm: {
    preferred: "host_reauth_then_freeze",
    host_authorized: hostFreeze.crm.authorized,
    host_pending_reauth: hostFreeze.crm.pending,
    managed_status: managed?.results?.pipedrive?.status ?? managed?.results?.hubspot?.status ?? null,
    managed_accounts: [
      ...(managed?.results?.pipedrive?.accounts ?? []),
      ...(managed?.results?.hubspot?.accounts ?? []),
    ],
    managed_pending: hostFreeze.crm.managed_pending ?? [],
    managed_options: ["pipedrive", "hubspot"],
  },
  support: {
    preferred: linearActive ? "managed_linear_active" : "managed_or_host_install",
    host_authorized: hostFreeze.support.authorized,
    host_note: linearActive
      ? "Path M Linear ACTIVE — propose support.provider=linear + managed connection_id; One Access confirm required"
      : "Devin connected_app: github only; jira/linear/slack notInstalled — Path M Composio linear/zendesk",
    managed_linear: managed?.results?.linear?.status ?? null,
    managed_zendesk: managed?.results?.zendesk?.status ?? null,
    managed_active: supportManagedActive,
    managed_accounts: [
      ...(managed?.results?.linear?.accounts ?? []),
      ...(managed?.results?.zendesk?.accounts ?? []),
    ],
    proposed_freeze: linearActive
      ? {
          "support.provider": "linear",
          "support.connection_id": linearActive.connection_id_candidates?.[0] ?? null,
        }
      : null,
  },
  communication: {
    preferred: "host",
    host_authorized: hostFreeze.communication.authorized,
    host_pending_reauth: hostFreeze.communication.pending,
    proposed_freeze:
      hostFreeze.communication.authorized?.[0] != null
        ? {
            "communication.provider": hostFreeze.communication.authorized[0].provider,
            "communication.artifact_id":
              hostFreeze.communication.authorized[0].connection_id_candidates?.[0] ?? null,
          }
        : null,
  },
};

const liveChecklist = [
  "C01.1: Ingest real CRM artifact via frozen crm.provider + crm.connection_id (host binding preferred; managed Composio next; IW-native exceptional)",
  "C01.2: Ingest real support artifact via frozen support.provider + support.connection_id (host install or managed — not IW Nango silo)",
  "C01.3: Ingest permitted communication artifact via frozen communication.provider (host customer-io/mailerlite ready when confirmed)",
  "C01.4: Verify all three sources resolve to same account_id and goal-linked Business Context chain",
  "C01.5: Confirm provenance + freshness fields on canonical write (no authorized-integration-fixture); resolver source must be host|managed|iw-native",
  "C01.6: Capture trace_id + correlation_id in trace_lineage_template and journey evidence file",
  "C02: Re-run KPI projection — goal/KPI reflects persisted tenant objective (not synthetic)",
];

const blockers = [
  ...(!preflight.populated ? ["Pre-flight freeze incomplete"] : []),
  ...(!frozenProviders.crm ? ["crm.provider not frozen"] : []),
  ...(!frozenProviders.support
    ? [
        plane.categories.support.ready
          ? "support.provider not frozen — Linear managed ACTIVE; One Access confirm proposed_value=linear"
          : "support.provider not frozen — host install Linear/Jira/Zendesk or complete managed Composio OAuth",
      ]
    : []),
  ...(!frozenProviders.communication
    ? [
        plane.categories.communication.ready
          ? "communication.provider not frozen — host customer-io/mailerlite authenticated; One Access confirm proposed_value"
          : "communication.provider not frozen",
      ]
    : []),
  ...(!frozenProviders.tenant ? ["tenant not frozen"] : []),
];

const planeGaps = [];
if (!plane.categories.crm.ready) {
  planeGaps.push(
    "CRM plane not ready — re-auth Pipedrive on Devin host OR complete managed Composio Pipedrive/HubSpot OAuth"
  );
}
if (!plane.categories.support.ready) {
  planeGaps.push(
    "Support plane not ready — install Linear/Jira on Devin host OR complete managed Composio Linear/Zendesk OAuth"
  );
}
if (!plane.categories.communication.ready) {
  planeGaps.push("Communication plane not ready");
}

const report = {
  certification: "C01",
  gap: "G21",
  ownership_model: "discover-host-and-managed-only",
  preflight,
  frozen_providers: frozenProviders,
  authorized_source_plane: {
    ready: plane.ready,
    categories: {
      crm: plane.categories.crm.preferred_plane,
      support: plane.categories.support.preferred_plane,
      communication: plane.categories.communication.preferred_plane,
    },
    warnings: plane.warnings,
  },
  proposed_bindings: proposedBindings,
  plane_gaps: planeGaps,
  live_checklist: liveChecklist,
  evidence_template: "docs/evidence/2026-10-02/c01-multi-source-trace-template.json",
  evidence_output: "docs/evidence/2026-10-02/c01-multi-source-trace-<timestamp>.json",
  record_command: "node scripts/p0-6-record-live-trace.mjs --cert C01 --from <filled.json>",
  ready_for_live_execution: blockers.length === 0 && plane.ready,
  blockers,
  capability_first:
    "Prefer host-connected discovery; managed Composio next; do not create siloed IW-owned Nango OAuth solely for C01.",
  operator_replay: [
    "node scripts/p0-6-refresh-capability-plane.mjs",
    "CRM unblock: Devin Pipedrive re-auth OR managed Composio Pipedrive OAuth (Linear already ACTIVE)",
    "Copy proposed_value → value in freeze operator template for host/support/communication (+ CRM when ready)",
    "One Access confirm → p0-6-preflight-apply.mjs --confirm-one-access",
    "Execute C01.1–C01.6 live ingest → p0-6-record-live-trace.mjs --cert C01",
  ],
  boundary:
    "Deterministic authorized-integration-fixture does not satisfy PRODUCTION PROVEN. Host/managed connection ids in freeze are required.",
};

if (jsonOut) {
  console.log(JSON.stringify(report, null, 2));
} else {
  console.log("=== P0.6 C01 multi-source harness (G21) ===");
  console.log(`ownership_model: ${report.ownership_model}`);
  console.log(`preflight_populated: ${preflight.populated}`);
  console.log(`source_plane_ready: ${plane.ready}`);
  console.log(`ready_for_live_execution: ${report.ready_for_live_execution}`);
  if (blockers.length > 0) {
    console.log("blockers:");
    for (const b of blockers) console.log(`  - ${b}`);
  }
  if (planeGaps.length > 0) {
    console.log("plane_gaps:");
    for (const g of planeGaps) console.log(`  - ${g}`);
  }
  console.log("");
  console.log("Proposed bindings (unconfirmed):");
  console.log(
    `  crm: host_auth=${proposedBindings.crm.host_authorized.length} pending_reauth=${proposedBindings.crm.host_pending_reauth.length} managed=${proposedBindings.crm.managed_status}`
  );
  console.log(
    `  support: host_auth=${proposedBindings.support.host_authorized.length} managed_linear=${proposedBindings.support.managed_linear} managed_zendesk=${proposedBindings.support.managed_zendesk}`
  );
  console.log(
    `  communication: host_auth=${proposedBindings.communication.host_authorized.map((c) => c.provider).join(",") || "(none)"}`
  );
  console.log("");
  console.log("Live checklist:");
  for (const step of liveChecklist) console.log(`  - ${step}`);
  console.log("");
  console.log(`Evidence: ${report.evidence_output}`);
}

process.exit(report.ready_for_live_execution ? 0 : 2);
