/**
 * Derive proposed (unconfirmed) freeze candidates from host estate /
 * managed provider / authorized-source-plane evidence.
 * Capability-First: host → managed → IW-native exceptional.
 * Never invent IW-owned OAuth connection ids.
 */

import {
  evaluateAuthorizedSourcePlane,
  ELIGIBLE_CRM,
  ELIGIBLE_COMM,
  ELIGIBLE_SUPPORT,
} from "./p0-6-authorized-source-plane.mjs";
import { normalizeD1Provider } from "./p0-6-provider-aliases.mjs";

function eligibleMatch(provider, eligible) {
  const p = normalizeD1Provider(provider) || provider;
  return eligible.has(p) || eligible.has(provider) || [...eligible].some((e) => p?.includes?.(e));
}

/**
 * Parse Composio-style managed evidence into active + pending-oauth candidates.
 * @param {object|null} managed
 */
export function buildManagedFreezeCandidates(managed) {
  const empty = { crm: { active: [], pending: [] }, support: { active: [], pending: [] }, communication: { active: [], pending: [] } };
  if (!managed || typeof managed !== "object") return empty;

  const buckets = {
    crm: { active: [], pending: [] },
    support: { active: [], pending: [] },
    communication: { active: [], pending: [] },
  };

  function categoryFor(provider) {
    if (eligibleMatch(provider, ELIGIBLE_CRM)) return "crm";
    if (eligibleMatch(provider, ELIGIBLE_SUPPORT)) return "support";
    if (eligibleMatch(provider, ELIGIBLE_COMM)) return "communication";
    return null;
  }

  const results = managed.results && typeof managed.results === "object" ? managed.results : {};
  for (const [toolkit, row] of Object.entries(results)) {
    const cat = categoryFor(toolkit);
    if (!cat) continue;
    const list = Array.isArray(row?.accounts) ? row.accounts : [];
    if (list.length === 0) {
      const toolkitStatus = String(row?.status ?? "").toLowerCase();
      if (toolkitStatus === "initiated" || toolkitStatus === "initializing") {
        buckets[cat].pending.push({
          provider: normalizeD1Provider(toolkit) || toolkit,
          connection_id_candidates: [],
          confidence: "managed_oauth_pending",
          status: toolkitStatus,
          ownership: "managed",
          operator_action: "Complete Composio OAuth — credentials stay with managed plane; do not open IW Nango",
        });
      }
      continue;
    }
    for (const a of list) {
      const status = String(a.status ?? row.status ?? "").toLowerCase();
      const entry = {
        provider: normalizeD1Provider(toolkit) || toolkit,
        connection_id_candidates: a.id || a.account_id ? [String(a.id ?? a.account_id)] : [],
        confidence:
          status === "active" || status === "connected"
            ? "managed_active"
            : "managed_oauth_pending",
        status,
        alias: a.alias ?? null,
        ownership: "managed",
      };
      if (status === "active" || status === "connected") {
        buckets[cat].active.push(entry);
      } else {
        buckets[cat].pending.push({
          ...entry,
          operator_action:
            "Complete Composio OAuth — credentials stay with managed plane; do not open IW Nango",
        });
      }
    }
  }

  return buckets;
}

/**
 * @param {{ host?: object, managed?: object, d1?: object }} inputs
 */
export function buildHostFreezeCandidates(inputs = {}) {
  const plane = evaluateAuthorizedSourcePlane(inputs);
  const hostData = inputs.host && typeof inputs.host === "object" ? inputs.host : { hosts: [] };
  const hosts = Array.isArray(hostData.hosts) ? hostData.hosts : [];

  const hostTypes = [];
  const installationIds = [];
  for (const h of hosts) {
    if (h.id) hostTypes.push(String(h.id));
    if (h.report_id) installationIds.push(String(h.report_id));
    if (h.installation_id) installationIds.push(String(h.installation_id));
  }

  function fromCategory(catName, eligible) {
    const cat = plane.categories?.[catName];
    const authorized = (cat?.candidates ?? [])
      .filter((c) => c.ownership === "host")
      .filter((c) => eligibleMatch(c.provider, eligible))
      .map((c) => ({
        provider: c.provider,
        connection_id_candidates: c.connection_id ? [c.connection_id] : [],
        confidence: "host_estate_authenticated",
        authorization_status: c.authorization_status ?? "authenticated",
        host_id: c.host_id ?? null,
        ownership: "host",
      }));

    const pending = (plane.host_discovered_not_authorized ?? [])
      .filter((c) => eligibleMatch(c.provider, eligible))
      .map((c) => ({
        provider: c.provider,
        connection_id_candidates: c.connection_id ? [c.connection_id] : [],
        confidence: "host_estate_discovered_not_authorized",
        authorization_status: c.authorization_status ?? "unknown",
        health: c.health ?? null,
        host_id: c.host_id ?? null,
        ownership: "host",
        operator_action: "Re-authorize on the host — do not create siloed IW Nango OAuth",
      }));

    return { authorized, pending };
  }

  const crm = fromCategory("crm", ELIGIBLE_CRM);
  const support = fromCategory("support", ELIGIBLE_SUPPORT);
  const communication = fromCategory("communication", ELIGIBLE_COMM);
  const managed = buildManagedFreezeCandidates(inputs.managed);

  return {
    schema: "p0-6-host-freeze-candidates/1",
    ownership_model: "discover-host-and-managed-only",
    plane_ready: plane.ready,
    host: {
      type_candidates: [...new Set(hostTypes)],
      installation_id_candidates: [...new Set(installationIds)],
    },
    crm: { ...crm, managed_active: managed.crm.active, managed_pending: managed.crm.pending },
    support: {
      ...support,
      managed_active: managed.support.active,
      managed_pending: managed.support.pending,
    },
    communication: {
      ...communication,
      managed_active: managed.communication.active,
      managed_pending: managed.communication.pending,
    },
    warnings: plane.warnings ?? [],
    canon:
      "Propose host bindings first, then managed (Composio). Do not invent IW-owned connection ids.",
  };
}
