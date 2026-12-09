/**
 * Product-site navigation, footer, and CTA library.
 *
 * Source of truth: SpineWorkspace Product Website Content Master — Refined,
 * 22 October 2026, section 00 (Shared Site Content). Supersedes the earlier
 * 17–18 Oct navigation. Brand renders as "SpineWorkspace" (one word).
 * Product sign-in and sign-up link to the workspace app (`SITE_LINKS`); subdomain
 * `/login` and `/signup` redirect through middleware to lens-scoped auth URLs.
 */

import { launchSolutionNavChildren } from "./launch-solutions";
import { MARKETING_POSITIONING } from "./marketing-positioning";
import { SITE_LINKS } from "./site-links";

const SOLUTION_NAV_CHILDREN = launchSolutionNavChildren();

export type NavChild = { label: string; href: string };
export type NavGroup = { label: string; href?: string; children?: NavChild[] };

/**
 * Primary header nav (section 00 header table).
 * Platform · Workspace · Solutions · Marketplace · Developers · Resources · Pricing.
 */
export const SITE_NAV: NavGroup[] = [
  { label: "Spine Workspace", href: "/workspace" },
  { label: "Spine Platform", href: "/platform" },
  { label: "Twin", href: "/platform/twin" },
  { label: "Security", href: "/security" },
  { label: "Pricing", href: "/pricing" },
  { label: "About", href: "/about" },
];

/** Supporting text shown inside the Solutions menu (section 00). */
export const SOLUTIONS_MENU_SUPPORTING =
  "Choose your domain to explore its features, workbench and Twin.";

/** Flat set of top-level nav links for the compact (mobile) bar. */
export const SITE_NAV_PRIMARY: NavChild[] = SITE_NAV.map(({ label, href }) => ({
  label,
  href: href ?? "/",
}));

/** Header CTA + evaluation contact (section 00). Sign-in uses SITE_LINKS on the product site. */
export const GET_STARTED = {
  href: MARKETING_POSITIONING.primaryCta.href,
  label: MARKETING_POSITIONING.primaryCta.label,
} as const;

export const CONTACT_FOR_EVALUATION = {
  href: MARKETING_POSITIONING.secondaryContact.href,
  label: MARKETING_POSITIONING.secondaryContact.label,
} as const;

/** Accessibility labels (section 00). */
export const A11Y_LABELS = {
  openNav: "Open navigation",
  closeNav: "Close navigation",
  skipToContent: "Skip to content",
} as const;

/** Footer groups (section 00 footer). */
export const FOOTER_GROUPS: { title: string; links: NavChild[] }[] = [
  {
    title: "Product",
    links: [
      { label: "Spine Workspace", href: "/workspace" },
      { label: "Spine Platform", href: "/platform" },
      { label: "Twin", href: "/platform/twin" },
      { label: "Spine for Claude and ChatGPT", href: "/claude-and-chatgpt" },
      { label: "Account Success", href: "/workspace/account-success" },
      { label: "Technical Account Success", href: "/workspace/technical-account-success" },
      { label: "Product overview", href: "/product" },
      { label: "Features", href: "/features" },
      { label: "How it works", href: "/how-it-works" },
      { label: "Product tour", href: "/demo" },
      { label: "Connections", href: "/connections" },
      { label: "Compare approaches", href: "/compare" },
      { label: "Pricing", href: "/pricing" },
      { label: "FAQs", href: "/faq" },
    ],
  },
  {
    title: "Platform",
    links: [
      { label: "Fabric", href: "/platform/fabric" },
      { label: "Workbench", href: "/platform/workbench" },
      { label: "Twin", href: "/platform/twin" },
      { label: "Runtime", href: "/platform/runtime" },
      { label: "Spine Network", href: "/platform/spine-network" },
    ],
  },
  {
    title: "Solutions",
    links: SOLUTION_NAV_CHILDREN,
  },
  {
    title: "Resources",
    links: [
      { label: "Documentation", href: SITE_LINKS.documentation },
      { label: "Blog", href: "/insights" },
      { label: "Insights", href: "/insights" },
      { label: "Security & governance", href: "/security" },
      { label: "Industries", href: "/industries" },
      { label: "Domains", href: "/domains" },
      { label: "Contact us", href: "/contact" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About", href: "/about" },
      { label: "Spine InnovTech", href: SITE_LINKS.corporate },
    ],
  },
];

/** Footer brand statement + the governed workspace sentence (section 00). */
export const FOOTER_BRAND_STATEMENT = MARKETING_POSITIONING.footerBrandStatement;
export const FOOTER_BRAND_DESCRIPTION = MARKETING_POSITIONING.oneLiner;
export const FOOTER_CLOSING_LINE = MARKETING_POSITIONING.closingLine;

/** Website legal pages. A signed workspace agreement is separate. */
export const FOOTER_LEGAL_LINKS: NavChild[] = [
  { label: "Privacy", href: "/legal/privacy" },
  { label: "Terms", href: "/legal/terms" },
  { label: "Cookies", href: "/legal/cookies" },
];

export const FOOTER_COPYRIGHT = "© 2026 Spine InnovTech Private Limited, Bengaluru.";
