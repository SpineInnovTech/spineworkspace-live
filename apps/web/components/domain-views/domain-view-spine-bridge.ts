/**
 * Maps domain-views SSOT module ids to Spine projection manifest view ids (Work → Canvas).
 * Sidebar rows use SSOT ids; manifests may use legacy ids (e.g. sla-tracker vs sla-dashboard).
 */

/** domainId → SSOT viewId → projection manifest view id */
export const DOMAIN_VIEW_TO_SPINE_MANIFEST_VIEW: Record<string, Record<string, string>> = {
  "account-success": {
    "cs-accounts-hub": "csm-accounts-hub",
    "cs-accounts": "cs-accounts-hub",
    accounts: "cs-accounts-hub",
  },
  marketing: {
    email: "email-studio",
  },
  finance: {
    budgets: "budgets",
  },
  bizops: {
    "command-center": "dashboard",
    "bizops-today": "dashboard",
    "operations-center": "projects",
  },
  service: {
    "sla-dashboard": "sla-tracker",
    satisfaction: "satisfaction",
    csat: "satisfaction",
    sla: "sla-tracker",
    "sla-tracker": "sla-tracker",
    tickets: "tickets",
    escalations: "escalations",
    customers: "customers",
    knowledge: "knowledge",
    analytics: "analytics",
    dashboard: "dashboard",
  },
};

export function resolveSpineManifestViewId(
  domainId: string,
  domainViewId: string,
  _spineProjectionId: string
): string {
  const aliased = DOMAIN_VIEW_TO_SPINE_MANIFEST_VIEW[domainId]?.[domainViewId];
  return aliased ?? domainViewId;
}
