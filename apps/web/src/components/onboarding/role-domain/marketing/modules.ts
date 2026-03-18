/**
 * Marketing — Role-Domain Module Registry
 *
 * Maps module IDs to lazy-loadable component imports.
 * All components originate from the marketing domain vertical.
 *
 * Folder: /components/onboarding/role-domain/marketing/
 * Domain: MARKETING
 */

// ─── Core Marketing Views ───────────────────────────────────────────────────
export const dashboard = () => import("../../../domains/marketing/dashboard");
export const campaigns = () => import("../../../domains/marketing/campaigns-view");
export const attribution = () => import("../../../domains/marketing/attribution-view");
export const emailStudio = () => import("../../../domains/marketing/email-studio-view");
export const forms = () => import("../../../domains/marketing/forms-view");
export const social = () => import("../../../domains/marketing/social-view");
export const shell = () => import("../../../domains/marketing/shell");

// ─── Website/CMS Views ───────────────────────────────────────────────────────
export const blog = () => import("../../../domains/marketing/blog-view");
export const websiteDashboard = () => import("../../../domains/marketing/website-dashboard-view");
export const media = () => import("../../../domains/marketing/media-view");
export const pages = () => import("../../../domains/marketing/pages-view");
export const seo = () => import("../../../domains/marketing/seo-view");
export const theme = () => import("../../../domains/marketing/theme-view");

// ─── Happy Path (L2) ───────────────────────────────────────────────────────
export const marketingToday = () =>
  import("../../../cognitive/domain-happy-path/domain-happy-path-views").then((m) => ({
    default: m.MarketingTodayView,
  }));
export const marketingQueue = () =>
  import("../../../cognitive/domain-happy-path/domain-happy-path-views").then((m) => ({
    default: m.MarketingQueueView,
  }));
export const marketingDecisions = () =>
  import("../../../cognitive/domain-happy-path/domain-happy-path-views").then((m) => ({
    default: m.MarketingDecisionsView,
  }));

// ─── Shell & Support ────────────────────────────────────────────────────────
export const fabricAdmin = () => import("../../../domains/marketing/fabric-admin-view");
export const settings = () => import("../../../domains/marketing/settings-view");
