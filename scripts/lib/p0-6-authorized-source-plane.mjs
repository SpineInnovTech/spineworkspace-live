/**
 * Capability-First authorized multi-source plane for P0.6.
 *
 * Precedence: host-controlled → managed provider → IW-native (exceptional).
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
 * @typedef {{ provider: string, connection_id?: string, host_id?: string, ownership: 'host'|'managed'|'iw-native' }} SourceCandidate
 */

function categoryForProvider(provider) {
  const p = normalizeD1Provider(provider) || provider;
  if (ELIGIBLE_CRM.has(p) || ELIGIBLE_CRM.has(provider)) return "crm";
  if (ELIGIBLE_COMM.has(p) || ELIGIBLE_COMM.has(provider)) return "communication";
  if (ELIGIBLE_SUPPORT.has(p) || ELIGIBLE_SUPPORT.has(provider)) return "support";
  return null;
}

/**
 * Parse host-estate evidence JSON into category candidates.
 * Accepts:
 *   { hosts: [{ id, state, connectors: [{ provider, connection_id }] }] }
 *   { hosts: [{ id, state, summary, external_accounts: string[] }] }
 *   Gateway GET /host-estate shape with hosts[].state === 'reported'
 */
export function parseHostEstateEvidence(data) {
  if (!data || typeof data !== "object") return { hosts: [], candidates: [] };
  const hosts = Array.isArray(data.hosts) ? data.hosts : [];
  /** @type {SourceCandidate[]} */
  const candidates = [];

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
      candidates.push({
        provider: normalizeD1Provider(provider) || provider,
        connection_id: c.connection_id ?? c.id ?? `host:${hostId}:${provider}`,
        host_id: hostId,
        ownership: "host",
      });
    }

    const accounts = Array.isArray(host.external_accounts)
      ? host.external_accounts
      : Array.isArray(host.externalAccounts)
        ? host.externalAccounts
        : [];
    for (const acct of accounts) {
      const provider = typeof acct === "string" ? acct : acct.provider;
      if (!provider) continue;
      candidates.push({
        provider: normalizeD1Provider(provider) || provider,
        connection_id:
          (typeof acct === "object" && (acct.connection_id ?? acct.id)) ||
          `host:${hostId}:${provider}`,
        host_id: hostId,
        ownership: "host",
      });
    }
  }

  return { hosts, candidates };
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

  function categoryStatus(name) {
    const b = buckets[name];
    const hostN = b.host.length;
    const managedN = b.managed.length;
    const iwN = b["iw-native"].length;
    const freezeN = b.freeze.length;
    const ready = hostN + managedN + iwN + freezeN > 0;
    const preferred =
      hostN > 0 ? "host" : managedN > 0 ? "managed" : iwN > 0 ? "iw-native" : freezeN > 0 ? "freeze" : null;
    return {
      ready,
      preferred_plane: preferred,
      host_count: hostN,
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

  return {
    program: "P0.6-authorized-source-plane",
    precedence: ["host", "managed", "iw-native"],
    ready,
    categories: { crm, support, communication },
    host_hosts_seen: host.hosts.length,
    warnings: [
      ...(iwNativeOnly
        ? [
            "All sources currently IW-native (D1) — prefer host discovery or managed bindings to avoid siloed IW-owned connections (Capability-First).",
          ]
        : []),
      ...(!crm.ready
        ? ["CRM not authorized on any plane (host estate / managed / IW-native D1 / freeze)"]
        : []),
      ...(!support.ready
        ? ["Support not authorized on any plane — resolve via host binding or One Access"]
        : []),
      ...(!communication.ready
        ? ["Communication not authorized on any plane (host estate / managed / IW-native D1 / freeze)"]
        : []),
    ],
    canon:
      "SpineWorkspace does not own connectors as primary model. Discover host-connected + managed capabilities; IW-native Nango/D1 is exceptional.",
  };
}
