/**
 * Derive proposed (unconfirmed) freeze candidates from host estate /
 * authorized-source-plane evidence. Capability-First: host bindings first;
 * never invent IW-owned OAuth connection ids.
 */

import {
  evaluateAuthorizedSourcePlane,
  ELIGIBLE_CRM,
  ELIGIBLE_COMM,
  ELIGIBLE_SUPPORT,
} from "./p0-6-authorized-source-plane.mjs";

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
      .filter((c) => eligible.has(c.provider) || [...eligible].some((e) => c.provider?.includes?.(e)))
      .map((c) => ({
        provider: c.provider,
        connection_id_candidates: c.connection_id ? [c.connection_id] : [],
        confidence: "host_estate_authenticated",
        authorization_status: c.authorization_status ?? "authenticated",
        host_id: c.host_id ?? null,
        ownership: "host",
      }));

    const pending = (plane.host_discovered_not_authorized ?? [])
      .filter((c) => {
        const p = c.provider;
        return eligible.has(p) || [...eligible].some((e) => p?.includes?.(e));
      })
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

  return {
    schema: "p0-6-host-freeze-candidates/1",
    ownership_model: "discover-host-and-managed-only",
    plane_ready: plane.ready,
    host: {
      type_candidates: [...new Set(hostTypes)],
      installation_id_candidates: [...new Set(installationIds)],
    },
    crm,
    support,
    communication,
    warnings: plane.warnings ?? [],
    canon:
      "Propose host binding ids for One Access confirmation. Do not invent IW-owned connection ids.",
  };
}
