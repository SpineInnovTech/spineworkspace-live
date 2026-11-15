/**
 * Administration section slugs — labels match ADMINISTRATION_CHILDREN
 * (Plan & Usage, not Admin / Paywall as primary nav).
 */

export const ADMIN_SECTIONS = [
  "organizations",
  "users",
  "roles",
  "permissions",
  "audit",
  "billing",
  "deployments",
  "api-keys",
  "security",
  "plan-usage",
] as const;

export type AdminSectionId = (typeof ADMIN_SECTIONS)[number];

const ALIASES: Record<string, AdminSectionId> = {
  organizations: "organizations",
  users: "users",
  roles: "roles",
  permissions: "permissions",
  audit: "audit",
  billing: "billing",
  deployments: "deployments",
  "api-keys": "api-keys",
  security: "security",
  "plan-usage": "plan-usage",
  // Legacy sidebar / bookmark aliases
  paywall: "plan-usage",
  plan: "plan-usage",
  usage: "plan-usage",
  entitlements: "plan-usage",
};

export function resolveAdminSection(slug: string | undefined | null): AdminSectionId {
  const key = (slug ?? "").trim().toLowerCase();
  return ALIASES[key] ?? "organizations";
}
