#!/usr/bin/env node
/**
 * Refresh P0.6 D1 evidence chain from Cloudflare MCP execute output (or live token).
 *
 * Writes snapshot → freeze candidates → preflight blockers in one step.
 * Does NOT write the pre-flight freeze — operator One Access confirmation required.
 *
 * Usage:
 *   node scripts/p0-6-refresh-d1-evidence.mjs --from-json mcp-output.json
 *   cat mcp-output.json | node scripts/p0-6-refresh-d1-evidence.mjs --stdin-json
 *   CLOUDFLARE_API_TOKEN=... node scripts/p0-6-refresh-d1-evidence.mjs --live
 *   node scripts/p0-6-refresh-d1-evidence.mjs --json
 */
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const jsonOut = process.argv.includes("--json");
const stdinJson = process.argv.includes("--stdin-json");
const live = process.argv.includes("--live");
const fromJsonIdx = process.argv.indexOf("--from-json");
const fromJsonPath = fromJsonIdx >= 0 ? process.argv[fromJsonIdx + 1] : null;

const snapshotPath = join(root, "docs/evidence/2026-10-03/mcp-d1-connections-snapshot.json");
const freezePath = join(root, "docs/evidence/2026-10-03/p0-6-d1-freeze-candidates.json");
const blockersPath = join(root, "docs/evidence/2026-10-03/p0-6-preflight-blockers.json");

function parseConnectionsPayload(data) {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data.d1_connections)) return data.d1_connections;
  if (Array.isArray(data.connections)) return data.connections;
  if (Array.isArray(data.results)) return data.results;
  if (Array.isArray(data.result?.[0]?.results)) return data.result[0].results;
  throw new Error(
    "Payload must be a connection array or contain results[] / result[0].results[]"
  );
}

function loadPayload() {
  if (live) {
    const out = execFileSync(
      "node",
      ["scripts/p0-6-d1-freeze-candidates.mjs", "--json"],
      { cwd: root, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }
    );
    const report = JSON.parse(out);
    return {
      source: "cloudflare_api_token",
      results: report.d1_connections ?? [],
    };
  }
  if (stdinJson) {
    const raw = readFileSync(0, "utf8");
    return { source: "stdin_json", ...normalizeMcpPayload(JSON.parse(raw)) };
  }
  if (fromJsonPath) {
    const abs = fromJsonPath.startsWith("/") ? fromJsonPath : join(root, fromJsonPath);
    return { source: "from_json", ...normalizeMcpPayload(JSON.parse(readFileSync(abs, "utf8"))) };
  }
  throw new Error("Provide --from-json PATH, --stdin-json, or --live");
}

function normalizeMcpPayload(data) {
  const results = parseConnectionsPayload(data);
  return {
    success: data.success !== false,
    count: results.length,
    results,
    errors: data.errors ?? [],
  };
}

function runScript(script, args) {
  return execFileSync("node", [join("scripts", script), ...args], {
    cwd: root,
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
  });
}

function runScriptAllowFail(script, args) {
  try {
    const stdout = runScript(script, args);
    return { exitCode: 0, stdout };
  } catch (e) {
    return { exitCode: e.status ?? 1, stdout: `${e.stdout ?? ""}` };
  }
}

const payload = loadPayload();
const queriedAt = new Date().toISOString();

const snapshot = {
  success: payload.success,
  count: payload.count ?? payload.results.length,
  queried_at: queriedAt,
  source: payload.source ?? "cloudflare_mcp_execute",
  results: payload.results,
  errors: payload.errors ?? [],
};

writeFileSync(snapshotPath, `${JSON.stringify(snapshot, null, 2)}\n`);

const freezeResult = runScriptAllowFail("p0-6-d1-freeze-candidates.mjs", [
  "--from-json",
  snapshotPath,
  "--write-evidence",
  freezePath,
  "--json",
]);
const freezeReport = JSON.parse(freezeResult.stdout.trim() || "{}");

const blockersResult = runScriptAllowFail("p0-6-preflight-blockers.mjs", [
  "--from-d1-json",
  freezePath,
  "--json",
]);
const blockersReport = JSON.parse(blockersResult.stdout.trim() || "{}");
writeFileSync(blockersPath, `${JSON.stringify(blockersReport, null, 2)}\n`);

const crmReady = freezeReport.candidates?.crm?.certification_blocker === false;
const commReady = freezeReport.candidates?.communication?.certification_blocker === false;
const supportReady = freezeReport.candidates?.support?.certification_blocker === false;

const report = {
  program: "P0.6-refresh-d1-evidence",
  refreshed_at: queriedAt,
  snapshot_path: "docs/evidence/2026-10-03/mcp-d1-connections-snapshot.json",
  freeze_candidates_path: "docs/evidence/2026-10-03/p0-6-d1-freeze-candidates.json",
  blockers_path: "docs/evidence/2026-10-03/p0-6-preflight-blockers.json",
  connection_count: snapshot.count,
  d1_certification_blockers: freezeReport.certification_blockers ?? [],
  crm_ready: crmReady,
  communication_ready: commReady,
  support_ready: supportReady,
  ready_for_live_harness: blockersReport.ready_for_live_harness === true,
  operator_next_if_still_blocked: [
    "node scripts/p0-6-nango-connect-guide.mjs",
    "node scripts/p0-6-ecosystem-freeze-candidates.mjs --write-template docs/evidence/2026-10-03/p0-6-preflight-freeze-operator-template.json",
    "# One Access confirm → p0-6-preflight-apply.mjs --confirm-one-access",
  ],
  boundary: "Refreshes observational D1 evidence only — no freeze writes, no live traces.",
};

if (jsonOut) {
  console.log(JSON.stringify(report, null, 2));
} else {
  console.log("=== P0.6 refresh D1 evidence ===");
  console.log(`connections: ${report.connection_count}`);
  console.log(`crm_ready: ${report.crm_ready}`);
  console.log(`communication_ready: ${report.communication_ready}`);
  console.log(`support_ready: ${report.support_ready}`);
  console.log(`ready_for_live_harness: ${report.ready_for_live_harness}`);
  if (report.d1_certification_blockers.length > 0) {
    console.log("");
    console.log("D1 blockers:");
    for (const b of report.d1_certification_blockers) console.log(`  - ${b}`);
  }
  console.log("");
  console.log(`snapshot: ${report.snapshot_path}`);
  console.log(`freeze: ${report.freeze_candidates_path}`);
  console.log(`blockers: ${report.blockers_path}`);
}

const exitCode =
  report.ready_for_live_harness && blockersReport.preflight_populated === true ? 0 : 2;
process.exit(exitCode);
