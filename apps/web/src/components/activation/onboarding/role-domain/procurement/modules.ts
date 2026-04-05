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
export const dashboard = () => import("@/components/l1/domains/procurement/dashboard");
export const renewals = () => import("@/components/l1/domains/procurement/renewals-view");
export const shell = () => import("@/components/l1/domains/procurement/shell");

// ─── Procurement Views ───────────────────────────────────────────────
export const vendors = () => import("@/components/l1/domains/procurement/vendors-view");
export const orders = () => import("@/components/l1/domains/procurement/orders-view");
export const contracts = () => import("@/components/l1/domains/procurement/contracts-view");
export const spend = () => import("@/components/l1/domains/procurement/spend-view");
export const savings = () => import("@/components/l1/domains/procurement/savings-view");

// ─── Happy Path (L2) ───────────────────────────────────────────────────────
export const procurementToday = () =>
  import("@/components/l2/cognitive/domain-happy-path/domain-happy-path-views").then((m) => ({
    default: m.ProcurementTodayView,
  }));
export const procurementQueue = () =>
  import("@/components/l2/cognitive/domain-happy-path/domain-happy-path-views").then((m) => ({
    default: m.ProcurementQueueView,
  }));
export const procurementDecisions = () =>
  import("@/components/l2/cognitive/domain-happy-path/domain-happy-path-views").then((m) => ({
    default: m.ProcurementDecisionsView,
  }));

// ─── Shell & Support ────────────────────────────────────────────────────────
export const fabricAdmin = () => import("@/components/l1/domains/procurement/fabric-admin-view");
export const settings = () => import("@/components/l1/domains/procurement/settings-view");
