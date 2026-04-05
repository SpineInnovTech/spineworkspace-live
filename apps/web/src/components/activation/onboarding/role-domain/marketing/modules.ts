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
export const dashboard = () => import("@/components/l1/domains/marketing/dashboard");
export const campaigns = () =>
  import("@/components/l1/domains/marketing/campaigns-view").then((m) => ({
    default: m.CampaignsView,
  }));
export const attribution = () =>
  import("@/components/l1/domains/marketing/attribution-view").then((m) => ({
    default: m.AttributionView,
  }));
export const emailStudio = () =>
  import("@/components/l1/domains/marketing/email-studio-view").then((m) => ({
    default: m.EmailStudioView,
  }));
export const forms = () =>
  import("@/components/l1/domains/marketing/forms-view").then((m) => ({ default: m.FormsView }));
export const social = () =>
  import("@/components/l1/domains/marketing/social-view").then((m) => ({ default: m.SocialView }));
export const shell = () => import("@/components/l1/domains/marketing/shell");

// ─── Website/CMS Views ───────────────────────────────────────────────────────
export const blog = () => import("@/components/l1/domains/marketing/blog-view");
export const websiteDashboard = () =>
  import("@/components/l1/domains/marketing/website-dashboard-view");
export const media = () => import("@/components/l1/domains/marketing/media-view");
export const pages = () => import("@/components/l1/domains/marketing/pages-view");
export const seo = () => import("@/components/l1/domains/marketing/seo-view");
export const theme = () => import("@/components/l1/domains/marketing/theme-view");

// ─── Happy Path (L2) ───────────────────────────────────────────────────────
export const marketingToday = () =>
  import("@/components/l2/cognitive/domain-happy-path/domain-happy-path-views").then((m) => ({
    default: m.MarketingTodayView,
  }));
export const marketingQueue = () =>
  import("@/components/l2/cognitive/domain-happy-path/domain-happy-path-views").then((m) => ({
    default: m.MarketingQueueView,
  }));
export const marketingDecisions = () =>
  import("@/components/l2/cognitive/domain-happy-path/domain-happy-path-views").then((m) => ({
    default: m.MarketingDecisionsView,
  }));

// ─── Shell & Support ────────────────────────────────────────────────────────
export const fabricAdmin = () => import("@/components/l1/domains/marketing/fabric-admin-view");
export const settings = () => import("@/components/l1/domains/marketing/settings-view");
