#!/usr/bin/env node
/**
 * Evaluate P0.6 authorized multi-source plane (Capability-First).
 *
 * Host → Managed → IW-native (exceptional). Does NOT write freeze.
 *
 * Usage:
 *   node scripts/p0-6-authorized-source-plane.mjs
 *   node scripts/p0-6-authorized-source-plane.mjs --json
 *   node scripts/p0-6-authorized-source-plane.mjs \
 *     --host-json docs/evidence/2026-10-03/p0-6-host-estate-snapshot.json \
 *     --managed-json docs/evidence/2026-10-03/p0-6-composio-connection-status.json \
 *     --d1-json docs/evidence/2026-10-03/p0-6-d1-freeze-candidates.json
 */
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { evaluateAuthorizedSourcePlane } from "./lib/p0-6-authorized-source-plane.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const jsonOut = process.argv.includes("--json");

function argPath(flag, fallback) {
  const idx = process.argv.indexOf(flag);
  if (idx >= 0 && process.argv[idx + 1]) {
    const p = process.argv[idx + 1];
    return p.startsWith("/") ? p : join(root, p);
  }
  return fallback ? join(root, fallback) : null;
}

function loadJson(path) {
  if (!path || !existsSync(path)) return null;
  try {
    return JSON.parse(readFileSync(path, "utf8"));
  } catch {
    return null;
  }
}

function loadFreezeFields() {
  const freezePath = join(root, "docs/evidence/2026-10-02/P0-6-PREFLIGHT-FREEZE.yaml");
  if (!existsSync(freezePath)) return null;
  const text = readFileSync(freezePath, "utf8");
  const fields = {};
  for (const key of [
    "crm.provider",
    "crm.connection_id",
    "support.provider",
    "support.connection_id",
    "communication.provider",
    "communication.connection_id",
  ]) {
    const m = text.match(new RegExp(`^\\s*${key.replace(".", "\\.")}:\\s*(.+)$`, "m"));
    if (!m) continue;
    const v = m[1].split("#")[0].trim();
    if (v && v !== "null") fields[key] = v;
  }
  return Object.keys(fields).length ? fields : null;
}

const hostPath = argPath(
  "--host-json",
  "docs/evidence/2026-10-03/p0-6-host-estate-snapshot.json"
);
const managedPath = argPath(
  "--managed-json",
  "docs/evidence/2026-10-03/p0-6-composio-connection-status.json"
);
const d1Path = argPath(
  "--d1-json",
  "docs/evidence/2026-10-03/p0-6-d1-freeze-candidates.json"
);

const report = {
  ...evaluateAuthorizedSourcePlane({
    host: loadJson(hostPath),
    managed: loadJson(managedPath),
    d1: loadJson(d1Path),
    freeze: loadFreezeFields(),
  }),
  evaluated_at: new Date().toISOString(),
  inputs: {
    host: hostPath && existsSync(hostPath) ? hostPath.replace(root + "/", "") : null,
    managed: managedPath && existsSync(managedPath) ? managedPath.replace(root + "/", "") : null,
    d1: d1Path && existsSync(d1Path) ? d1Path.replace(root + "/", "") : null,
    freeze: "docs/evidence/2026-10-02/P0-6-PREFLIGHT-FREEZE.yaml",
  },
  operator_next: [
    "Discover already-connected host connectors: POST host-estate-report → GET /api/v1/integrations/host-estate",
    "node scripts/inventory/discover-host-estate.mjs --reports  # or --submit with host credentials",
    "Onboarding UI: /api/onboarding/host-discovery (proxies host-estate)",
    "Managed fallback: Composio/Pipedream — then record ConnectionBinding (not siloed IW OAuth)",
    "IW-native Nango/D1 only when host+managed cannot supply the capability (exceptional)",
    "One Access confirm → p0-6-preflight-apply.mjs --confirm-one-access",
  ],
  boundary:
    "Observational plane evaluation only — never auto-writes freeze or creates IW-owned OAuth connections.",
};

const evidenceOut = join(root, "docs/evidence/2026-10-03/p0-6-authorized-source-plane.json");
writeFileSync(evidenceOut, `${JSON.stringify(report, null, 2)}\n`);

if (jsonOut) {
  console.log(JSON.stringify(report, null, 2));
} else {
  console.log("=== P0.6 authorized source plane (Capability-First) ===");
  console.log(`ready: ${report.ready}`);
  console.log(`precedence: ${report.precedence.join(" → ")}`);
  for (const [name, cat] of Object.entries(report.categories)) {
    console.log(
      `  ${name}: ready=${cat.ready} preferred=${cat.preferred_plane ?? "none"} (host=${cat.host_count} managed=${cat.managed_count} iw=${cat.iw_native_count} freeze=${cat.freeze_confirmed_count})`
    );
  }
  if (report.warnings.length) {
    console.log("");
    for (const w of report.warnings) console.log(`  ! ${w}`);
  }
  console.log("");
  console.log(`evidence: docs/evidence/2026-10-03/p0-6-authorized-source-plane.json`);
}

process.exit(report.ready ? 0 : 2);
