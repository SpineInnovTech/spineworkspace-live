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
// shell moved to _deprecated/domain-shells/ — no content-router key maps to shell
// export const shell = () => import("@/components/l1/domains/procurement/shell");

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
