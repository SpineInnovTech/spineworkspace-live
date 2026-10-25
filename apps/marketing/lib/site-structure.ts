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
 * Product · Platform · Solutions · Features · Pricing · Insights · Company.
 * Product / Platform / Solutions carry menus.
 */
export const SITE_NAV: NavGroup[] = [
  { label: "Home", href: "/" },
  {
    label: "Platform",
    href: "/platform",
    children: [
      { label: "Fabric", href: "/platform/fabric" },
      { label: "Workbench", href: "/platform/workbench" },
      { label: "Twin", href: "/platform/twin" },
      { label: "Runtime", href: "/platform/runtime" },
      { label: "Spine Network", href: "/platform/spine-network" },
    ],
  },
  {
    label: "Product",
    href: "/product",
    children: [
      { label: "Overview", href: "/product" },
      { label: "Features", href: "/features" },
      { label: "How it works", href: "/how-it-works" },
      { label: "Guided example", href: "/demo" },
      { label: "Connections", href: "/connections" },
      { label: "Compare approaches", href: "/compare" },
      { label: "Frequently asked questions", href: "/faq" },
    ],
  },
  {
    label: "Solutions",
    href: "/solutions",
    children: SOLUTION_NAV_CHILDREN,
  },
  { label: "Features", href: "/features" },
];

/** Supporting text shown inside the Solutions menu (section 00). */
export const SOLUTIONS_MENU_SUPPORTING =
  "Explore all 13 canonical domain workbenches with domain-based pricing and integrated AI Twin counterparts.";

/** Flat set of top-level nav links for the compact (mobile) bar. */
export const SITE_NAV_PRIMARY: NavChild[] = [
  { label: "Home", href: "/" },
  { label: "Platform", href: "/platform" },
  { label: "Product", href: "/product" },
  { label: "Solutions", href: "/solutions" },
  { label: "Features", href: "/features" },
];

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
      { label: "Product overview", href: "/product" },
      { label: "Features", href: "/features" },
      { label: "How it works", href: "/how-it-works" },
      { label: "Guided example", href: "/demo" },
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
      { label: "Insights", href: "/insights" },
      { label: "Security & governance", href: "/security" },
      { label: "Contact for evaluation", href: "/contact" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About Spine InnovTech", href: SITE_LINKS.corporate },
      { label: "Our story", href: `${SITE_LINKS.corporate}/company` },
    ],
  },
];

/** Footer brand statement + the governed workspace sentence (section 00). */
export const FOOTER_BRAND_STATEMENT = MARKETING_POSITIONING.footerBrandStatement;
export const FOOTER_BRAND_DESCRIPTION = MARKETING_POSITIONING.oneLiner;
export const FOOTER_CLOSING_LINE = MARKETING_POSITIONING.closingLine;

/**
 * Legal links are shown only when approved & published (section 00 / 26.J).
 * No privacy/terms/cookies pages exist yet, so this stays empty.
 */
export const FOOTER_LEGAL_LINKS: NavChild[] = [];

export const FOOTER_COPYRIGHT = "© 2026 Spine InnovTech. All rights reserved.";
