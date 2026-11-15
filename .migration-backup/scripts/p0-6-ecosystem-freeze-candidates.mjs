#!/usr/bin/env node
/**
 * Build an operator template for P0.6 pre-flight freeze fields.
 *
 * Merges (Capability-First precedence):
 *   1) Host estate authenticated bindings (preferred)
 *   2) Registry / ecosystem-graph hints
 *   3) D1 IW-native observational candidates (exceptional)
 *
 * Does NOT write the freeze — emits a JSON template for One Access confirmation.
 * Never invents siloed IW OAuth connection ids.
 *
 * Usage:
 *   node scripts/p0-6-ecosystem-freeze-candidates.mjs
 *   node scripts/p0-6-ecosystem-freeze-candidates.mjs --json
 *   node scripts/p0-6-ecosystem-freeze-candidates.mjs --write-template docs/evidence/2026-10-03/p0-6-preflight-freeze-operator-template.json
 */
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildHostFreezeCandidates } from "./lib/p0-6-host-freeze-candidates.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const jsonOut = process.argv.includes("--json");
const writeIdx = process.argv.indexOf("--write-template");
const writePath = writeIdx >= 0 ? process.argv[writeIdx + 1] : null;
const fromD1Idx = process.argv.indexOf("--from-d1-json");
const fromD1Path =
  fromD1Idx >= 0
    ? process.argv[fromD1Idx + 1]
    : join(root, "docs/evidence/2026-10-03/p0-6-d1-freeze-candidates.json");
const hostIdx = process.argv.indexOf("--host-json");
const hostPath =
  hostIdx >= 0
    ? process.argv[hostIdx + 1]
    : join(root, "docs/evidence/2026-10-03/p0-6-host-estate-snapshot.json");
const managedIdx = process.argv.indexOf("--managed-json");
const managedPath =
  managedIdx >= 0
    ? process.argv[managedIdx + 1]
    : join(root, "docs/evidence/2026-10-03/p0-6-composio-connection-status.json");

function runJson(script, args) {
  try {
    const out = execFileSync("node", [script, ...args], {
      cwd: root,
      encoding: "utf8",
    });
    return JSON.parse(out);
  } catch (e) {
    const out = e.stdout?.trim();
    if (out) return JSON.parse(out);
    throw e;
  }
}

function loadJson(path) {
  const abs = path.startsWith("/") ? path : join(root, path);
  if (!existsSync(abs)) return null;
  try {
    return JSON.parse(readFileSync(abs, "utf8"));
  } catch {
    return null;
  }
}

const hints = runJson("scripts/p0-6-preflight-hints.mjs", ["--summary", "--json"]);
let d1 = null;
try {
  d1 = runJson("scripts/p0-6-d1-freeze-candidates.mjs", [
    "--from-json",
    fromD1Path,
    "--json",
  ]);
} catch {
  d1 = null;
}

const hostEstate = loadJson(hostPath);
const managed = loadJson(managedPath);
const hostFreeze = buildHostFreezeCandidates({
  host: hostEstate,
  managed,
  d1: d1 ? { d1_connections: d1.d1_connections ?? [] } : null,
});

function registryCandidates(rows) {
  return (rows ?? []).map((row) => ({
    provider: row.provider,
    connection_id_candidates: row.connection_id_candidates ?? [],
    confidence: row.confidence ?? "registry_hint_only",
    profile_state: row.profile_state ?? null,
    ownership: "registry_hint",
  }));
}

function mergeProviderField(registryRows, hostAuthorized, hostPending, managedActive, managedPending) {
  return {
    value: null,
    host_candidates: hostAuthorized,
    host_pending_reauth: hostPending,
    managed_candidates: managedActive,
    managed_pending: managedPending,
    registry_candidates: registryCandidates(registryRows),
    source: "one_access",
  };
}

function connectionIdField(registryRows, hostAuthorized, hostPending, managedActive, managedPending) {
  const hostIds = hostAuthorized.flatMap((c) => c.connection_id_candidates ?? []);
  const managedIds = managedActive.flatMap((c) => c.connection_id_candidates ?? []);
  const pendingIds = hostPending.flatMap((c) => c.connection_id_candidates ?? []);
  return {
    value: null,
    host_candidates: hostAuthorized,
    host_pending_reauth: hostPending,
    managed_candidates: managedActive,
    managed_pending: managedPending,
    observational_candidates: [...new Set([...hostIds, ...managedIds])],
    pending_reauth_connection_ids: [...new Set([...pendingIds])],
    registry_candidates: registryCandidates(registryRows),
    source: "one_access",
  };
}

const template = {
  schema: "p0-6-preflight-freeze-operator-v1",
  tenant: "iw-customer-zero",
  confirmed_by_one_access: false,
  confirmed_at: null,
  confirmed_by: null,
  ownership_model: "discover-host-and-managed-only",
  instructions: [
    "Prefer host_candidates (authenticated host estate), then managed_candidates (Composio), over registry/IW-native D1.",
    "host_pending_reauth = discovered on host but unauthorized/degraded — re-auth on the host; do NOT open siloed IW Nango OAuth.",
    "managed_pending = Composio OAuth initiated but not active — complete managed auth; credentials stay with managed plane.",
    "Complete only after One Access confirms authorized bindings for this tenant.",
    "Set field values below, then set confirmed_by_one_access=true.",
    "Apply: node scripts/p0-6-preflight-apply.mjs --from <this-file> --confirm-one-access",
    "Validate: node scripts/p0-6-preflight-validate.mjs",
  ],
  fields: {
    workspace: {
      value: null,
      observational_candidates: d1?.candidates?.workspace?.values ?? [],
      source: "one_access",
    },
    user: {
      value: null,
      observational_candidates: d1?.candidates?.user?.values ?? [],
      source: "one_access",
    },
    role: {
      value: null,
      source: "one_access",
    },
    "host.type": {
      value: null,
      observational_candidates: hostFreeze.host.type_candidates,
      source: "one_access",
    },
    "host.installation_id": {
      value: null,
      observational_candidates: hostFreeze.host.installation_id_candidates,
      source: "one_access",
    },
    "crm.provider": mergeProviderField(
      hints.summary?.crm,
      hostFreeze.crm.authorized,
      hostFreeze.crm.pending,
      hostFreeze.crm.managed_active ?? [],
      hostFreeze.crm.managed_pending ?? []
    ),
    "crm.connection_id": connectionIdField(
      hints.summary?.crm,
      hostFreeze.crm.authorized,
      hostFreeze.crm.pending,
      hostFreeze.crm.managed_active ?? [],
      hostFreeze.crm.managed_pending ?? []
    ),
    "support.provider": mergeProviderField(
      hints.summary?.support,
      hostFreeze.support.authorized,
      hostFreeze.support.pending,
      hostFreeze.support.managed_active ?? [],
      hostFreeze.support.managed_pending ?? []
    ),
    "support.connection_id": connectionIdField(
      hints.summary?.support,
      hostFreeze.support.authorized,
      hostFreeze.support.pending,
      hostFreeze.support.managed_active ?? [],
      hostFreeze.support.managed_pending ?? []
    ),
    "communication.provider": mergeProviderField(
      hints.summary?.communication,
      hostFreeze.communication.authorized,
      hostFreeze.communication.pending,
      hostFreeze.communication.managed_active ?? [],
      hostFreeze.communication.managed_pending ?? []
    ),
    "communication.artifact_id": {
      value: null,
      observational_candidates: [
        ...hostFreeze.communication.authorized.flatMap((c) => c.connection_id_candidates ?? []),
        ...(hostFreeze.communication.managed_active ?? []).flatMap(
          (c) => c.connection_id_candidates ?? []
        ),
      ],
      host_candidates: hostFreeze.communication.authorized,
      managed_candidates: hostFreeze.communication.managed_active ?? [],
      source: "one_access",
    },
    "work.work_id": {
      value: null,
      source: "live_trace",
    },
    "goal.objective_id": {
      value: null,
      source: "live_trace",
    },
    "goal.goal_id": {
      value: null,
      source: "live_trace",
    },
    "goal.kpi_id": {
      value: null,
      source: "live_trace",
    },
    "trace_lineage_template.trace_id": {
      value: null,
      source: "live_trace",
    },
    "trace_lineage_template.work_id": {
      value: null,
      source: "live_trace",
    },
  },
  host_plane: {
    plane_ready: hostFreeze.plane_ready,
    warnings: hostFreeze.warnings,
    inputs: {
      host: hostPath.replace(root + "/", ""),
      managed: managedPath.replace(root + "/", ""),
    },
  },
  boundary:
    "Host candidates from authenticated host estate; managed candidates from active Composio accounts; managed_pending until OAuth completes. Do not certify until One Access confirms. Do not create siloed IW-owned OAuth.",
};

/**
 * Attach proposed_value for plane-ready bindings. Never sets value / confirmed_by_one_access.
 * Operator copies proposed_value → value after One Access confirm.
 */
function attachProposedValues(tpl, freeze, d1Report) {
  const fields = tpl.fields;
  const ws = d1Report?.candidates?.workspace?.values?.[0];
  const user = d1Report?.candidates?.user?.values?.[0];
  if (ws) {
    fields.workspace.proposed_value = ws;
    fields.workspace.proposal_reason = "d1_observational_workspace";
  }
  if (user) {
    fields.user.proposed_value = user;
    fields.user.proposal_reason = "d1_observational_user";
  }

  const hostTypes = freeze.host.type_candidates ?? [];
  if (hostTypes.includes("devin")) {
    fields["host.type"].proposed_value = "devin";
    fields["host.type"].proposal_reason = "host_estate_reported";
  }
  const installIds = freeze.host.installation_id_candidates ?? [];
  const devinInstall = installIds.find((id) => String(id).startsWith("hr_devin_"));
  if (devinInstall) {
    fields["host.installation_id"].proposed_value = devinInstall;
    fields["host.installation_id"].proposal_reason = "host_estate_report_id";
  }

  const supportManaged = freeze.support.managed_active ?? [];
  const linear = supportManaged.find((c) => c.provider === "linear" && c.status === "active");
  if (linear) {
    fields["support.provider"].proposed_value = "linear";
    fields["support.provider"].proposal_reason = "managed_composio_active";
    fields["support.connection_id"].proposed_value =
      linear.connection_id_candidates?.[0] ?? null;
    fields["support.connection_id"].proposal_reason = "managed_composio_active";
  }

  const commHost = freeze.communication.authorized ?? [];
  const primaryComm =
    commHost.find((c) => c.provider === "customer-io") ?? commHost[0] ?? null;
  if (primaryComm) {
    fields["communication.provider"].proposed_value = primaryComm.provider;
    fields["communication.provider"].proposal_reason = "host_estate_authenticated";
    fields["communication.artifact_id"].proposed_value =
      primaryComm.connection_id_candidates?.[0] ?? null;
    fields["communication.artifact_id"].proposal_reason = "host_estate_authenticated";
  }

  // CRM: only propose when authorized on host or managed-active (never pending OAuth).
  const crmHost = freeze.crm.authorized?.[0];
  const crmManaged = freeze.crm.managed_active?.[0];
  if (crmHost) {
    fields["crm.provider"].proposed_value = crmHost.provider;
    fields["crm.provider"].proposal_reason = "host_estate_authenticated";
    fields["crm.connection_id"].proposed_value =
      crmHost.connection_id_candidates?.[0] ?? null;
    fields["crm.connection_id"].proposal_reason = "host_estate_authenticated";
  } else if (crmManaged) {
    fields["crm.provider"].proposed_value = crmManaged.provider;
    fields["crm.provider"].proposal_reason = "managed_composio_active";
    fields["crm.connection_id"].proposed_value =
      crmManaged.connection_id_candidates?.[0] ?? null;
    fields["crm.connection_id"].proposal_reason = "managed_composio_active";
  } else {
    fields["crm.provider"].proposed_value = null;
    fields["crm.provider"].proposal_blocked =
      "CRM not authorized — re-auth Pipedrive on Devin host OR complete managed Composio Pipedrive/HubSpot OAuth";
    fields["crm.connection_id"].proposed_value = null;
    fields["crm.connection_id"].proposal_blocked =
      "CRM connection_id unavailable until host re-auth or managed Pipedrive/HubSpot active";
  }

  // Include CRM when host/managed plane authorizes it — otherwise plane-ready CRM
  // proposed_value would be invisible to proposed_ready_fields.
  const proposedReady = [
    "host.type",
    "host.installation_id",
    "support.provider",
    "support.connection_id",
    "communication.provider",
    "communication.artifact_id",
    "crm.provider",
    "crm.connection_id",
  ].filter((k) => fields[k]?.proposed_value != null);

  tpl.proposed_ready_fields = proposedReady;
  tpl.proposed_blocked_fields = ["crm.provider", "crm.connection_id"].filter(
    (k) => fields[k]?.proposal_blocked
  );
  tpl.instructions = [
    ...tpl.instructions,
    "proposed_value = Capability-First recommendation from host/managed plane — copy to value only after One Access confirms.",
    "Do not set confirmed_by_one_access until CRM is authorized (or explicitly waived) and all required values are set.",
  ];
  return tpl;
}

attachProposedValues(template, hostFreeze, d1);

if (writePath) {
  const abs = writePath.startsWith("/") ? writePath : join(root, writePath);
  writeFileSync(abs, `${JSON.stringify(template, null, 2)}\n`, "utf8");
  // Keep stdout JSON-clean when --json is set (refresh pipeline parses stdout).
  if (jsonOut) {
    console.error(`Wrote ${abs}`);
  } else {
    console.log(`Wrote ${abs}`);
  }
}

if (jsonOut) {
  console.log(JSON.stringify(template, null, 2));
} else if (!writePath) {
  console.log("=== P0.6 ecosystem freeze candidates (operator template) ===");
  console.log(`tenant: ${template.tenant}`);
  console.log(`ownership_model: ${template.ownership_model}`);
  console.log(`confirmed_by_one_access: ${template.confirmed_by_one_access}`);
  console.log(`host_plane_ready: ${hostFreeze.plane_ready}`);
  console.log("");
  for (const [field, meta] of Object.entries(template.fields)) {
    const hostAuth = meta.host_candidates?.length
      ? meta.host_candidates
          .map((r) => `${r.provider}[${(r.connection_id_candidates ?? []).join("|")}]`)
          .join("; ")
      : null;
    const hostPending = meta.host_pending_reauth?.length
      ? meta.host_pending_reauth
          .map((r) => `${r.provider}(reauth:${r.authorization_status})`)
          .join("; ")
      : null;
    const managedAuth = meta.managed_candidates?.length
      ? meta.managed_candidates
          .map((r) => `${r.provider}[${(r.connection_id_candidates ?? []).join("|")}]`)
          .join("; ")
      : null;
    const managedPending = meta.managed_pending?.length
      ? meta.managed_pending.map((r) => `${r.provider}(${r.status})`).join("; ")
      : null;
    const obs = meta.observational_candidates?.length
      ? meta.observational_candidates.join(", ")
      : null;
    const reg = meta.registry_candidates?.length
      ? meta.registry_candidates
          .map(
            (r) =>
              `${r.provider}[${(r.connection_id_candidates ?? []).join("|") || "no-id"}]`
          )
          .join("; ")
      : null;
    const parts = [
      hostAuth ? `host=${hostAuth}` : null,
      hostPending ? `host_pending=${hostPending}` : null,
      managedAuth ? `managed=${managedAuth}` : null,
      managedPending ? `managed_pending=${managedPending}` : null,
      obs ? `obs=${obs}` : null,
      reg ? `registry=${reg}` : null,
    ].filter(Boolean);
    console.log(`  ${field}: ${parts.join(" | ") || "(none)"}`);
  }
  console.log("");
  console.log(`boundary: ${template.boundary}`);
}

process.exit(0);
