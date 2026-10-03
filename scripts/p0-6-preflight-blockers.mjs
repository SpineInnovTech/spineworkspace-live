#!/usr/bin/env node
/**
 * Aggregate P0.6 pre-flight certification blockers from validate + D1 + registry hints.
 *
 * Does NOT write the freeze — surfaces a single operator report for C01/C10/C14 readiness.
 *
 * Usage:
 *   node scripts/p0-6-preflight-blockers.mjs
 *   node scripts/p0-6-preflight-blockers.mjs --json
 *   node scripts/p0-6-preflight-blockers.mjs --from-d1-json docs/evidence/2026-10-03/p0-6-d1-freeze-candidates.json
 */
import { execFileSync } from "node:child_process";
import { existsSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const jsonOut = process.argv.includes("--json");
const fromD1Idx = process.argv.indexOf("--from-d1-json");
const fromD1Path =
  fromD1Idx >= 0
    ? process.argv[fromD1Idx + 1]
    : join(root, "docs/evidence/2026-10-03/p0-6-d1-freeze-candidates.json");

function runJson(script, args = []) {
  const result = runWithExit(script, args);
  const out = result.stdout?.trim();
  if (!out) {
    throw new Error(`${script} produced no stdout (exit ${result.exitCode})`);
  }
  return JSON.parse(out);
}

function runWithExit(script, args = []) {
  try {
    const out = execFileSync("node", [script, ...args], {
      cwd: root,
      encoding: "utf8",
    });
    return { exitCode: 0, stdout: out };
  } catch (e) {
    return {
      exitCode: e.status ?? 1,
      stdout: e.stdout ?? "",
      stderr: e.stderr ?? "",
    };
  }
}

const preflight = runJson("scripts/p0-6-preflight-validate.mjs", ["--json"]);
const hints = runJson("scripts/p0-6-preflight-hints.mjs", ["--summary", "--json"]);

let d1 = null;
let d1Source = "skipped";
if (fromD1Path && existsSync(fromD1Path.startsWith("/") ? fromD1Path : join(root, fromD1Path))) {
  d1 = runJson("scripts/p0-6-d1-freeze-candidates.mjs", [
    "--from-json",
    fromD1Path,
    "--json",
  ]);
  d1Source = "evidence_json";
} else if (process.env.CLOUDFLARE_API_TOKEN) {
  const live = runWithExit("scripts/p0-6-d1-freeze-candidates.mjs", ["--json"]);
  if (live.stdout) {
    d1 = JSON.parse(live.stdout);
    d1Source = "cloudflare_api";
  }
}

const d1BlockersRaw = d1?.certification_blockers ?? [];
const missing = preflight.missing_fields ?? [];
const sourcePlane = runJson("scripts/p0-6-authorized-source-plane.mjs", ["--json"]);

const ecosystemCandidates = {
  crm: hints.suggested_freeze_mapping?.crm ?? [],
  communication: hints.suggested_freeze_mapping?.communication ?? [],
  support: hints.suggested_freeze_mapping?.support ?? [],
};

/** D1 blockers are IW-native custody signals — suppress when host/managed already covers the category. */
function filterD1Blockers(blockers, plane) {
  const cats = plane?.categories ?? {};
  return (blockers ?? []).filter((b) => {
    const text = String(b).toLowerCase();
    if (text.includes("crm") && cats.crm?.preferred_plane && cats.crm.preferred_plane !== "iw-native") {
      return false;
    }
    if (
      text.includes("support") &&
      cats.support?.preferred_plane &&
      cats.support.preferred_plane !== "iw-native"
    ) {
      return false;
    }
    if (
      text.includes("communication") &&
      cats.communication?.preferred_plane &&
      cats.communication.preferred_plane !== "iw-native"
    ) {
      return false;
    }
    return true;
  });
}

const d1Blockers = filterD1Blockers(d1BlockersRaw, sourcePlane);
const d1BlockersSuppressed = (d1BlockersRaw ?? []).filter((b) => !d1Blockers.includes(b));

const operatorActions = [];

if (missing.includes("workspace") || missing.includes("user") || missing.includes("role")) {
  const ws = d1?.candidates?.workspace?.values?.[0];
  const user = d1?.candidates?.user?.values?.[0];
  operatorActions.push({
    priority: "P1",
    action: "Confirm workspace/user/role in One Access and write to freeze",
    observational_candidates: { workspace: ws ?? null, user: user ?? null },
    requires_one_access_confirmation: true,
  });
}

if (
  missing.some((f) => f.startsWith("crm.")) ||
  d1?.candidates?.crm?.certification_blocker
) {
  operatorActions.push({
    priority: "P0",
    action:
      "Authorize CRM via host discovery (preferred) or managed binding — IW-native Nango/D1 only if host+managed cannot supply",
    eligible_providers: d1?.candidates?.crm?.eligible_providers ?? ["apollo", "pipedrive-openapi"],
    registry_hints: ecosystemCandidates.crm,
    d1_present: d1?.candidates?.crm?.present_in_d1 ?? [],
    path_b_host:
      "node scripts/p0-6-capture-host-estate.mjs → re-auth Pipedrive on Devin host → p0-6-authorized-source-plane.mjs → p0-6-ecosystem-freeze-candidates.mjs --write-template",
    path_m_managed: "Managed provider OAuth + ConnectionBinding (do not force parallel Nango)",
    path_a_exceptional: "node scripts/p0-6-nango-connect-guide.mjs — IW-native exceptional only",
  });
}

if (
  missing.some((f) => f.startsWith("support.")) ||
  (d1?.candidates?.support?.certification_blocker &&
    !sourcePlane?.categories?.support?.preferred_plane)
) {
  const supportPlane = sourcePlane?.categories?.support?.preferred_plane;
  operatorActions.push({
    priority: "P0",
    action:
      supportPlane === "managed"
        ? "One Access confirm support.provider=linear + managed connection_id (Composio ACTIVE) — do not invent IW Nango"
        : "Resolve support.provider + support.connection_id via host install or managed Composio — One Access confirm; not IW Nango silo",
    registry_hints: ecosystemCandidates.support,
    note: hints.support_resolution?.note ?? null,
    preferred_plane: supportPlane ?? null,
  });
} else if (missing.some((f) => f.startsWith("support."))) {
  operatorActions.push({
    priority: "P0",
    action:
      "One Access confirm support.provider=linear + managed connection_id (Composio ACTIVE) — do not invent IW Nango",
    preferred_plane: sourcePlane?.categories?.support?.preferred_plane ?? "managed",
    requires_one_access_confirmation: true,
  });
}

if (
  missing.some((f) => f.startsWith("communication.")) ||
  (d1?.candidates?.communication?.certification_blocker &&
    !sourcePlane?.categories?.communication?.preferred_plane)
) {
  const commPlane = sourcePlane?.categories?.communication?.preferred_plane;
  operatorActions.push({
    priority: "P0",
    action:
      commPlane === "host"
        ? "One Access confirm communication.provider=customer-io (or mailerlite) + host artifact_id — host already authenticated"
        : "Authorize communication via host discovery (preferred) or managed binding — set communication.provider + artifact_id after One Access confirm",
    eligible_providers:
      d1?.candidates?.communication?.eligible_providers ?? [
        "gmail",
        "google-calendar",
        "google-workspace",
        "customer-io",
        "mailerlite",
      ],
    registry_hints: ecosystemCandidates.communication,
    d1_present: d1?.candidates?.communication?.present_in_d1 ?? [],
    preferred_plane: commPlane ?? null,
    path_b_host:
      "Host communication already authenticated (customer-io, mailerlite) — proposed_value in freeze template; re-auth Gmail on Devin only if email-thread C01 requires it",
    path_m_managed: "Managed provider OAuth + ConnectionBinding",
    path_a_exceptional: "node scripts/p0-6-nango-connect-guide.mjs — IW-native exceptional only",
    requires_one_access_confirmation: true,
  });
}

if (missing.some((f) => f.startsWith("host."))) {
  operatorActions.push({
    priority: "P0",
    action:
      "Set host.type=devin + host.installation_id from host estate report_id (G42 / C10) after One Access confirm — see freeze template observational_candidates",
  });
}

if (missing.some((f) => f.startsWith("work.")) || missing.some((f) => f.startsWith("goal."))) {
  operatorActions.push({
    priority: "P1",
    action: "Create renewal-risk Work item and goal/KPI ids before C14 live run",
  });
}

if (missing.some((f) => f.startsWith("trace_lineage_template."))) {
  operatorActions.push({
    priority: "P2",
    action: "Populate trace lineage after first successful C01/C14 live harness run",
  });
}

const readyForLiveHarness =
  preflight.populated === true && sourcePlane?.ready === true;

const report = {
  audited_at: new Date().toISOString(),
  tenant: "iw-customer-zero",
  freeze_path: preflight.freeze_path,
  preflight_populated: preflight.populated,
  missing_fields: missing,
  missing_count: missing.length,
  d1_source: d1Source,
  d1_certification_blockers: d1Blockers,
  d1_blockers_suppressed_by_host_managed: d1BlockersSuppressed,
  d1_candidates: d1?.candidates ?? null,
  authorized_source_plane: {
    ready: sourcePlane?.ready === true,
    categories: sourcePlane?.categories
      ? {
          crm: sourcePlane.categories.crm?.preferred_plane ?? null,
          support: sourcePlane.categories.support?.preferred_plane ?? null,
          communication: sourcePlane.categories.communication?.preferred_plane ?? null,
        }
      : null,
    warnings: sourcePlane?.warnings ?? [],
  },
  ecosystem_hint_summary: hints.summary ?? null,
  operator_actions: operatorActions.sort((a, b) => a.priority.localeCompare(b.priority)),
  ready_for_live_harness: readyForLiveHarness,
  boundary:
    "Host/managed/D1 candidates are observational — operator must confirm One Access before writing freeze vendor fields.",
  capability_first_boundary:
    "Prefer host discovery of already-connected connectors; managed next; IW-native Nango/D1 exceptional. Do not create siloed IW-owned OAuth to satisfy D1. See docs/evidence/2026-10-03/p0-6-connect-providers-operator-path.md.",
  managed_provider_boundary:
    "Composio/Pipedream managed OAuth keeps credentials with the managed plane — record ConnectionBinding; do not force parallel Nango solely to populate D1.",
  replay: [
    "node scripts/p0-6-capture-host-estate.mjs",
    "node scripts/p0-6-authorized-source-plane.mjs",
    "node scripts/p0-6-preflight-hints.mjs --summary",
    "node scripts/p0-6-ecosystem-freeze-candidates.mjs --write-template docs/evidence/2026-10-03/p0-6-preflight-freeze-operator-template.json",
    "# After One Access confirm: node scripts/p0-6-preflight-apply.mjs --from docs/evidence/2026-10-03/p0-6-preflight-freeze-operator-template.json --confirm-one-access",
    "node scripts/p0-6-preflight-validate.mjs",
    "node scripts/p0-6-preflight-blockers.mjs --json",
  ],
};

const evidenceOut = join(root, "docs/evidence/2026-10-03/p0-6-preflight-blockers.json");
writeFileSync(evidenceOut, `${JSON.stringify(report, null, 2)}\n`);

if (jsonOut) {
  console.log(JSON.stringify(report, null, 2));
} else {
  console.log("=== P0.6 pre-flight blockers (aggregate) ===");
  console.log(`preflight populated: ${report.preflight_populated}`);
  console.log(`missing fields: ${report.missing_count}`);
  console.log(`d1 source: ${report.d1_source}`);
  console.log(`ready for live harness: ${report.ready_for_live_harness}`);
  console.log("");
  if (d1Blockers.length > 0) {
    console.log("D1 certification blockers:");
    for (const b of d1Blockers) console.log(`  - ${b}`);
    console.log("");
  }
  console.log("Operator actions (priority order):");
  for (const row of report.operator_actions) {
    console.log(`  [${row.priority}] ${row.action}`);
  }
  console.log("");
  console.log(`boundary: ${report.boundary}`);
}

process.exit(report.preflight_populated && report.authorized_source_plane.ready ? 0 : 2);
