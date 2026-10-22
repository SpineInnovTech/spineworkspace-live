/**
 * Product-site navigation, footer, and CTA library.
 *
 * Source of truth: SpineWorkspace Product Website Content Master — Refined,
 * 22 October 2026, section 00 (Shared Site Content). Supersedes the earlier
 * 17–18 Oct navigation. Brand renders as "SpineWorkspace" (one word).
 * Sign-in is intentionally absent: section 25 holds auth entry copy for a
 * verified self-service release, not published yet.
 */

import { MARKETING_POSITIONING } from "./marketing-positioning";
import { SITE_LINKS } from "./site-links";

export type NavChild = { label: string; href: string };
export type NavGroup = { label: string; href?: string; children?: NavChild[] };

/**
 * Primary header nav (section 00 header table).
 * Product · How it works · Platform · Solutions · Pricing · Insights · Company.
 * Product / Platform / Solutions carry menus.
 */
export const SITE_NAV: NavGroup[] = [
  {
    label: "Product",
    href: "/",
    children: [
      { label: "How it works", href: "/how-it-works" },
      { label: "Guided example", href: "/demo" },
      { label: "Connections", href: "/connections" },
      { label: "Compare approaches", href: "/compare" },
      { label: "Frequently asked questions", href: "/faq" },
    ],
  },
  { label: "How it works", href: "/how-it-works" },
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
    label: "Solutions",
    href: "/solutions",
    children: [
      { label: "Account Success", href: "/solutions/account-success" },
      { label: "Technical Account Success", href: "/solutions/technical-account-success" },
      { label: "Sales", href: "/solutions/sales" },
      { label: "Finance", href: "/solutions/finance" },
      { label: "Operations", href: "/solutions/operations" },
    ],
  },
  { label: "Pricing", href: "/pricing" },
  { label: "Insights", href: "/insights" },
  { label: "Company", href: SITE_LINKS.corporate },
];

/** Supporting text shown inside the Solutions menu (section 00). */
export const SOLUTIONS_MENU_SUPPORTING =
  "Account Success and Technical Account Success are our initial workflow focus. Talk to us about evaluating other responsibilities.";

/** Flat set of top-level nav links for the compact (mobile) bar. */
export const SITE_NAV_PRIMARY: NavChild[] = [
  { label: "Product", href: "/" },
  { label: "How it works", href: "/how-it-works" },
  { label: "Platform", href: "/platform" },
  { label: "Solutions", href: "/solutions" },
  { label: "Pricing", href: "/pricing" },
  { label: "Insights", href: "/insights" },
];

/** Header CTA + secondary action (section 00). No sign-in yet (section 25). */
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
    links: [
      { label: "Account Success", href: "/solutions/account-success" },
      { label: "Technical Account Success", href: "/solutions/technical-account-success" },
      { label: "Sales", href: "/solutions/sales" },
      { label: "Finance", href: "/solutions/finance" },
      { label: "Operations", href: "/solutions/operations" },
    ],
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
