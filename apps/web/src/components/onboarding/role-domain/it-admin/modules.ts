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
export const dashboard = () => import("../../../domains/it-admin/dashboard");
export const infrastructure = () => import("../../../domains/it-admin/infrastructure-view");
export const systems = () => import("../../../domains/it-admin/systems-view");
export const security = () => import("../../../domains/it-admin/security-view");
export const networks = () => import("../../../domains/it-admin/networks-view");
export const users = () => import("../../../domains/it-admin/users-view");
export const devices = () => import("../../../domains/it-admin/devices-view");
export const backups = () => import("../../../domains/it-admin/backups-view");

// ─── Operations Views ─────────────────────────────────────────────────────
export const monitoring = () => import("../../../domains/it-admin/monitoring-view");
export const incidents = () => import("../../../domains/it-admin/incidents-view");
export const maintenance = () => import("../../../domains/it-admin/maintenance-view");
export const compliance = () => import("../../../domains/it-admin/compliance-view");
export const audits = () => import("../../../domains/it-admin/audits-view");
export const performance = () => import("../../../domains/it-admin/performance-view");
export const capacity = () => import("../../../domains/it-admin/capacity-view");
export const automation = () => import("../../../domains/it-admin/automation-view");
export const integrations = () => import("../../../domains/it-admin/integrations-view");
export const performanceDashboard = () => import("../../../performance/performance-dashboard-mobile");

// ─── Intelligence Views ───────────────────────────────────────────────────
export const itInsights = () => import("../../../domains/it-admin/views/it-insights-view");
export const securityAlerts = () => import("../../../domains/it-admin/views/security-alerts-view");
export const systemHealth = () => import("../../../domains/it-admin/views/system-health-view");
export const resourceUtilization = () => import("../../../domains/it-admin/views/resource-utilization-view");
export const complianceReports = () => import("../../../domains/it-admin/views/compliance-reports-view");
export const auditLogs = () => import("../../../domains/it-admin/views/audit-logs-view");
export const incidentResponse = () => import("../../../domains/it-admin/views/incident-response-view");
export const changeManagement = () => import("../../../domains/it-admin/views/change-management-view");

// ─── Shell & Support ────────────────────────────────────────────────────────
export const shell = () => import("../../../domains/it-admin/shell");
export const intelligenceOverlay = () => import("../../../domains/it-admin/intelligence-overlay");
export const fabricAdmin = () => import("../../../domains/it-admin/fabric-admin-view");
export const settings = () => import("../../../domains/it-admin/settings-view");
