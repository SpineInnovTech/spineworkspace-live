/**
 * Customer Service — Role-Domain Module Registry
 *
 * Maps module IDs to lazy-loadable component imports.
 * All components originate from the service domain vertical.
 *
 * Folder: /components/onboarding/role-domain/service/
 * Domain: SERVICE
 */

// ─── Core Views ─────────────────────────────────────────────────────
export const dashboard = () => import("../../../domains/service/dashboard");
export const slaDashboard = () => import("../../../domains/service/sla-dashboard-view");
export const shell = () => import("../../../domains/service/shell");

// ─── Service Views ───────────────────────────────────────────────────
export const tickets = () => import("../../../domains/service/tickets-view");
export const customers = () => import("../../../domains/service/customers-view");
export const knowledge = () => import("../../../domains/service/knowledge-view");
export const analytics = () => import("../../../domains/service/analytics-view");
export const satisfaction = () => import("../../../domains/service/satisfaction-view");

// ─── Happy Path (L2) ───────────────────────────────────────────────────────
export const serviceToday = () =>
  import("../../../cognitive/domain-happy-path/domain-happy-path-views").then((m) => ({
    default: m.ServiceTodayView,
  }));
export const serviceQueue = () =>
  import("../../../cognitive/domain-happy-path/domain-happy-path-views").then((m) => ({
    default: m.ServiceQueueView,
  }));
export const serviceDecisions = () =>
  import("../../../cognitive/domain-happy-path/domain-happy-path-views").then((m) => ({
    default: m.ServiceDecisionsView,
  }));

// ─── Shell & Support ────────────────────────────────────────────────────────
export const fabricAdmin = () => import("../../../domains/service/fabric-admin-view");
export const settings = () => import("../../../domains/service/settings-view");
