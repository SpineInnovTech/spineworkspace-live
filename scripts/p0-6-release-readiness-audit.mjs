#!/usr/bin/env node
/**
 * Machine audit against docs/TRACEABILITY.md release-ready criteria for P0.6.
 *
 * Does not perform live certification — aggregates local gates, gap register,
 * preflight/freeze state, D1 blockers, and recorded trace evidence.
 *
 * Usage:
 *   node scripts/p0-6-release-readiness-audit.mjs
 *   node scripts/p0-6-release-readiness-audit.mjs --json
 */
import { execFileSync } from "node:child_process";
import { readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { getBlockingGaps, parseGapRegister } from "./lib/parse-gap-register.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const jsonOut = process.argv.includes("--json");
const evidenceDir = join(root, "docs/evidence/2026-10-02");
const templatePath = join(
  root,
  "docs/evidence/2026-10-03/p0-6-preflight-freeze-operator-template.json"
);

function runJson(script, args, { allowFail = false } = {}) {
  try {
    const out = execFileSync("node", [script, ...args], {
      cwd: root,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "pipe"],
    }).trim();
    return { ok: true, code: 0, data: JSON.parse(out) };
  } catch (e) {
    const out = `${e.stdout ?? ""}`.trim();
    if (allowFail && out) {
      try {
        return { ok: false, code: e.status ?? 1, data: JSON.parse(out) };
      } catch {
        /* fall through */
      }
    }
    return { ok: false, code: e.status ?? 1, raw: out || `${e.stderr ?? ""}`.trim() };
  }
}

function listRecordedTraces(prefix) {
  try {
    return readdirSync(evidenceDir)
      .filter((name) => name.startsWith(prefix) && name.endsWith(".json") && !name.includes("template"))
      .sort();
  } catch {
    return [];
  }
}

function readOperatorTemplate() {
  try {
    return JSON.parse(readFileSync(templatePath, "utf8"));
  } catch {
    return null;
  }
}

const localCert = runJson("scripts/smoke/verify-p0-6-certification.mjs", ["--json"]);
const preflight = runJson("scripts/p0-6-preflight-validate.mjs", ["--json"], { allowFail: true });
const blockers = runJson(
  "scripts/p0-6-preflight-blockers.mjs",
  [
    "--json",
    "--from-d1-json",
    "docs/evidence/2026-10-03/p0-6-d1-freeze-candidates.json",
  ],
  { allowFail: true }
);
const sourcePlane = runJson(
  "scripts/p0-6-authorized-source-plane.mjs",
  ["--json"],
  { allowFail: true }
);
const deploy = runJson("scripts/p0-6-deploy-readiness.mjs", ["--json"], { allowFail: true });
const capture = runJson("scripts/p0-6-capture-revisions.mjs", ["--json"], { allowFail: true });

const gapRows = parseGapRegister(join(evidenceDir, "SpineWorkspace_Gap_Register.csv"));
const blockingGaps = getBlockingGaps(gapRows);
const p0BlockingGaps = getBlockingGaps(gapRows, { priority: "P0" });

const traces = {
  c01: listRecordedTraces("c01-multi-source-trace-"),
  c10: listRecordedTraces("c10-host-install-trace-"),
  c14: listRecordedTraces("c14-renewal-risk-trace-"),
};

const operatorTemplate = readOperatorTemplate();

function freezeRuntimeRevisionsPopulated() {
  try {
    const freeze = readFileSync(
      join(root, "docs/evidence/2026-10-02/P0-6-PREFLIGHT-FREEZE.yaml"),
      "utf8"
    );
    const keys = [
      "gateway_revision",
      "pipeline_revision",
      "hermes_revision",
      "context_fetch_revision",
      "mcp_revision",
      "continuity_revision",
      "intelligence_revision",
    ];
    return keys.every((key) => {
      const m = freeze.match(new RegExp(`^\\s*${key}:\\s*(.+)$`, "m"));
      if (!m) return false;
      const v = m[1].split("#")[0].trim();
      return v && v !== "null";
    });
  } catch {
    return false;
  }
}

const revisionsEvidence =
  (capture.ok && (capture.data?.captured ?? 0) >= 7) ||
  (capture.ok && capture.data?.auth_blocked && freezeRuntimeRevisionsPopulated()) ||
  freezeRuntimeRevisionsPopulated();

const localPass =
  localCert.ok &&
  localCert.data.local_summary?.fail === 0 &&
  (localCert.data.local_summary?.pass ?? 0) > 0;

const checks = [
  {
    id: "local_certification_gates",
    requirement: "P0.6 local certification gates pass (verify-p0-6-certification)",
    met: localPass,
    evidence: localCert.ok ? localCert.data.local_summary : localCert.raw,
  },
  {
    id: "gateway_deploy_bindings",
    requirement: "Gateway/deploy bindings live (deploy-readiness + captured revisions)",
    met: deploy.ok && deploy.data?.ready_for_deploy_attempt === true && revisionsEvidence,
    evidence: {
      deploy_ready: deploy.ok ? deploy.data?.ready_for_deploy_attempt : null,
      revisions_captured: capture.ok ? capture.data?.captured : null,
      freeze_runtime_revisions: freezeRuntimeRevisionsPopulated(),
      auth_blocked: capture.ok ? capture.data?.auth_blocked : null,
    },
  },
  {
    id: "preflight_freeze_populated",
    requirement: "Pre-flight freeze populated (One Access–confirmed vendor fields)",
    met: preflight.ok && preflight.data?.populated === true,
    evidence: preflight.ok
      ? { populated: preflight.data.populated, missing: preflight.data.missing_fields }
      : preflight.raw,
  },
  {
    id: "authorized_multi_source_plane",
    requirement:
      "CRM + support + communication authorized via host binding, managed provider, or IW-native D1 (Capability-First)",
    met: sourcePlane.data?.ready === true,
    evidence: sourcePlane.data
      ? {
          ready: sourcePlane.data.ready,
          categories: {
            crm: sourcePlane.data.categories?.crm?.preferred_plane ?? null,
            support: sourcePlane.data.categories?.support?.preferred_plane ?? null,
            communication: sourcePlane.data.categories?.communication?.preferred_plane ?? null,
          },
          warnings: sourcePlane.data.warnings,
          d1_iw_native_blockers: blockers.data?.d1_certification_blockers ?? null,
        }
      : sourcePlane.raw,
  },
  {
    id: "operator_template_confirmed",
    requirement: "Operator freeze template confirmed_by_one_access",
    met: operatorTemplate?.confirmed_by_one_access === true,
    evidence: {
      path: "docs/evidence/2026-10-03/p0-6-preflight-freeze-operator-template.json",
      confirmed_by_one_access: operatorTemplate?.confirmed_by_one_access ?? null,
    },
  },
  {
    id: "live_traces_c01_c10_c14",
    requirement: "C01/C10/C14 PRODUCTION PROVEN live traces recorded",
    met: traces.c01.length > 0 && traces.c10.length > 0 && traces.c14.length > 0,
    evidence: traces,
  },
  {
    id: "gap_register_no_blocking_unknown_conflicting",
    requirement: "Gap register G01–G54: no blocking Unknown/Conflicting rows",
    met: blockingGaps.length === 0,
    evidence: {
      blocking_count: blockingGaps.length,
      blocking_gaps: blockingGaps.map((g) => ({
        id: g.id,
        status: g.status,
        priority: g.priority,
        requirement: g.requirement,
      })),
      p0_blocking_count: p0BlockingGaps.length,
    },
  },
  (() => {
    const freezeOk = preflight.ok && preflight.data?.populated === true;
    const planeOk = sourcePlane.data?.ready === true;
    const tracesOk =
      traces.c01.length > 0 && traces.c10.length > 0 && traces.c14.length > 0;
    let c14Propagation = false;
    let c14GoalChange = false;
    let c14Path = null;
    if (traces.c14.length > 0) {
      try {
        c14Path = join(evidenceDir, traces.c14[traces.c14.length - 1]);
        const c14 = JSON.parse(readFileSync(c14Path, "utf8"));
        const p = c14.propagation ?? {};
        c14Propagation =
          p.twin_context_updated_without_synthetic_fixture === true &&
          p.workbench_projection_refreshed === true &&
          p.user_return_continuity_verified === true;
        const r = c14.renewal_risk_scenario ?? {};
        c14GoalChange =
          Boolean(r.goal_id_before) &&
          Boolean(r.goal_id_after) &&
          r.goal_id_before !== r.goal_id_after;
      } catch {
        /* leave false */
      }
    }
    const met = freezeOk && planeOk && tracesOk && c14Propagation && c14GoalChange;
    return {
      id: "renewal_risk_loop_e2e",
      requirement:
        "Customer Zero renewal-risk loop proven end-to-end (real CRM/support/comm, host+web, goal change)",
      met,
      evidence: {
        freeze_populated: freezeOk,
        source_plane_ready: planeOk,
        c01_traces: traces.c01.length,
        c10_traces: traces.c10.length,
        c14_traces: traces.c14.length,
        c14_path: c14Path,
        c14_goal_change: c14GoalChange,
        c14_propagation: c14Propagation,
        note: met
          ? "Freeze + Cap-First plane + C01/C10/C14 traces with goal change and propagation"
          : "Requires populated freeze, authorized multi-source plane, C01/C10/C14 traces, C14 goal-change + propagation proof",
      },
    };
  })(),
];

const g45Audit = runJson("scripts/p0-6-g45-credential-audit.mjs", ["--json"], { allowFail: true });
const operatorEnv = runJson("scripts/p0-6-operator-env-check.mjs", ["--json"], { allowFail: true });

const operatorReadiness = {
  g45_static_scan: {
    met: g45Audit.ok && g45Audit.data?.pass === true,
    evidence: g45Audit.ok
      ? { pass: g45Audit.data.pass, findings: g45Audit.data.findings?.length ?? 0 }
      : g45Audit.raw,
    note: "Static scan PASS does not close G45 — operator rotation ledger still required.",
  },
  operator_env_credentials: {
    met: operatorEnv.ok && operatorEnv.data?.ready_for_operator_certification === true,
    evidence: operatorEnv.ok
      ? {
          ready_for_live_d1_query: operatorEnv.data.ready_for_live_d1_query,
          ready_for_vault: operatorEnv.data.ready_for_vault,
          missing_required: operatorEnv.data.missing_required,
        }
      : operatorEnv.raw,
  },
};

const unmet = checks.filter((c) => !c.met);
const releaseReady = unmet.length === 0;

const report = {
  program: "P0.6-release-readiness-audit",
  audited_at: new Date().toISOString(),
  release_sha: localCert.ok ? localCert.data.release_sha : null,
  traceability_status: releaseReady ? "Release-ready" : "In progress",
  release_ready: releaseReady,
  checks,
  operator_readiness: operatorReadiness,
  unmet_requirements: unmet.map((c) => c.id),
  gap_register_summary: {
    total: gapRows.length,
    blocking_unknown_conflicting: blockingGaps.length,
    p0_blocking: p0BlockingGaps.map((g) => g.id),
  },
  operator_next: (() => {
    const planeReady = sourcePlane.data?.ready === true;
    const oneAccessOk = operatorTemplate?.confirmed_by_one_access === true;
    if (!planeReady) {
      return [
        "CRM unblock: Devin Pipedrive re-auth OR Composio Pipedrive/HubSpot OAuth (no IW Nango)",
        "node scripts/p0-6-poll-managed-crm.mjs  # after managed CRM active — auto refresh + promote",
        "node scripts/p0-6-stage-live-trace-drafts.mjs --write",
        "One Access confirm → set confirmed_by_one_access=true → p0-6-preflight-apply.mjs --confirm-one-access",
        "node scripts/p0-6-c01-multi-source-harness.mjs",
        "node scripts/p0-6-g42-host-install-harness.mjs",
        "node scripts/p0-6-c14-harness.mjs",
        "node scripts/p0-6-live-harness-bundle.mjs",
      ];
    }
    if (!oneAccessOk) {
      return [
        "Cap-First plane ready (host+managed) — do not open siloed IW-owned Nango OAuth",
        "One Access confirm → set confirmed_by_one_access=true on freeze template",
        "node scripts/p0-6-preflight-apply.mjs --from docs/evidence/2026-10-03/p0-6-preflight-freeze-operator-template.json --confirm-one-access",
        "node scripts/p0-6-c01-multi-source-harness.mjs",
        "node scripts/p0-6-g42-host-install-harness.mjs",
        "node scripts/p0-6-c14-harness.mjs",
        "node scripts/p0-6-live-harness-bundle.mjs",
        "node scripts/p0-6-release-readiness-audit.mjs",
      ];
    }
    return [
      "Freeze confirmed — run live traces C01 → C10 → C14",
      "node scripts/p0-6-c01-multi-source-harness.mjs",
      "node scripts/p0-6-g42-host-install-harness.mjs",
      "node scripts/p0-6-c14-harness.mjs",
      "node scripts/p0-6-live-harness-bundle.mjs",
      "Close G21/G42 after PRODUCTION PROVEN",
      "node scripts/p0-6-release-readiness-audit.mjs",
    ];
  })(),
  boundary:
    "This audit aggregates evidence; it does not substitute host estate reports, One Access confirmation, or live JWT harness runs. Capability-First: host discovery + managed only; no siloed IW-owned connectors.",
};

if (jsonOut) {
  console.log(JSON.stringify(report, null, 2));
} else {
  console.log("=== P0.6 release readiness audit ===");
  console.log(`release_sha: ${report.release_sha ?? "unknown"}`);
  console.log(`traceability_status: ${report.traceability_status}`);
  console.log(`release_ready: ${report.release_ready}`);
  console.log("");
  for (const check of checks) {
    console.log(`${check.met ? "PASS" : "FAIL"}  ${check.id}`);
    if (!check.met) console.log(`       ${check.requirement}`);
    if (check.id === "authorized_multi_source_plane" && check.evidence?.categories) {
      const c = check.evidence.categories;
      console.log(
        `       categories: crm=${c.crm ?? "none"} support=${c.support ?? "none"} communication=${c.communication ?? "none"}`
      );
    }
  }
  console.log("");
  const proposedReady = operatorTemplate?.proposed_ready_fields ?? [];
  const proposedBlocked = operatorTemplate?.proposed_blocked_fields ?? [];
  if (proposedReady.length || proposedBlocked.length) {
    console.log(
      `freeze proposed_value: ready=[${proposedReady.join(", ")}] blocked=[${proposedBlocked.join(", ")}]`
    );
  }
  console.log(
    `gap register: ${blockingGaps.length} blocking Unknown/Conflicting (P0: ${p0BlockingGaps.map((g) => g.id).join(", ") || "none"})`
  );
  console.log(
    `live traces: C01=${traces.c01.length} C10=${traces.c10.length} C14=${traces.c14.length}`
  );
  console.log(
    `operator readiness: G45 static=${operatorReadiness.g45_static_scan.met ? "PASS" : "FAIL"} env=${operatorReadiness.operator_env_credentials.met ? "ready" : "incomplete"}`
  );
}

process.exit(releaseReady ? 0 : 2);
