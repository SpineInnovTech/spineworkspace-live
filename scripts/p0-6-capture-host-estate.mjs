#!/usr/bin/env node
/**
 * Capture host estate into P0.6 snapshot for authorized-source-plane evaluation.
 *
 * Merges:
 *   1) Local discover-host-estate --reports envelopes (filesystem/MCP config)
 *   2) Customer Zero Devin inventory CRM/support/communication candidates
 *      (from scripts/inventory/inventory-devin-host-estate.mjs epoch evidence)
 *
 * Capability-First: surfaces host-attached connectors with auth state.
 * Unauthorized/degraded host connectors are discovered but do NOT mark the
 * plane ready — operator re-authorizes on the host, not via siloed IW OAuth.
 *
 * Usage:
 *   node scripts/p0-6-capture-host-estate.mjs
 *   node scripts/p0-6-capture-host-estate.mjs --json
 */
import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const jsonOut = process.argv.includes("--json");
const snapshotPath = join(root, "docs/evidence/2026-10-03/p0-6-host-estate-snapshot.json");

/**
 * Devin host inventory — CRM / communication / support-relevant MCP attachments.
 * Source: scripts/inventory/inventory-devin-host-estate.mjs + cz_host_estate_inventory.sql
 * (epoch 2026-09-30). Re-probe live before PRODUCTION PROVEN.
 */
const DEVIN_INVENTORY_CONNECTORS = [
  {
    provider: "pipedrive",
    id: "pipedrive-openapi",
    connection_id: "host:devin:pipedrive-openapi",
    status: "attached",
    authorization_status: "unauthorized",
    health: "healthy",
    category: "crm",
    evidence: { probe: "getCurrencies", probeResult: "401", toolsCount: 213 },
  },
  {
    provider: "apollo",
    id: "apollo",
    connection_id: "host:devin:apollo",
    status: "attached",
    authorization_status: "unknown",
    health: "healthy",
    category: "crm",
    evidence: { toolsCount: 98 },
  },
  {
    provider: "gmail",
    id: "gmail",
    connection_id: "host:devin:gmail",
    status: "attached",
    authorization_status: "unknown",
    health: "degraded",
    category: "communication",
    evidence: { probe: "list_labels", probeResult: "connect_failed", toolsCount: 23 },
  },
  {
    provider: "google-calendar",
    id: "google-calendar",
    connection_id: "host:devin:google-calendar",
    status: "attached",
    authorization_status: "unknown",
    health: "degraded",
    category: "communication",
    evidence: { probe: "list_calendars", probeResult: "connect_failed", toolsCount: 9 },
  },
  {
    provider: "customer-io",
    id: "customer-io",
    connection_id: "host:devin:customer-io",
    status: "attached",
    authorization_status: "authenticated",
    health: "healthy",
    category: "communication",
    evidence: { probe: "cio_auth_status", probeResult: "verified", account: "233350" },
  },
  {
    provider: "mailerlite",
    id: "mailerlite",
    connection_id: "host:devin:mailerlite",
    status: "attached",
    authorization_status: "authenticated",
    health: "healthy",
    category: "communication",
    evidence: { probe: "get_auth_status", probeResult: "authenticated" },
  },
];

function parseReportsFromDiscoverOutput(text) {
  const reports = [];
  const chunks = text.split(/\n(?=\{)/);
  for (const chunk of chunks) {
    const trimmed = chunk.trim();
    if (!trimmed.startsWith("{")) continue;
    // Find matching top-level JSON object
    let depth = 0;
    let end = -1;
    for (let i = 0; i < trimmed.length; i++) {
      if (trimmed[i] === "{") depth++;
      else if (trimmed[i] === "}") {
        depth--;
        if (depth === 0) {
          end = i + 1;
          break;
        }
      }
    }
    if (end < 0) continue;
    try {
      const obj = JSON.parse(trimmed.slice(0, end));
      if (obj.report?.schema_version === "host-estate-report/1") reports.push(obj);
    } catch {
      /* skip non-report JSON lines */
    }
  }
  return reports;
}

function runDiscoverReports() {
  try {
    const out = execFileSync("node", ["scripts/inventory/discover-host-estate.mjs", "--reports"], {
      cwd: root,
      encoding: "utf8",
      maxBuffer: 16 * 1024 * 1024,
    });
    return parseReportsFromDiscoverOutput(out);
  } catch (e) {
    const out = `${e.stdout ?? ""}`;
    return parseReportsFromDiscoverOutput(out);
  }
}

const discoverReports = runDiscoverReports();
const hostsById = new Map();

for (const payload of discoverReports) {
  const hostId = payload.report?.host;
  if (!hostId) continue;
  hostsById.set(hostId, {
    id: hostId,
    kind: hostId === "devin" ? "agent_host" : "host",
    state: "reported",
    status: "discovered",
    reported_at: payload.report.reported_at,
    report_id: payload.report.report_id,
    summary: payload.report.summary,
    connectors: (payload.connectors ?? []).map((c) => ({
      provider: c.provider,
      id: c.id,
      connection_id: `host:${hostId}:${c.id ?? c.provider}`,
      status: c.status ?? "connected",
      authorization_status: c.auth_owner ? "host_owned" : "unknown",
      transport: c.transport,
    })),
    mcp_servers: payload.mcp_servers ?? [],
    external_accounts: (payload.objects ?? [])
      .filter((o) => o.object_type === "external_account")
      .map((o) => ({
        provider: String(o.object_key ?? "").split(":")[1] ?? o.name,
        connection_id: o.object_key,
      })),
    origin: payload.origin,
  });
}

// Merge Devin inventory CRM/comm candidates (authoritative auth probes)
const devin = hostsById.get("devin") ?? {
  id: "devin",
  kind: "agent_host",
  state: "reported",
  status: "discovered",
  connectors: [],
  mcp_servers: [],
  external_accounts: [],
  origin: "inventory_epoch",
};
const byProvider = new Map(devin.connectors.map((c) => [c.provider, c]));
for (const inv of DEVIN_INVENTORY_CONNECTORS) {
  byProvider.set(inv.provider, {
    ...byProvider.get(inv.provider),
    ...inv,
    source: "devin_host_inventory_epoch",
  });
}
devin.connectors = [...byProvider.values()];
devin.inventory_epoch = "2026-09-30";
devin.inventory_note =
  "CRM/comm auth states from inventory-devin-host-estate probes. Re-authorize Pipedrive (401) and Gmail/Calendar (connect_failed) on the Devin host — do not create siloed IW Nango connections.";
hostsById.set("devin", devin);

const hosts = [...hostsById.values()];
const snapshot = {
  schema: "p0-6-host-estate-snapshot/1",
  queried_at: new Date().toISOString(),
  source: "discover-host-estate+devin-inventory",
  tenant: "iw-customer-zero",
  hosts,
  certification_gaps: {
    crm: "Host has pipedrive attached but unauthorized (401) and apollo listed/unknown — re-auth on Devin host",
    communication:
      "customer-io + mailerlite authenticated on host; gmail/google-calendar attached but degraded — re-auth Gmail on host for email-thread C01 if required",
    support:
      "Devin connected_app integrations: github only; jira/linear/slack notInstalled — resolve support via host install or One Access",
  },
  operator_next: [
    "On Devin host: re-authorize Pipedrive MCP (clear 401) and Gmail MCP (clear connect_failed)",
    "Do NOT create parallel IW-owned Nango OAuth for the same providers",
    "node scripts/p0-6-authorized-source-plane.mjs",
    "One Access confirm host binding ids → p0-6-preflight-apply.mjs --confirm-one-access",
  ],
  boundary:
    "Observational host discovery — inventory epoch may need live re-probe before PRODUCTION PROVEN.",
};

writeFileSync(snapshotPath, `${JSON.stringify(snapshot, null, 2)}\n`);

const report = {
  program: "P0.6-capture-host-estate",
  captured_at: snapshot.queried_at,
  snapshot_path: "docs/evidence/2026-10-03/p0-6-host-estate-snapshot.json",
  hosts_reported: hosts.length,
  devin_connectors: devin.connectors.length,
  authenticated_connectors: devin.connectors.filter(
    (c) => c.authorization_status === "authenticated"
  ).map((c) => c.provider),
  unauthorized_or_degraded: devin.connectors
    .filter(
      (c) =>
        c.authorization_status === "unauthorized" ||
        c.health === "degraded" ||
        c.authorization_status === "unknown"
    )
    .map((c) => ({
      provider: c.provider,
      authorization_status: c.authorization_status,
      health: c.health,
    })),
  next: "node scripts/p0-6-authorized-source-plane.mjs --host-json docs/evidence/2026-10-03/p0-6-host-estate-snapshot.json",
};

if (jsonOut) {
  console.log(JSON.stringify(report, null, 2));
} else {
  console.log("=== P0.6 capture host estate ===");
  console.log(`hosts_reported: ${report.hosts_reported}`);
  console.log(`devin_connectors: ${report.devin_connectors}`);
  console.log(`authenticated: ${report.authenticated_connectors.join(", ") || "(none)"}`);
  console.log("unauthorized_or_degraded:");
  for (const row of report.unauthorized_or_degraded) {
    console.log(`  - ${row.provider}: auth=${row.authorization_status} health=${row.health}`);
  }
  console.log(`wrote ${report.snapshot_path}`);
}

process.exit(0);
