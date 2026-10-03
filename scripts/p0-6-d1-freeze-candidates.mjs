#!/usr/bin/env node
/**
 * Audit D1 tenant_connections for P0.6 pre-flight freeze field candidates.
 *
 * Does NOT write the freeze — surfaces observational candidates and certification
 * blockers when CRM/support/communication connections are absent from D1.
 *
 * Usage:
 *   CLOUDFLARE_API_TOKEN=... node scripts/p0-6-d1-freeze-candidates.mjs
 *   node scripts/p0-6-d1-freeze-candidates.mjs --from-json docs/evidence/.../p0-6-d1-freeze-candidates.json
 *   node scripts/p0-6-d1-freeze-candidates.mjs --json
 *   CLOUDFLARE_API_TOKEN=... node scripts/p0-6-d1-freeze-candidates.mjs --write-evidence docs/evidence/2026-10-03/p0-6-d1-freeze-candidates.json
 *   cat mcp-connections.json | node scripts/p0-6-d1-freeze-candidates.mjs --stdin-json --write-evidence docs/evidence/2026-10-03/p0-6-d1-freeze-candidates.json
 */
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  D1_PROVIDER_TO_AUDIT,
  normalizeD1Provider,
} from "./lib/p0-6-provider-aliases.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const jsonOut = process.argv.includes("--json");
const fromJsonIdx = process.argv.indexOf("--from-json");
const fromJsonPath =
  fromJsonIdx >= 0 ? process.argv[fromJsonIdx + 1] : null;
const writeEvidenceIdx = process.argv.indexOf("--write-evidence");
const writeEvidencePath =
  writeEvidenceIdx >= 0 ? process.argv[writeEvidenceIdx + 1] : null;

const tenant = "iw-customer-zero";
const accountId = process.env.CLOUDFLARE_ACCOUNT_ID ?? "a1bbbb12a32cdbb68dd170b09fe8b5f3";
const d1Id = "ed1f534a-df1e-4783-8a74-8d6d70d067ff";

const ELIGIBLE_CRM = new Set(["apollo", "pipedrive-openapi"]);
const ELIGIBLE_COMM = new Set(["gmail", "google-calendar", "google-workspace"]);

async function d1QueryLive(sql) {
  const token = process.env.CLOUDFLARE_API_TOKEN;
  if (!token) throw new Error("CLOUDFLARE_API_TOKEN required for live D1 query");
  const res = await fetch(
    `https://api.cloudflare.com/client/v4/accounts/${accountId}/d1/database/${d1Id}/query`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ sql }),
    }
  );
  const body = await res.json();
  if (!body.success) {
    const msg = body.errors?.map((e) => e.message).join("; ") ?? res.statusText;
    throw new Error(msg);
  }
  return body.result?.[0]?.results ?? [];
}

function loadConnectionsFromJson(path) {
  const abs = path.startsWith("/") ? path : join(root, path);
  return parseConnectionsPayload(JSON.parse(readFileSync(abs, "utf8")));
}

function parseConnectionsPayload(data) {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data.d1_connections)) return data.d1_connections;
  if (Array.isArray(data.connections)) return data.connections;
  // Cloudflare MCP execute wrapper: { success, count, results: [...] }
  if (Array.isArray(data.results)) return data.results;
  if (Array.isArray(data.result?.[0]?.results)) return data.result[0].results;
  throw new Error(
    "JSON must be a connection array or contain d1_connections[], connections[], results[], or result[0].results[]"
  );
}

function unique(values) {
  return [...new Set(values.filter(Boolean))];
}

function buildReport(connections, source) {
  const active = connections.filter(
    (row) =>
      row.authorization_status !== "revoked" &&
      row.status !== "revoked" &&
      row.status !== "unavailable"
  );

  const normalizedActive = active.map((row) => ({
    ...row,
    audit_provider: normalizeD1Provider(row.provider),
  }));

  const byAuditProvider = (providers) =>
    normalizedActive.filter((row) => providers.has(row.audit_provider));

  const workspaceIds = unique(active.map((r) => r.workspace_id));
  const ownerIds = unique(active.map((r) => r.owner_actor_id));

  const crmPresent = byAuditProvider(ELIGIBLE_CRM).map((r) => r.audit_provider);
  const commPresent = byAuditProvider(ELIGIBLE_COMM).map(
    (r) => r.audit_provider
  );

  const crmMissing = [...ELIGIBLE_CRM].filter((p) => !crmPresent.includes(p));
  const commMissing = [...ELIGIBLE_COMM].filter((p) => !commPresent.includes(p));

  const blockers = [];
  if (crmMissing.length === ELIGIBLE_CRM.size) {
    blockers.push(
      `No CRM connection in D1 for eligible providers (${[...ELIGIBLE_CRM].join(", ")})`
    );
  }
  blockers.push(
    "No support connection in D1 — One Access mandatory for support.provider + support.connection_id"
  );
  if (commMissing.length === ELIGIBLE_COMM.size) {
    blockers.push(
      `No communication connection in D1 for eligible providers (${[...ELIGIBLE_COMM].join(", ")})`
    );
  }

  return {
    audited_at: new Date().toISOString(),
    tenant,
    database_id: d1Id,
    source,
    provider_alias_map: D1_PROVIDER_TO_AUDIT,
    d1_connections: normalizedActive.map((row) => ({
      id: row.id,
      provider: row.provider,
      audit_provider: row.audit_provider,
      connection_type: row.connection_type,
      status: row.status,
      workspace_id: row.workspace_id,
      owner_actor_id: row.owner_actor_id,
      authorization_status: row.authorization_status,
    })),
    candidates: {
      workspace: {
        values: workspaceIds,
        source: "tenant_connections.workspace_id",
        requires_one_access_confirmation: true,
      },
      user: {
        values: ownerIds,
        source: "tenant_connections.owner_actor_id",
        requires_one_access_confirmation: true,
      },
      crm: {
        eligible_providers: [...ELIGIBLE_CRM],
        present_in_d1: unique(crmPresent),
        missing_eligible: crmMissing,
        connection_id_candidates: byAuditProvider(ELIGIBLE_CRM).map((r) => r.id),
        certification_blocker: crmMissing.length === ELIGIBLE_CRM.size,
      },
      support: {
        eligible_mcp_surface: false,
        present_in_d1: [],
        certification_blocker: true,
        note:
          "Resolve support.provider + support.connection_id from One Access — not inferable from D1 or eligible MCP surface.",
      },
      communication: {
        eligible_providers: [...ELIGIBLE_COMM],
        present_in_d1: unique(commPresent),
        missing_eligible: commMissing,
        connection_id_candidates: byAuditProvider(ELIGIBLE_COMM).map((r) => r.id),
        certification_blocker: commMissing.length === ELIGIBLE_COMM.size,
      },
    },
    certification_blockers: blockers,
    boundary:
      "Candidates are observational only — operator must confirm One Access before writing freeze fields.",
  };
}

async function main() {
  let report;
  if (process.argv.includes("--stdin-json")) {
    const input = readFileSync(0, "utf8");
    const connections = parseConnectionsPayload(JSON.parse(input));
    report = buildReport(connections, "cloudflare_mcp_execute");
  } else if (fromJsonPath) {
    const connections = loadConnectionsFromJson(fromJsonPath);
    report = buildReport(connections, "evidence_json");
  } else {
    const rows = await d1QueryLive(
      `SELECT id, tenant_id, workspace_id, connector_id, connection_type, provider,
              status, owner_actor_id, authorization_status
       FROM tenant_connections
       WHERE tenant_id = '${tenant}'
       ORDER BY provider`
    );
    report = buildReport(rows, "cloudflare_api");
  }

  if (writeEvidencePath) {
    const abs = writeEvidencePath.startsWith("/")
      ? writeEvidencePath
      : join(root, writeEvidencePath);
    writeFileSync(abs, `${JSON.stringify(report, null, 2)}\n`, "utf8");
  }

  if (jsonOut) {
    console.log(JSON.stringify(report, null, 2));
  } else {
    console.log("=== P0.6 D1 freeze candidates (observational) ===");
    console.log(`source: ${report.source}`);
    console.log(`connections: ${report.d1_connections.length}`);
    console.log(
      `workspace candidates: ${report.candidates.workspace.values.join(", ") || "(none)"}`
    );
    console.log(
      `user candidates: ${report.candidates.user.values.join(", ") || "(none)"}`
    );
    console.log(
      `crm present: ${report.candidates.crm.present_in_d1.join(", ") || "(none)"}`
    );
    console.log(
      `communication present: ${report.candidates.communication.present_in_d1.join(", ") || "(none)"}`
    );
    console.log("");
    console.log("Certification blockers:");
    for (const b of report.certification_blockers) {
      console.log(`  - ${b}`);
    }
    console.log("");
    console.log(`boundary: ${report.boundary}`);
  }

  const blocked = report.certification_blockers.length > 0;
  process.exit(blocked ? 1 : 0);
}

main().catch((e) => {
  console.error(e.message || e);
  process.exit(2);
});
