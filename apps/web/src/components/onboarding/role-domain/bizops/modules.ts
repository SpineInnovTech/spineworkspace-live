/**
 * Business Operations — Role-Domain Module Registry (BIZOPS domain)
 *
 * First domain-specific module: Ops Command Center. Other BIZOPS nav items use business-ops fallback in content-router.
 *
 * Folder: /components/onboarding/role-domain/bizops/
 * Domain: BIZOPS
 */

export const opsCommandCenter = () => import("../../../domains/bizops/ops-command-center-view");

// ─── Happy Path (L2) ───────────────────────────────────────────────────────
export const bizopsToday = () =>
  import("../../../cognitive/domain-happy-path/domain-happy-path-views").then((m) => ({
    default: m.BizopsTodayView,
  }));
export const bizopsQueue = () =>
  import("../../../cognitive/domain-happy-path/domain-happy-path-views").then((m) => ({
    default: m.BizopsQueueView,
  }));
export const bizopsDecisions = () =>
  import("../../../cognitive/domain-happy-path/domain-happy-path-views").then((m) => ({
    default: m.BizopsDecisionsView,
  }));
