#!/usr/bin/env node
/**
 * One-shot Capability-First plane refresh:
 *   1) capture host estate
 *   2) evaluate authorized source plane (host → managed → iw-native)
 *   3) regenerate freeze operator template with host + managed candidates
 *   4) print C01 readiness summary
 *
 * Does NOT write freeze values or invent IW OAuth.
 *
 * Usage:
 *   node scripts/p0-6-refresh-capability-plane.mjs
 *   node scripts/p0-6-refresh-capability-plane.mjs --json
 */
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const jsonOut = process.argv.includes("--json");

function run(script, args = []) {
  try {
    return {
      exitCode: 0,
      stdout: execFileSync("node", [script, ...args], {
        cwd: root,
        encoding: "utf8",
        maxBuffer: 16 * 1024 * 1024,
      }),
    };
  } catch (e) {
    return {
      exitCode: e.status ?? 1,
      stdout: e.stdout ?? "",
      stderr: e.stderr ?? "",
    };
  }
}

const capture = run("scripts/p0-6-capture-host-estate.mjs", ["--json"]);
const plane = run("scripts/p0-6-authorized-source-plane.mjs", ["--json"]);
const freeze = run("scripts/p0-6-ecosystem-freeze-candidates.mjs", [
  "--write-template",
  "docs/evidence/2026-10-03/p0-6-preflight-freeze-operator-template.json",
  "--json",
]);
const c01 = run("scripts/p0-6-c01-multi-source-harness.mjs", ["--json"]);

function parseJson(stdout) {
  const text = String(stdout ?? "").trim();
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    // Scripts may emit a status line before JSON (e.g. "Wrote …").
    const start = text.indexOf("{");
    const end = text.lastIndexOf("}");
    if (start >= 0 && end > start) {
      try {
        return JSON.parse(text.slice(start, end + 1));
      } catch {
        return null;
      }
    }
    return null;
  }
}

function loadJsonFile(rel) {
  const abs = join(root, rel);
  if (!existsSync(abs)) return null;
  try {
    return JSON.parse(readFileSync(abs, "utf8"));
  } catch {
    return null;
  }
}

const planeData = parseJson(plane.stdout);
const freezeData =
  parseJson(freeze.stdout) ??
  loadJsonFile("docs/evidence/2026-10-03/p0-6-preflight-freeze-operator-template.json");
const c01Data = parseJson(c01.stdout);
const captureData = parseJson(capture.stdout);

const report = {
  program: "P0.6-refresh-capability-plane",
  refreshed_at: new Date().toISOString(),
  ownership_model: "discover-host-and-managed-only",
  capture: {
    exit: capture.exitCode,
    hosts_reported: captureData?.hosts_reported ?? null,
    authenticated: captureData?.authenticated_connectors ?? [],
  },
  authorized_source_plane: {
    exit: plane.exitCode,
    ready: planeData?.ready === true,
    categories: planeData?.categories
      ? {
          crm: planeData.categories.crm?.preferred_plane ?? null,
          support: planeData.categories.support?.preferred_plane ?? null,
          communication: planeData.categories.communication?.preferred_plane ?? null,
        }
      : null,
    warnings: planeData?.warnings ?? [],
  },
  freeze_template: {
    exit: freeze.exitCode,
    path: "docs/evidence/2026-10-03/p0-6-preflight-freeze-operator-template.json",
    confirmed_by_one_access: freezeData?.confirmed_by_one_access === true,
    proposed_ready_fields: freezeData?.proposed_ready_fields ?? [],
    proposed_blocked_fields: freezeData?.proposed_blocked_fields ?? [],
    crm_host: freezeData?.fields?.["crm.provider"]?.host_candidates?.length ?? 0,
    crm_managed_pending: freezeData?.fields?.["crm.provider"]?.managed_pending?.length ?? 0,
    support_managed_active:
      freezeData?.fields?.["support.provider"]?.managed_candidates?.length ?? 0,
    support_managed_pending:
      freezeData?.fields?.["support.provider"]?.managed_pending?.length ?? 0,
    communication_host:
      freezeData?.fields?.["communication.provider"]?.host_candidates?.length ?? 0,
  },
  c01: {
    exit: c01.exitCode,
    ready_for_live_execution: c01Data?.ready_for_live_execution === true,
    blockers: c01Data?.blockers ?? [],
    plane_gaps: c01Data?.plane_gaps ?? [],
  },
  operator_next: [
    "CRM still blocked: re-auth Pipedrive on Devin host OR complete managed Composio Pipedrive OAuth",
    "Support: Linear managed active — One Access can freeze support.provider=linear + connection_id",
    "Communication: host customer-io/mailerlite authenticated — One Access freeze pending",
    "Re-run: node scripts/p0-6-refresh-capability-plane.mjs after CRM auth",
    "One Access confirm → p0-6-preflight-apply.mjs --confirm-one-access",
    "C01/C10/C14 live harnesses + p0-6-record-live-trace.mjs",
  ],
  boundary:
    "Observational refresh only — never writes freeze values or creates IW-owned OAuth.",
};

const outPath = join(root, "docs/evidence/2026-10-03/p0-6-capability-plane-refresh.json");
writeFileSync(outPath, `${JSON.stringify(report, null, 2)}\n`);

if (jsonOut) {
  console.log(JSON.stringify(report, null, 2));
} else {
  console.log("=== P0.6 refresh capability plane ===");
  console.log(`plane_ready: ${report.authorized_source_plane.ready}`);
  console.log(
    `categories: crm=${report.authorized_source_plane.categories?.crm ?? "none"} support=${report.authorized_source_plane.categories?.support ?? "none"} comm=${report.authorized_source_plane.categories?.communication ?? "none"}`
  );
  console.log(
    `freeze: comm_host=${report.freeze_template.communication_host} crm_managed_pending=${report.freeze_template.crm_managed_pending} support_managed_active=${report.freeze_template.support_managed_active} support_managed_pending=${report.freeze_template.support_managed_pending}`
  );
  console.log(`c01_ready: ${report.c01.ready_for_live_execution}`);
  if (report.c01.plane_gaps.length) {
    for (const g of report.c01.plane_gaps) console.log(`  ! ${g}`);
  }
  console.log(`evidence: docs/evidence/2026-10-03/p0-6-capability-plane-refresh.json`);
}

process.exit(report.authorized_source_plane.ready && report.c01.ready_for_live_execution ? 0 : 2);
