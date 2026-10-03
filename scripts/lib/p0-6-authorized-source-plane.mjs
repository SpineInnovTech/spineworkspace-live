/**
 * Capability-First authorized multi-source plane for P0.6.
 *
 * Precedence: host-controlled → managed provider → IW-native (exceptional).
 * SpineWorkspace does not own connectors. Discover already-connected host
 * estate and managed provider bindings; do not recreate siloed IW OAuth.
 * D1 tenant_connections is IW-native custody evidence — not the universal gate.
 */

import { normalizeD1Provider } from "./p0-6-provider-aliases.mjs";

export const ELIGIBLE_CRM = new Set(["apollo", "pipedrive-openapi", "pipedrive", "hubspot", "salesforce"]);
export const ELIGIBLE_COMM = new Set([
  "gmail",
  "google-mail",
  "google-calendar",
  "google-workspace",
  "outlook",
  "customer-io",
  "mailerlite",
]);
export const ELIGIBLE_SUPPORT = new Set([
  "zendesk",
  "intercom",
  "freshdesk",
  "hubspot",
  "linear",
  "jira",
]);

/**
 * @typedef {{ provider: string, connection_id?: string, host_id?: string, ownership: 'host'|'managed'|'iw-native', authorization_status?: string }} SourceCandidate
 */

function categoryForProvider(provider) {
  const p = normalizeD1Provider(provider) || provider;
  if (ELIGIBLE_CRM.has(p) || ELIGIBLE_CRM.has(provider)) return "crm";
  if (ELIGIBLE_COMM.has(p) || ELIGIBLE_COMM.has(provider)) return "communication";
  if (ELIGIBLE_SUPPORT.has(p) || ELIGIBLE_SUPPORT.has(provider)) return "support";
  return null;
}

/**
 * Host connector counts toward the authorized plane only when it is usable
 * on the host — not merely listed. Unauthorized / degraded attachments are
 * discovered for operator re-auth on the host; they must not drive siloed
 * IW-owned Nango OAuth.
 *
 * Missing authorization_status (legacy host-estate-report) remains eligible
 * when status is connected/attached/active and health is not degraded.
 */
export function isHostConnectorAuthorized(connector) {
  if (!connector || typeof connector !== "object") return false;
  const auth = String(connector.authorization_status ?? "").toLowerCase();
  const status = String(connector.status ?? "").toLowerCase();
  const health = String(connector.health ?? "").toLowerCase();

  if (auth === "unauthorized" || auth === "revoked" || auth === "denied") return false;
  if (health === "degraded" || health === "unhealthy" || health === "failed") return false;
  if (status === "disconnected" || status === "error" || status === "failed") return false;

  if (auth === "authenticated" || auth === "host_owned" || auth === "authorized") return true;
  // Explicit unknown = discovered but not proven usable — exclude from ready plane
  if (auth === "unknown") return false;
  // Legacy reports without auth probe: treat connected/attached as eligible
  if (!auth) {
    return (
      status === "" ||
      status === "connected" ||
      status === "attached" ||
      status === "active" ||
      status === "discovered"
    );
  }
  return false;
}

/**
 * Parse host-estate evidence JSON into category candidates.
 * Accepts:
 *   { hosts: [{ id, state, connectors: [{ provider, connection_id }] }] }
 *   { hosts: [{ id, state, summary, external_accounts: string[] }] }
 *   Gateway GET /host-estate shape with hosts[].state === 'reported'
 */
export function parseHostEstateEvidence(data) {
  if (!data || typeof data !== "object") {
    return { hosts: [], candidates: [], discovered_not_authorized: [] };
  }
  const hosts = Array.isArray(data.hosts) ? data.hosts : [];
  /** @type {SourceCandidate[]} */
  const candidates = [];
  /** @type {SourceCandidate[]} */
  const discovered_not_authorized = [];

  for (const host of hosts) {
    const hostId = host.id ?? host.host ?? "unknown";
    const reported = host.state === "reported" || host.status === "discovered";
    if (!reported && !Array.isArray(host.connectors) && !Array.isArray(host.external_accounts)) {
      continue;
    }

    const connectors = Array.isArray(host.connectors) ? host.connectors : [];
    for (const c of connectors) {
      const provider = c.provider ?? c.provider_config_key ?? c.id;
      if (!provider) continue;
      const row = {
        provider: normalizeD1Provider(provider) || provider,
        connection_id: c.connection_id ?? c.id ?? `host:${hostId}:${provider}`,
        host_id: hostId,
        ownership: "host",
        authorization_status: c.authorization_status,
        health: c.health,
        status: c.status,
      };
      if (isHostConnectorAuthorized(c)) {
        candidates.push(row);
      } else {
        discovered_not_authorized.push(row);
      }
    }

    const accounts = Array.isArray(host.external_accounts)
      ? host.external_accounts
      : Array.isArray(host.externalAccounts)
        ? host.externalAccounts
        : [];
    for (const acct of accounts) {
      const provider = typeof acct === "string" ? acct : acct.provider;
      if (!provider) continue;
      const authShape =
        typeof acct === "object"
          ? acct
          : { provider, status: "connected", authorization_status: "host_owned" };
      const row = {
        provider: normalizeD1Provider(provider) || provider,
        connection_id:
          (typeof acct === "object" && (acct.connection_id ?? acct.id)) ||
          `host:${hostId}:${provider}`,
        host_id: hostId,
        ownership: "host",
        authorization_status:
          typeof acct === "object" ? acct.authorization_status : "host_owned",
      };
      if (isHostConnectorAuthorized(authShape)) {
        candidates.push(row);
      } else {
        discovered_not_authorized.push(row);
      }
    }
  }

  return { hosts, candidates, discovered_not_authorized };
}

/**
 * Parse managed-provider evidence (Composio/Pipedream-style).
 * Accepts { accounts: [{ toolkit|provider, status, account_id }] } or toolkit map.
 */
export function parseManagedProviderEvidence(data) {
  /** @type {SourceCandidate[]} */
  const candidates = [];
  if (!data || typeof data !== "object") return { candidates };

  const accounts = Array.isArray(data.accounts) ? data.accounts : [];
  for (const a of accounts) {
    const status = (a.status ?? "").toLowerCase();
    if (status && status !== "active" && status !== "connected" && status !== "healthy") continue;
    const provider = a.provider ?? a.toolkit ?? a.name;
    if (!provider) continue;
    candidates.push({
      provider: normalizeD1Provider(provider) || provider,
      connection_id: a.account_id ?? a.connection_id ?? a.id,
      ownership: "managed",
    });
  }

  if (data.results && typeof data.results === "object") {
    for (const [toolkit, row] of Object.entries(data.results)) {
      const list = Array.isArray(row?.accounts) ? row.accounts : [];
      for (const a of list) {
        const status = (a.status ?? row.status ?? "").toLowerCase();
        if (status !== "active" && status !== "connected") continue;
        candidates.push({
          provider: normalizeD1Provider(toolkit) || toolkit,
          connection_id: a.id ?? a.account_id,
          ownership: "managed",
        });
      }
    }
  }

  return { candidates };
}

/**
 * Parse D1 freeze-candidates report into IW-native candidates.
 */
export function parseD1PlaneEvidence(d1Report) {
  /** @type {SourceCandidate[]} */
  const candidates = [];
  const rows = Array.isArray(d1Report?.d1_connections) ? d1Report.d1_connections : [];
  for (const row of rows) {
    const provider = normalizeD1Provider(row.provider) || row.provider;
    if (!provider) continue;
    candidates.push({
      provider,
      connection_id: row.id,
      ownership: "iw-native",
    });
  }
  return { candidates };
}

/**
 * Parse One Access–confirmed freeze fields as the confirmed plane.
 */
export function parseFreezePlaneEvidence(freezeFields) {
  /** @type {SourceCandidate[]} */
  const candidates = [];
  if (!freezeFields || typeof freezeFields !== "object") return { candidates };

  const pairs = [
    ["crm", freezeFields.crm_provider ?? freezeFields["crm.provider"], freezeFields.crm_connection_id ?? freezeFields["crm.connection_id"]],
    ["support", freezeFields.support_provider ?? freezeFields["support.provider"], freezeFields.support_connection_id ?? freezeFields["support.connection_id"]],
    ["communication", freezeFields.communication_provider ?? freezeFields["communication.provider"], freezeFields.communication_connection_id ?? freezeFields["communication.connection_id"]],
  ];

  for (const [category, provider, connectionId] of pairs) {
    if (!provider || provider === "null") continue;
    candidates.push({
      provider: normalizeD1Provider(String(provider)) || String(provider),
      connection_id: connectionId && connectionId !== "null" ? String(connectionId) : undefined,
      ownership: freezeFields.ownership_hint ?? "host",
      category,
    });
  }
  return { candidates };
}

function bucketByCategory(candidates) {
  const buckets = {
    crm: { host: [], managed: [], "iw-native": [], freeze: [] },
    support: { host: [], managed: [], "iw-native": [], freeze: [] },
    communication: { host: [], managed: [], "iw-native": [], freeze: [] },
  };

  for (const c of candidates) {
    const cat = c.category ?? categoryForProvider(c.provider);
    if (!cat || !buckets[cat]) continue;
    const plane = c.from_freeze ? "freeze" : c.ownership;
    if (!buckets[cat][plane]) buckets[cat][plane] = [];
    buckets[cat][plane].push(c);
  }
  return buckets;
}

/**
 * Evaluate whether CRM + support + communication are authorized on any plane.
 *
 * @param {{ host?: object, managed?: object, d1?: object, freeze?: object }} inputs
 */
export function evaluateAuthorizedSourcePlane(inputs = {}) {
  const host = parseHostEstateEvidence(inputs.host);
  const managed = parseManagedProviderEvidence(inputs.managed);
  const d1 = parseD1PlaneEvidence(inputs.d1);
  const freezeParsed = parseFreezePlaneEvidence(inputs.freeze);
  const freezeCandidates = freezeParsed.candidates.map((c) => ({
    ...c,
    from_freeze: true,
  }));

  const all = [
    ...host.candidates,
    ...managed.candidates,
    ...d1.candidates,
    ...freezeCandidates,
  ];

  const buckets = bucketByCategory(all);
  const notAuthBuckets = bucketByCategory(host.discovered_not_authorized ?? []);

  function categoryStatus(name) {
    const b = buckets[name];
    const hostN = b.host.length;
    const managedN = b.managed.length;
    const iwN = b["iw-native"].length;
    const freezeN = b.freeze.length;
    const ready = hostN + managedN + iwN + freezeN > 0;
    const preferred =
      hostN > 0 ? "host" : managedN > 0 ? "managed" : iwN > 0 ? "iw-native" : freezeN > 0 ? "freeze" : null;
    const hostDiscoveredNotAuth = (notAuthBuckets[name]?.host ?? []).length;
    return {
      ready,
      preferred_plane: preferred,
      host_count: hostN,
      host_discovered_not_authorized: hostDiscoveredNotAuth,
      managed_count: managedN,
      iw_native_count: iwN,
      freeze_confirmed_count: freezeN,
      candidates: [...b.host, ...b.managed, ...b["iw-native"], ...b.freeze],
    };
  }

  const crm = categoryStatus("crm");
  const support = categoryStatus("support");
  const communication = categoryStatus("communication");

  const ready =
    crm.ready && support.ready && communication.ready;

  const iwNativeOnly =
    crm.preferred_plane === "iw-native" &&
    communication.preferred_plane === "iw-native" &&
    (support.preferred_plane === "iw-native" || support.preferred_plane === "freeze");

  const hostNeedsReauth =
    (crm.host_discovered_not_authorized ?? 0) +
      (support.host_discovered_not_authorized ?? 0) +
      (communication.host_discovered_not_authorized ?? 0) >
    0;

  return {
    program: "P0.6-authorized-source-plane",
    precedence: ["host", "managed", "iw-native"],
    ownership_model: "discover-host-and-managed-only",
    ready,
    categories: { crm, support, communication },
    host_hosts_seen: host.hosts.length,
    host_discovered_not_authorized: host.discovered_not_authorized ?? [],
    warnings: [
      ...(iwNativeOnly
        ? [
            "All sources currently IW-native (D1) — SpineWorkspace must not own siloed connectors. Re-auth on host or bind managed; do not create parallel IW Nango OAuth.",
          ]
        : []),
      ...(hostNeedsReauth
        ? [
            "Host estate discovered attached connectors that are unauthorized/degraded — re-authorize on the host (owner of the ecosystem connection). Do not create siloed IW-owned OAuth for the same providers.",
          ]
        : []),
      ...(!crm.ready
        ? ["CRM not authorized on any plane (host estate / managed / IW-native D1 / freeze)"]
        : []),
      ...(!support.ready
        ? ["Support not authorized on any plane — resolve via host binding or managed provider (not IW-owned silo)"]
        : []),
      ...(!communication.ready
        ? ["Communication not authorized on any plane (host estate / managed / IW-native D1 / freeze)"]
        : []),
    ],
    canon:
      "SpineWorkspace does not own connectors. Discover already-connected host estate and managed provider bindings; IW-native Nango/D1 is exceptional. Siloed IW OAuth recreates market commodity integrations and is of no strategic use.",
  };
}
