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
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const jsonOut = process.argv.includes("--json");

function run(cmd, args) {
  return execFileSync(cmd, args, { cwd: root, encoding: "utf8" }).trim();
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

const blockers = [
  ...(!preflight.populated ? ["Pre-flight freeze incomplete"] : []),
  ...(!frozenHost.type ? ["host.type not frozen — propose host.type=devin from host estate"] : []),
  ...(!frozenHost.installation_id
    ? ["host.installation_id not frozen — propose hr_devin_* report_id from p0-6-host-estate-snapshot.json"]
    : []),
  ...(!frozenHost.work_id ? ["work.work_id not frozen"] : []),
];

const report = {
  certification: "C10",
  gap: "G42",
  ownership_model: "discover-host-and-managed-only",
  preflight,
  frozen_host: frozenHost,
  proposed_host: {
    type: "devin",
    installation_id_hint: "hr_devin_727257cc3eabf8f4395ffba4",
    source: "docs/evidence/2026-10-03/p0-6-host-estate-snapshot.json",
    note: "Observational — One Access must confirm before freeze write",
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
    `proposed_host: type=${report.proposed_host.type} installation_id=${report.proposed_host.installation_id_hint}`
  );
  console.log("");
  console.log("Live checklist:");
  for (const step of liveChecklist) console.log(`  - ${step}`);
}

process.exit(report.ready_for_live_execution ? 0 : 2);
