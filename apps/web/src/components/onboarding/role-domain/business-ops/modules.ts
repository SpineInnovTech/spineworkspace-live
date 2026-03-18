/**
 * Business Operations — Role-Domain Module Registry
 *
 * Generic operations modules used as fallback for domains without
 * custom components (Finance, Service, Procurement, IT, Education, BizOps).
 *
 * Folder: /components/onboarding/role-domain/business-ops/
 * Domain: BIZOPS (+ fallback for FINANCE, SERVICE, PROCUREMENT, IT_ADMIN, STUDENT_TEACHER, PRODUCT_ENGINEERING)
 */

// ─── Core Views ─────────────────────────────────────────────────────────────
export const dashboard = () => import("../../../business-ops/dashboard");
export const accounts = () => import("../../../business-ops/accounts");
export const tasks = () => import("../../../business-ops/tasks");
export const workflows = () => import("../../../business-ops/workflows");
export const documents = () => import("../../../business-ops/documents");
export const analyticsView = () => import("../../../business-ops/analytics-view");
export const calendarView = () => import("../../../business-ops/calendar-view");
export const integrations = () => import("../../../business-ops/integrations");
export const workflowCanvas = () => import("../../../business-ops/workflow-canvas");

// ─── Admin / IT Views (used by IT_ADMIN domain) ────────────────────────────
export const userManagement = () => import("../../../admin/user-management");
export const rbacManager = () => import("../../../admin/rbac-manager");
export const approvalWorkflows = () => import("../../../admin/approval-workflows");
export const integrationsHub = () => import("../../../integrations-hub");
export const auditLogs = () =>
  import("../../../domains/it-admin/it-admin-views").then((m) => ({ default: m.ITAuditLogsView }));

// ─── IT Admin Happy Path (L2) ──────────────────────────────────────────────
export const itAdminToday = () =>
  import("../../../cognitive/domain-happy-path/domain-happy-path-views").then((m) => ({
    default: m.ItAdminTodayView,
  }));
export const itAdminQueue = () =>
  import("../../../cognitive/domain-happy-path/domain-happy-path-views").then((m) => ({
    default: m.ItAdminQueueView,
  }));
export const itAdminDecisions = () =>
  import("../../../cognitive/domain-happy-path/domain-happy-path-views").then((m) => ({
    default: m.ItAdminDecisionsView,
  }));

// ─── Personal / Workspace Views (used by PERSONAL domain) ───────────────────
export const personalDashboard = () => import("../../../domains/personal/dashboard");
export const hubHome = () => import("../../../domains/personal/hub-home-view");
export const hubToday = () => import("../../../domains/personal/hub-today-view");
export const founderToday = () => import("../../../domains/personal/founder-today-view");
export const founderProjects = () => import("../../../domains/personal/founder-projects-view");
export const founderDecisions = () => import("../../../domains/personal/founder-decisions-view");
export const knowledgeHub = () => import("../../../domains/personal/knowledge-hub-view");
export const documentStorage = () => import("../../../document-storage/document-storage");
export const bookmarks = () => import("../../../domains/personal/bookmarks-view");

// ─── Hydration Fabric Admin (system-wide) ───────────────────────────────────
export const fabricAdmin = () => import("../../../hydration/fabric-admin-panel");

// ─── Workspace Settings (system-wide) ───────────────────────────────────────
export const settings = () =>
  import("../../../workspace/settings-view").then((m) => ({ default: m.SettingsView }));
