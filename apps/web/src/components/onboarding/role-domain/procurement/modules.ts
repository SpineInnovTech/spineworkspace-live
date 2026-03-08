/**
 * Procurement — Role-Domain Module Registry
 *
 * First domain-specific module: Renewals. Other PROCUREMENT nav items use business-ops fallback in content-router.
 *
 * Folder: /components/onboarding/role-domain/procurement/
 * Domain: PROCUREMENT
 */

export const renewals = () => import("../../../domains/procurement/renewals-view");

// ─── Happy Path (L2) ───────────────────────────────────────────────────────
export const procurementToday = () => import("../../../cognitive/domain-happy-path/domain-happy-path-views").then((m) => ({ default: m.ProcurementTodayView }));
export const procurementQueue = () => import("../../../cognitive/domain-happy-path/domain-happy-path-views").then((m) => ({ default: m.ProcurementQueueView }));
export const procurementDecisions = () => import("../../../cognitive/domain-happy-path/domain-happy-path-views").then((m) => ({ default: m.ProcurementDecisionsView }));
