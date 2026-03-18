/**
 * Procurement — Role-Domain Module Registry
 *
 * Maps module IDs to lazy-loadable component imports.
 * All components originate from the procurement domain vertical.
 *
 * Folder: /components/onboarding/role-domain/procurement/
 * Domain: PROCUREMENT
 */

// ─── Core Views ─────────────────────────────────────────────────────
export const dashboard = () => import("../../../domains/procurement/dashboard");
export const renewals = () => import("../../../domains/procurement/renewals-view");
export const shell = () => import("../../../domains/procurement/shell");

// ─── Procurement Views ───────────────────────────────────────────────
export const vendors = () => import("../../../domains/procurement/vendors-view");
export const orders = () => import("../../../domains/procurement/orders-view");
export const contracts = () => import("../../../domains/procurement/contracts-view");
export const spend = () => import("../../../domains/procurement/spend-view");
export const savings = () => import("../../../domains/procurement/savings-view");

// ─── Happy Path (L2) ───────────────────────────────────────────────────────
export const procurementToday = () =>
  import("../../../cognitive/domain-happy-path/domain-happy-path-views").then((m) => ({
    default: m.ProcurementTodayView,
  }));
export const procurementQueue = () =>
  import("../../../cognitive/domain-happy-path/domain-happy-path-views").then((m) => ({
    default: m.ProcurementQueueView,
  }));
export const procurementDecisions = () =>
  import("../../../cognitive/domain-happy-path/domain-happy-path-views").then((m) => ({
    default: m.ProcurementDecisionsView,
  }));

// ─── Shell & Support ────────────────────────────────────────────────────────
export const fabricAdmin = () => import("../../../domains/procurement/fabric-admin-view");
export const settings = () => import("../../../domains/procurement/settings-view");
