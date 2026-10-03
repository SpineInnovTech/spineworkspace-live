#!/usr/bin/env node
/**
 * Poll Composio-managed CRM evidence + refresh capability plane.
 *
 * Expects docs/evidence/2026-10-03/p0-6-composio-connection-status.json to be
 * updated by the operator/agent after COMPOSIO_MANAGE_CONNECTIONS list.
 * When Pipedrive (or another ELIGIBLE CRM) is ACTIVE, refreshes the plane.
 *
 * Usage:
 *   node scripts/p0-6-poll-managed-crm.mjs
 *   node scripts/p0-6-poll-managed-crm.mjs --json
 *   # After MCP list, pipe updated status:
 *   node scripts/p0-6-poll-managed-crm.mjs --from-stdin
 */
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { ELIGIBLE_CRM } from "./lib/p0-6-authorized-source-plane.mjs";
import { normalizeD1Provider } from "./lib/p0-6-provider-aliases.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const jsonOut = process.argv.includes("--json");
const fromStdin = process.argv.includes("--from-stdin");
const statusPath = join(root, "docs/evidence/2026-10-03/p0-6-composio-connection-status.json");

function loadManaged() {
  if (fromStdin) {
    const raw = readFileSync(0, "utf8");
    const data = JSON.parse(raw);
    writeFileSync(statusPath, `${JSON.stringify(data, null, 2)}\n`);
    return data;
  }
  if (!existsSync(statusPath)) return null;
  return JSON.parse(readFileSync(statusPath, "utf8"));
}

function activeCrmAccounts(managed) {
  const results = managed?.results ?? {};
  const active = [];
  for (const [toolkit, row] of Object.entries(results)) {
    const provider = normalizeD1Provider(toolkit) || toolkit;
    const eligible =
      ELIGIBLE_CRM.has(provider) ||
      ELIGIBLE_CRM.has(toolkit) ||
      [...ELIGIBLE_CRM].some((e) => provider.includes?.(e));
    if (!eligible) continue;
    for (const a of row?.accounts ?? []) {
      const status = String(a.status ?? row.status ?? "").toLowerCase();
      if (status === "active" || status === "connected") {
        active.push({
          provider,
          account_id: a.id ?? a.account_id ?? null,
          alias: a.alias ?? null,
          status,
        });
      }
    }
  }
  return active;
}

const managed = loadManaged();
const active = activeCrmAccounts(managed);

const report = {
  program: "P0.6-poll-managed-crm",
  polled_at: new Date().toISOString(),
  ownership_model: "discover-host-and-managed-only",
  crm_managed_active: active,
  crm_ready: active.length > 0,
  operator_next:
    active.length > 0
      ? [
          "node scripts/p0-6-refresh-capability-plane.mjs",
          "Copy proposed_value → value for CRM + remaining fields",
          "One Access confirm → p0-6-preflight-apply.mjs --confirm-one-access",
        ]
      : [
          "Complete Composio Pipedrive/HubSpot OAuth (or Devin host Pipedrive re-auth)",
          "COMPOSIO_MANAGE_CONNECTIONS action=list for pipedrive + hubspot",
          "Update p0-6-composio-connection-status.json then re-run this script",
          "Do not create siloed IW-owned Nango OAuth for CRM",
        ],
  boundary:
    "Never invent IW Nango OAuth; discover host estate or use managed credentials only.",
};

if (active.length > 0) {
  try {
    execFileSync("node", ["scripts/p0-6-refresh-capability-plane.mjs"], {
      cwd: root,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "pipe"],
    });
    report.plane_refreshed = true;
  } catch (e) {
    report.plane_refreshed = false;
    report.plane_refresh_exit = e.status ?? 1;
    // exit 2 from refresh while other gates incomplete is expected
    if (e.status === 2) {
      report.plane_refreshed = true;
      report.plane_refresh_note = "refresh ran; plane may still wait on freeze/C01";
    }
  }
  // Copy proposed_value → value for ready bindings (never confirms One Access)
  try {
    execFileSync(
      "node",
      ["scripts/p0-6-promote-proposed-freeze.mjs", "--write"],
      { cwd: root, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }
    );
    report.proposed_promoted = true;
  } catch (e) {
    report.proposed_promoted = false;
    report.promote_exit = e.status ?? 1;
    if (e.status === 0 || e.status === 2) {
      report.proposed_promoted = e.status === 0;
    }
  }
  try {
    execFileSync(
      "node",
      ["scripts/p0-6-stage-live-trace-drafts.mjs", "--write"],
      { cwd: root, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }
    );
    report.live_drafts_staged = true;
  } catch (e) {
    report.live_drafts_staged = e.status === 0;
    report.stage_drafts_exit = e.status ?? 1;
  }
  report.operator_next = [
    "Review promoted values in p0-6-preflight-freeze-operator-template.json",
    "One Access confirm → set confirmed_by_one_access=true",
    "node scripts/p0-6-preflight-apply.mjs --from docs/evidence/2026-10-03/p0-6-preflight-freeze-operator-template.json --confirm-one-access",
    "C01 → C10 → C14 live traces (drafts in docs/evidence/2026-10-03/p0-6-c*-live-trace-draft.json)",
  ];
}

writeFileSync(
  join(root, "docs/evidence/2026-10-03/p0-6-poll-managed-crm.json"),
  `${JSON.stringify(report, null, 2)}\n`
);

if (jsonOut) {
  console.log(JSON.stringify(report, null, 2));
} else {
  console.log("=== P0.6 poll managed CRM ===");
  console.log(`crm_ready: ${report.crm_ready}`);
  if (active.length) {
    for (const a of active) console.log(`  active: ${a.provider} ${a.account_id}`);
  } else {
    console.log("  no active managed CRM accounts");
  }
  console.log(`evidence: docs/evidence/2026-10-03/p0-6-poll-managed-crm.json`);
}

process.exit(report.crm_ready ? 0 : 2);
