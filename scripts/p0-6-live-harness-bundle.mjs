#!/usr/bin/env node
/**
 * P0.6 live harness bundle — runs C01, C10 (G42), and C14 checklists in one pass.
 *
 * Does not perform live certification. Aggregates harness readiness + blockers.
 *
 * Usage:
 *   node scripts/p0-6-live-harness-bundle.mjs
 *   node scripts/p0-6-live-harness-bundle.mjs --json
 */
import { execFileSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const jsonOut = process.argv.includes("--json");

const HARNESSES = [
  {
    id: "C01",
    gap: "G21",
    script: "scripts/p0-6-c01-multi-source-harness.mjs",
    record: "node scripts/p0-6-record-live-trace.mjs --cert C01 --from <filled.json>",
  },
  {
    id: "C10",
    gap: "G42",
    script: "scripts/p0-6-g42-host-install-harness.mjs",
    record: "node scripts/p0-6-record-live-trace.mjs --cert C10 --from <filled.json>",
  },
  {
    id: "C14",
    gap: "renewal-risk",
    script: "scripts/p0-6-c14-harness.mjs",
    record: "node scripts/p0-6-record-live-trace.mjs --cert C14 --from <filled.json>",
  },
];

function runHarness(script) {
  try {
    const out = execFileSync("node", [script, "--json"], {
      cwd: root,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "pipe"],
    }).trim();
    return { ok: true, code: 0, data: JSON.parse(out) };
  } catch (e) {
    const out = `${e.stdout ?? ""}`.trim();
    let data = null;
    if (out) {
      try {
        data = JSON.parse(out);
      } catch {
        data = { raw: out };
      }
    }
    return { ok: false, code: e.status ?? 1, data };
  }
}

function runEnvCheck() {
  try {
    const out = execFileSync("node", ["scripts/p0-6-operator-env-check.mjs", "--json"], {
      cwd: root,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "pipe"],
    }).trim();
    return { ok: true, code: 0, data: JSON.parse(out) };
  } catch (e) {
    const out = `${e.stdout ?? ""}`.trim();
    return {
      ok: false,
      code: e.status ?? 1,
      data: out ? JSON.parse(out) : null,
    };
  }
}

const envCheck = runEnvCheck();
const results = HARNESSES.map((h) => {
  const run = runHarness(h.script);
  const ready = run.data?.ready_for_live_execution === true;
  return {
    certification: h.id,
    gap: h.gap,
    script: h.script,
    exit_code: run.code,
    ready_for_live_execution: ready,
    blockers: run.data?.blockers ?? (run.data?.raw ? [run.data.raw] : ["harness failed"]),
    record_command: h.record,
  };
});

const allReady = results.every((r) => r.ready_for_live_execution);
const sharedBlockers = [
  ...new Set(results.flatMap((r) => r.blockers ?? [])),
];

const report = {
  program: "P0.6-live-harness-bundle",
  bundled_at: new Date().toISOString(),
  operator_env: envCheck.data,
  harnesses: results,
  ready_for_live_execution: allReady,
  shared_blockers: sharedBlockers,
  operator_sequence: [
    "node scripts/p0-6-operator-env-check.mjs",
    "node scripts/p0-6-preflight-blockers.mjs",
    "# Connect CRM/support/comm + One Access confirm freeze",
    "node scripts/p0-6-c01-multi-source-harness.mjs",
    "node scripts/p0-6-g42-host-install-harness.mjs",
    "node scripts/p0-6-c14-harness.mjs",
    "# After live runs: p0-6-record-live-trace.mjs for each cert",
  ],
  boundary: "Checklist aggregation only — does not mint JWT or run live ingest.",
};

if (jsonOut) {
  console.log(JSON.stringify(report, null, 2));
} else {
  console.log("=== P0.6 live harness bundle ===");
  console.log(
    `operator_env: ${envCheck.data?.ready_for_operator_certification ? "ready" : "incomplete"}`
  );
  for (const r of results) {
    console.log(
      `[${r.ready_for_live_execution ? "READY" : "BLOCKED"}] ${r.certification} (${r.gap}) exit ${r.exit_code}`
    );
    if (!r.ready_for_live_execution && r.blockers?.length) {
      for (const b of r.blockers.slice(0, 4)) console.log(`       - ${b}`);
    }
  }
  console.log(`ready_for_live_execution (all): ${allReady}`);
}

process.exit(allReady ? 0 : 2);
