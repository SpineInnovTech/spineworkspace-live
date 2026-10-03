/**
 * Map D1 / Nango provider_config_key values to P0.6 audit canonical ids.
 *
 * Loader writes Nango integration ids (e.g. google-mail, pipedrive) into
 * tenant_connections.provider — audit eligibility uses registry ids (gmail,
 * pipedrive-openapi).
 */

/** @type {Readonly<Record<string, string>>} */
export const D1_PROVIDER_TO_AUDIT = Object.freeze({
  gmail: "gmail",
  "google-mail": "gmail",
  apollo: "apollo",
  pipedrive: "pipedrive-openapi",
  "pipedrive-openapi": "pipedrive-openapi",
  "google-calendar": "google-calendar",
  "google-workspace": "google-workspace",
});

/**
 * @param {string | null | undefined} raw
 * @returns {string}
 */
export function normalizeD1Provider(raw) {
  if (!raw) return "";
  return D1_PROVIDER_TO_AUDIT[raw] ?? raw;
}

/**
 * @param {Array<{ provider?: string }>} connections
 * @returns {Array<{ provider?: string, audit_provider: string }>}
 */
export function withAuditProviders(connections) {
  return connections.map((row) => ({
    ...row,
    audit_provider: normalizeD1Provider(row.provider),
  }));
}
