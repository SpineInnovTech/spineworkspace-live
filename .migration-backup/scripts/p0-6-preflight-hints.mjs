#!/usr/bin/env node
/**
 * Emit One Access / ecosystem-graph hints for P0.6 pre-flight freeze population.
 *
 * Does NOT write vendor-bound fields into the freeze — operators must confirm
 * bindings in One Access before certification. Hints cite registry sources only.
 *
 * Usage:
 *   node scripts/p0-6-preflight-hints.mjs
 *   node scripts/p0-6-preflight-hints.mjs --json
 *   node scripts/p0-6-preflight-hints.mjs --summary [--json]
 */
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const jsonOut = process.argv.includes("--json");
const summaryOut = process.argv.includes("--summary");
const tenant = "iw-customer-zero";

const profile = JSON.parse(
  readFileSync(join(root, "config/profiles/customer-zero.json"), "utf8")
);
const graph = JSON.parse(
  readFileSync(join(root, "config/capabilities/ecosystem-graph.json"), "utf8")
);

const eligibleSurface = profile?.derived?.mcp_surface?.eligible ?? [];

const categoryHints = {
  crm: [],
  communication: [],
  support: [],
  other: [],
};

for (const provider of graph.providers ?? []) {
  const category = provider.category ?? "other";
  const pid = provider.provider_id ?? "";
  const bucket =
    category === "crm" || pid === "apollo" || pid === "pipedrive-openapi"
      ? "crm"
      : category === "email" ||
          category === "productivity" ||
          pid === "gmail" ||
          pid.startsWith("google-") ||
          pid === "google-calendar" ||
          pid === "google-workspace"
        ? "communication"
        : category === "support"
          ? "support"
          : "other";

  const routes = [];
  for (const account of provider.external_accounts ?? []) {
    for (const route of account.routes ?? []) {
      routes.push({
        route_id: route.route_id,
        host: route.host,
        server_id: route.server_id,
        classification: route.classification,
        confidence: route.confidence,
        auth_binding_id: route.auth_binding_id ?? null,
        route_status: route.route_status ?? null,
        account_fingerprint: account.fingerprint ?? null,
        resolution_confidence: account.resolution_confidence ?? null,
        human_verified: (account.evidence ?? []).some((e) => e.type === "human_verified"),
      });
    }
  }

  if (routes.length === 0) continue;

  const entry = {
    provider_id: provider.provider_id,
    name: provider.name,
    category: provider.category ?? null,
    route_count: routes.length,
    routes,
    on_eligible_surface: eligibleSurface.includes(provider.provider_id),
  };

  const routeServerOnSurface = routes.some((r) =>
    eligibleSurface.includes(r.server_id)
  );
  entry.on_eligible_surface =
    entry.on_eligible_surface || routeServerOnSurface;

  if (bucket === "other" && !entry.on_eligible_surface) continue;
  categoryHints[bucket].push(entry);
}

const authBindings =
  graph.auth_graph?.auth_bindings ?? graph.auth_bindings ?? [];
const tenantBindings = authBindings.filter((b) => b.tenant_id === tenant);

const SUPPORT_CAPABILITY_PROVIDERS = ["zendesk", "intercom", "hubspot"];
const ineligibleIds = new Set(
  (profile?.derived?.mcp_surface?.ineligible ?? []).map((row) => row.integration_id)
);

function supportHintsFromBindings() {
  const hints = [];
  for (const providerId of SUPPORT_CAPABILITY_PROVIDERS) {
    const bindings = tenantBindings.filter((b) => b.provider === providerId);
    if (bindings.length === 0) continue;
    hints.push({
      provider: providerId,
      connection_id_candidates: bindings.map((b) => b.auth_binding_id),
      profile_state: ineligibleIds.has(providerId) ? "ineligible/disabled" : "not_on_eligible_surface",
      source: "ecosystem-graph.auth_bindings",
      confidence: "one_access_required",
    });
  }

  const linearBindings = tenantBindings.filter((b) => b.provider === "linear");
  const linearGraph = (graph.providers ?? []).find((p) => p.provider_id === "linear");
  if (linearBindings.length > 0 || linearGraph) {
    const routeBindings = [];
    for (const account of linearGraph?.external_accounts ?? []) {
      for (const route of account.routes ?? []) {
        if (route.auth_binding_id) routeBindings.push(route.auth_binding_id);
      }
    }
    hints.push({
      provider: "linear",
      connection_id_candidates: [
        ...new Set([...linearBindings.map((b) => b.auth_binding_id), ...routeBindings]),
      ],
      profile_state: ineligibleIds.has("linear") ? "ineligible/disabled" : "observed",
      source: "ecosystem-graph (devtools — not support.ticket.read canonical)",
      confidence: "one_access_required",
      note: "Linear is disabled on Customer Zero MCP surface; do not use unless One Access authorizes support path",
    });
  }

  return hints;
}

const supportMapping = supportHintsFromBindings();

const report = {
  tenant,
  sources: [
    "config/profiles/customer-zero.json",
    "config/capabilities/ecosystem-graph.json",
    "config/capabilities/ecosystem-graph.json#auth_graph.auth_bindings",
  ],
  eligible_mcp_surface: eligibleSurface,
  category_hints: categoryHints,
  tenant_auth_bindings: tenantBindings.map((b) => ({
    auth_binding_id: b.auth_binding_id,
    provider: b.provider,
    status: b.status,
    credential_owner: b.credential_owner,
    hosts: b.hosts,
  })),
  support_resolution: {
    eligible_mcp_surface: false,
    note:
      "Customer Zero profile has no eligible support MCP (linear is ineligible/disabled). Resolve support.provider + support.connection_id from One Access — capability registry lists zendesk, intercom, hubspot as connector routes for support.ticket.read.",
    capability_registry_candidates: ["zendesk", "intercom", "hubspot"],
  },
  operator_notes: [
    "Populate freeze fields only after One Access confirms authorized bindings.",
    "Use auth_binding_id or route_id as connection_id when no Spine connection row exists yet.",
    "support.* is NOT inferable from eligible MCP surface — One Access is mandatory before C01.",
    "communication.artifact_id is a permitted artifact handle (email thread, doc, etc.), not a connection id.",
    "Run: node scripts/p0-6-preflight-scaffold.mjs --apply (non-vendor fields only)",
    "Run: node scripts/p0-6-c00-environment-freeze.mjs (prod worker inventory + revision capture commands)",
  ],
  suggested_freeze_mapping: {
    crm: categoryHints.crm
      .filter((p) => p.on_eligible_surface)
      .map((p) => ({
        provider: p.provider_id,
        connection_id_candidates: [
          ...new Set(
            p.routes
              .map((r) => r.auth_binding_id)
              .filter(Boolean)
          ),
        ],
        confidence: "registry_hint_only",
      })),
    communication: categoryHints.communication
      .filter((p) => p.on_eligible_surface)
      .map((p) => ({
        provider: p.provider_id,
        connection_id_candidates: [
          ...new Set(
            p.routes
              .map((r) => r.auth_binding_id)
              .filter(Boolean)
          ),
        ],
        confidence: "registry_hint_only",
      })),
    support: supportMapping,
  },
};

function compactMapping(rows) {
  return rows.map((row) => ({
    provider: row.provider ?? row.provider_id,
    connection_id_candidates: row.connection_id_candidates ?? [],
    confidence: row.confidence ?? "registry_hint_only",
    profile_state: row.profile_state ?? null,
  }));
}

const summary = {
  tenant,
  eligible_mcp_count: eligibleSurface.length,
  crm_on_surface: report.suggested_freeze_mapping.crm.length,
  communication_on_surface: report.suggested_freeze_mapping.communication.length,
  support_binding_count: report.suggested_freeze_mapping.support.length,
  tenant_auth_binding_count: tenantBindings.length,
  crm: compactMapping(report.suggested_freeze_mapping.crm),
  communication: compactMapping(report.suggested_freeze_mapping.communication),
  support: compactMapping(report.suggested_freeze_mapping.support),
};

if (summaryOut) {
  report.summary = summary;
  if (jsonOut) {
    console.log(
      JSON.stringify(
        {
          tenant: report.tenant,
          sources: report.sources,
          summary,
          suggested_freeze_mapping: report.suggested_freeze_mapping,
          support_resolution: report.support_resolution,
          operator_notes: report.operator_notes,
        },
        null,
        2
      )
    );
    process.exit(0);
  }
  console.log("=== P0.6 pre-flight hints (summary) ===");
  console.log(`tenant: ${tenant}`);
  console.log(`eligible MCP surface: ${summary.eligible_mcp_count} providers`);
  console.log(`tenant auth_bindings: ${summary.tenant_auth_binding_count}`);
  console.log("");
  for (const label of ["crm", "communication", "support"]) {
    console.log(`${label}:`);
    const rows = summary[label];
    if (rows.length === 0) {
      console.log("  (none)");
      continue;
    }
    for (const row of rows) {
      const ids = row.connection_id_candidates.join(", ") || "(none)";
      console.log(`  - ${row.provider} → ${ids}`);
    }
  }
  process.exit(0);
}

if (jsonOut) {
  console.log(JSON.stringify(report, null, 2));
} else {
  console.log("=== P0.6 pre-flight freeze hints (operator) ===");
  console.log(`tenant: ${tenant}`);
  console.log("");
  console.log("Eligible Customer Zero MCP surface:");
  for (const id of eligibleSurface) console.log(`  - ${id}`);
  console.log("");
  console.log("CRM hints (eligible surface only):");
  for (const row of report.suggested_freeze_mapping.crm) {
    console.log(
      `  - ${row.provider} → connection_id candidates: ${row.connection_id_candidates.join(", ") || "(none)"}`
    );
  }
  console.log("");
  console.log("Communication hints (eligible surface only):");
  for (const row of report.suggested_freeze_mapping.communication) {
    console.log(
      `  - ${row.provider} → connection_id candidates: ${row.connection_id_candidates.join(", ") || "(none)"}`
    );
  }
  console.log("");
  console.log("Support hints (One Access confirmation required — not eligible MCP surface):");
  if (report.suggested_freeze_mapping.support.length === 0) {
    console.log("  - (no tenant auth_bindings for zendesk/intercom/hubspot/linear)");
  }
  for (const row of report.suggested_freeze_mapping.support) {
    const state = row.profile_state ? ` [${row.profile_state}]` : "";
    console.log(
      `  - ${row.provider}${state} → connection_id candidates: ${row.connection_id_candidates.join(", ") || "(none)"}`
    );
    if (row.note) console.log(`      note: ${row.note}`);
  }
  console.log("");
  console.log("Operator notes:");
  for (const note of report.operator_notes) console.log(`  - ${note}`);
}

process.exit(0);
