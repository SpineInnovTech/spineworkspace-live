/**
 * Revenue Operations — Role-Domain Module Registry
 * 
 * Folder: /components/onboarding/role-domain/revops/
 * Domain: REVOPS
 */

// ─── Core RevOps Views ──────────────────────────────────────────────────────
export const dashboard = () => import("../../../domains/revops/dashboard");
export const revopsViews = () => import("../../../domains/revops/revops-views");
export const pendingReview = () => import("../../../domains/revops/pending-review-view");
export const decisionLog = () => import("../../../domains/revops/decision-log-view");
export const shell = () => import("../../../domains/revops/shell");

// ─── Data & Integrations ────────────────────────────────────────────────────
export const connectors = () => import("../../../connectors/connector-dashboard-mobile");
export const integrations = () => import("../../../domains/it-admin/integrations-view"); // Shared integration management

// ─── Shell & Support ────────────────────────────────────────────────────────
export const fabricAdmin = () => import("../../../domains/revops/fabric-admin-view");
export const settings = () => import("../../../domains/revops/settings-view");
