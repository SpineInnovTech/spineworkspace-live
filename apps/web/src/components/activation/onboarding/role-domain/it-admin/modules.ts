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
export const dashboard = () => import("@/components/l1/domains/it-admin/dashboard");

// ─── Happy Path (L2) ───────────────────────────────────────────────────────
export const itAdminToday = () =>
  import("@/components/l2/cognitive/domain-happy-path/domain-happy-path-views").then((m) => ({
    default: m.ItAdminTodayView,
  }));
export const itAdminQueue = () =>
  import("@/components/l2/cognitive/domain-happy-path/domain-happy-path-views").then((m) => ({
    default: m.ItAdminQueueView,
  }));
export const itAdminDecisions = () =>
  import("@/components/l2/cognitive/domain-happy-path/domain-happy-path-views").then((m) => ({
    default: m.ItAdminDecisionsView,
  }));

// ─── Shell & Support ────────────────────────────────────────────────────────
// shell moved to _deprecated/domain-shells/ — no content-router key maps to shell
// export const shell = () => import("@/components/l1/domains/it-admin/shell");
