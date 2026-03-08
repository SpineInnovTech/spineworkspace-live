/**
 * Product & Engineering — Role-Domain Module Registry
 *
 * First domain-specific module: Incident Queue. Other nav items use business-ops fallback in content-router.
 *
 * Folder: /components/onboarding/role-domain/product-engineering/
 * Domain: PRODUCT_ENGINEERING
 */

export const incidentQueue = () => import("../../../domains/product-engineering/incident-queue-view");

// ─── Happy Path (L2) ───────────────────────────────────────────────────────
export const peToday = () => import("../../../cognitive/domain-happy-path/domain-happy-path-views").then((m) => ({ default: m.ProductEngineeringTodayView }));
export const peQueue = () => import("../../../cognitive/domain-happy-path/domain-happy-path-views").then((m) => ({ default: m.ProductEngineeringQueueView }));
export const peDecisions = () => import("../../../cognitive/domain-happy-path/domain-happy-path-views").then((m) => ({ default: m.ProductEngineeringDecisionsView }));
