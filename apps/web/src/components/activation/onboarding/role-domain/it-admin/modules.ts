/**
 * IT Admin / IT Operations — Role-Domain Module Registry
 *
 * Maps module IDs to lazy-loadable component imports.
 * All components originate from the it-admin domain vertical.
 *
 * Folder: /components/onboarding/role-domain/it-admin/
 * Domain: IT_ADMIN
 */

// ─── Core Views ─────────────────────────────────────────────────────────────
export const dashboard = () => import("@/components/l1/domains/it-admin/dashboard");
export const infrastructure = () => import("@/components/l1/domains/it-admin/infrastructure-view");
export const systems = () => import("@/components/l1/domains/it-admin/systems-view");
export const security = () => import("@/components/l1/domains/it-admin/security-view");
export const networks = () => import("@/components/l1/domains/it-admin/networks-view");
export const users = () => import("@/components/l1/domains/it-admin/users-view");
export const devices = () => import("@/components/l1/domains/it-admin/devices-view");
export const backups = () => import("@/components/l1/domains/it-admin/backups-view");

// ─── Operations Views ─────────────────────────────────────────────────────
export const monitoring = () => import("@/components/l1/domains/it-admin/monitoring-view");
export const incidents = () => import("@/components/l1/domains/it-admin/incidents-view");
export const maintenance = () => import("@/components/l1/domains/it-admin/maintenance-view");
export const compliance = () => import("@/components/l1/domains/it-admin/compliance-view");
export const audits = () => import("@/components/l1/domains/it-admin/audits-view");
export const performance = () => import("@/components/l1/domains/it-admin/performance-view");
export const capacity = () => import("@/components/l1/domains/it-admin/capacity-view");
export const automation = () => import("@/components/l1/domains/it-admin/automation-view");
export const integrations = () => import("@/components/l1/domains/it-admin/integrations-view");

// ─── Intelligence Views ───────────────────────────────────────────────────
export const itInsights = () => import("@/components/l1/domains/it-admin/views/it-insights-view");
export const securityAlerts = () => import("@/components/l1/domains/it-admin/views/security-alerts-view");
export const systemHealth = () => import("@/components/l1/domains/it-admin/views/system-health-view");
export const resourceUtilization = () =>
  import("@/components/l1/domains/it-admin/views/resource-utilization-view");
export const complianceReports = () =>
  import("@/components/l1/domains/it-admin/views/compliance-reports-view");
export const auditLogs = () => import("@/components/l1/domains/it-admin/views/audit-logs-view");
export const incidentResponse = () =>
  import("@/components/l1/domains/it-admin/views/incident-response-view");
export const changeManagement = () =>
  import("@/components/l1/domains/it-admin/views/change-management-view");

// ─── Happy Path (L2) ───────────────────────────────────────────────────────
export const itAdminToday = () =>
  import("@/components/l2/cognitive/domain-happy-path/domain-happy-path-views").then((m) => ({
    default: m.ItAdminTodayView,
  }));
export const itAdminQueue = () =>
  import("@/components/l2/cognitive/domain-happy-path/domain-happy-path-views").then((m) => ({
    default: m.ItAdminQueueView,
  }));
export const itAdminDecisions = () =>
  import("@/components/l2/cognitive/domain-happy-path/domain-happy-path-views").then((m) => ({
    default: m.ItAdminDecisionsView,
  }));

// ─── Shell & Support ────────────────────────────────────────────────────────
export const shell = () => import("@/components/l1/domains/it-admin/shell");
export const intelligenceOverlay = () => import("@/components/l1/domains/it-admin/intelligence-overlay");
export const fabricAdmin = () => import("@/components/l1/domains/it-admin/fabric-admin-view");
export const settings = () => import("@/components/l1/domains/it-admin/settings-view");
