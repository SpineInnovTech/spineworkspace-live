/**
 * Product & Engineering — Role-Domain Module Registry
 *
 * Maps module IDs to lazy-loadable component imports.
 * All components originate from the product-engineering domain vertical.
 *
 * Folder: /components/onboarding/role-domain/product-engineering/
 * Domain: PRODUCT_ENGINEERING
 */

// ─── Core Views ─────────────────────────────────────────────────────
export const dashboard = () => import("../../../domains/product-engineering/dashboard");
export const incidentQueue = () =>
  import("../../../domains/product-engineering/incident-queue-view");
export const shell = () => import("../../../domains/product-engineering/shell");

// ─── Development Views ─────────────────────────────────────────────
export const roadmap = () => import("../../../domains/product-engineering/roadmap-view");
export const features = () => import("../../../domains/product-engineering/features-view");
export const bugs = () => import("../../../domains/product-engineering/bugs-view");
export const sprints = () => import("../../../domains/product-engineering/sprints-view");
export const tasks = () => import("../../../domains/product-engineering/tasks-view");
export const releases = () => import("../../../domains/product-engineering/releases-view");
export const analytics = () => import("../../../domains/product-engineering/analytics-view");
export const feedback = () => import("../../../domains/product-engineering/feedback-view");

// ─── Happy Path (L2) ───────────────────────────────────────────────────────
export const peToday = () =>
  import("../../../cognitive/domain-happy-path/domain-happy-path-views").then((m) => ({
    default: m.ProductEngineeringTodayView,
  }));
export const peQueue = () =>
  import("../../../cognitive/domain-happy-path/domain-happy-path-views").then((m) => ({
    default: m.ProductEngineeringQueueView,
  }));
export const peDecisions = () =>
  import("../../../cognitive/domain-happy-path/domain-happy-path-views").then((m) => ({
    default: m.ProductEngineeringDecisionsView,
  }));

// ─── Shell & Support ────────────────────────────────────────────────────────
export const fabricAdmin = () => import("../../../domains/product-engineering/fabric-admin-view");
export const settings = () => import("../../../domains/product-engineering/settings-view");
