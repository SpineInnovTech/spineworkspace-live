/**
 * Customer Service — Role-Domain Module Registry
 *
 * First domain-specific module: SLA Dashboard. Other SERVICE nav items use business-ops fallback in content-router.
 *
 * Folder: /components/onboarding/role-domain/service/
 * Domain: SERVICE
 */

export const slaDashboard = () => import("../../../domains/service/sla-dashboard-view");

// ─── Happy Path (L2) ───────────────────────────────────────────────────────
export const serviceToday = () => import("../../../cognitive/domain-happy-path/domain-happy-path-views").then((m) => ({ default: m.ServiceTodayView }));
export const serviceQueue = () => import("../../../cognitive/domain-happy-path/domain-happy-path-views").then((m) => ({ default: m.ServiceQueueView }));
export const serviceDecisions = () => import("../../../cognitive/domain-happy-path/domain-happy-path-views").then((m) => ({ default: m.ServiceDecisionsView }));
