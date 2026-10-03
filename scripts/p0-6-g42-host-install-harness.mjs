#!/usr/bin/env node
/**
 * P0.6 C10 / G42 external host installation harness.
 *
 * Validates freeze host fields + local gates, then emits live checklist for
 * authorized host install, discovery/consent, and same Work identity host↔web.
 *
 * Usage:
 *   node scripts/p0-6-g42-host-install-harness.mjs
 *   node scripts/p0-6-g42-host-install-harness.mjs --json
 */
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildHostFreezeCandidates } from "./lib/p0-6-host-freeze-candidates.mjs";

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

const frozenHost = {
  type: readField("host.type"),
  installation_id: readField("host.installation_id"),
  work_id: readField("work.work_id"),
  tenant: readField("tenant"),
};

const liveChecklist = [
  "C10.1: Confirm host estate discovery (preferred: Devin host.type + report_id as installation_id) — do not invent IW-owned connector OAuth",
  "C10.2: Verify discovery/consent flow — host sees only entitled semantic capabilities",
  "C10.3: Open same renewal-risk Work from host and web — work_id must match freeze",
  "C10.4: Host-initiated bounded context fetch succeeds (signed CONTEXT_FETCH path)",
  "C10.5: Host Twin session uses same continuity_thread_id as web session for frozen work",
  "C10.6: Negative probe — revoked/expired host token denied (no silent fallback)",
  "C10.7: Copy c10-host-install-trace-template.json → c10-host-install-trace-<timestamp>.json with live lineage",
];

const hostEstate = loadJson("docs/evidence/2026-10-03/p0-6-host-estate-snapshot.json");
const managed = loadJson("docs/evidence/2026-10-03/p0-6-composio-connection-status.json");
const hostFreeze = buildHostFreezeCandidates({ host: hostEstate, managed });
const template = loadJson("docs/evidence/2026-10-03/p0-6-preflight-freeze-operator-template.json");

const proposedType =
  template?.fields?.["host.type"]?.proposed_value ??
  (hostFreeze.host.type_candidates.includes("devin") ? "devin" : hostFreeze.host.type_candidates[0] ?? null);
const proposedInstall =
  template?.fields?.["host.installation_id"]?.proposed_value ??
  hostFreeze.host.installation_id_candidates.find((id) => String(id).startsWith("hr_devin_")) ??
  hostFreeze.host.installation_id_candidates[0] ??
  null;

const blockers = [
  ...(!preflight.populated ? ["Pre-flight freeze incomplete"] : []),
  ...(!frozenHost.type
    ? [
        proposedType
          ? `host.type not frozen — One Access confirm proposed_value=${proposedType}`
          : "host.type not frozen — capture host estate first",
      ]
    : []),
  ...(!frozenHost.installation_id
    ? [
        proposedInstall
          ? `host.installation_id not frozen — One Access confirm proposed_value=${proposedInstall}`
          : "host.installation_id not frozen — missing hr_devin_* report_id",
      ]
    : []),
  ...(!frozenHost.work_id ? ["work.work_id not frozen — create renewal-risk Work before C10.3"] : []),
];

const report = {
  certification: "C10",
  gap: "G42",
  ownership_model: "discover-host-and-managed-only",
  preflight,
  frozen_host: frozenHost,
  proposed_host: {
    type: proposedType,
    installation_id: proposedInstall,
    installation_id_hint: proposedInstall,
    source: "docs/evidence/2026-10-03/p0-6-host-estate-snapshot.json",
    proposed_freeze: {
      "host.type": proposedType,
      "host.installation_id": proposedInstall,
    },
    note: "Observational — One Access must confirm before freeze write; prefer host estate over IW mcp-connector OAuth",
  },
  mcp_oauth_note:
    "Prefer discovering already-connected host estate over new IW mcp-connector OAuth. External OAuth may return private_alpha_only until externalOAuthEnabled.",
  live_checklist: liveChecklist,
  evidence_template: "docs/evidence/2026-10-02/c10-host-install-trace-template.json",
  evidence_output: "docs/evidence/2026-10-02/c10-host-install-trace-<timestamp>.json",
  record_command:
    "node scripts/p0-6-record-live-trace.mjs --cert C10 --from <filled.json>",
  ready_for_live_execution: blockers.length === 0,
  blockers,
  operator_replay: [
    "node scripts/p0-6-refresh-capability-plane.mjs",
    "Copy proposed_value → value for host.type + host.installation_id (+ CRM when ready)",
    "One Access confirm → p0-6-preflight-apply.mjs --confirm-one-access",
    "Execute C10.1–C10.7 → p0-6-record-live-trace.mjs --cert C10",
  ],
};

if (jsonOut) {
  console.log(JSON.stringify(report, null, 2));
} else {
  console.log("=== P0.6 C10 host install harness (G42) ===");
  console.log(`ownership_model: ${report.ownership_model}`);
  console.log(`preflight_populated: ${preflight.populated}`);
  console.log(`ready_for_live_execution: ${report.ready_for_live_execution}`);
  if (blockers.length > 0) {
    console.log("blockers:");
    for (const b of blockers) console.log(`  - ${b}`);
  }
  console.log(
    `proposed_host: type=${report.proposed_host.type} installation_id=${report.proposed_host.installation_id}`
  );
  console.log("");
  console.log("Live checklist:");
  for (const step of liveChecklist) console.log(`  - ${step}`);
}

process.exit(report.ready_for_live_execution ? 0 : 2);
