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
  {
    label: "Platform",
    href: "/platform",
    children: [
      { label: "Spine Platform", href: "/platform" },
      { label: "Spine Fabric", href: "/platform/spine-fabric" },
      { label: "Integration Manager", href: "/platform/integration" },
      { label: "Connector Marketplace", href: "/marketplace" },
      { label: "Plugin / App Marketplace", href: "/platform/spine-network#marketplace" },
      { label: "MCP Marketplace and MCP Pool", href: "/platform/spine-network" },
      { label: "Capability Manager", href: "/platform/runtime#capabilities" },
      { label: "Activation Hub", href: "/platform/runtime#activation" },
      { label: "Memory & Continuity", href: "/platform/memory-continuity" },
      { label: "Intelligence & AI", href: "/platform/intelligence" },
      { label: "Governance & Execution", href: "/platform/governance" },
      { label: "Platform Operations", href: "/platform/operations" },
    ],
  },
  {
    label: "Workspace",
    href: "/workspace",
    children: [
      { label: "Human Workbench", href: "/platform/workbench" },
      { label: "Twin Workbench", href: "/platform/twin" },
      { label: "Business Context", href: "/features#business-context" },
      { label: "Application Mode", href: "/workspace/application-mode" },
      { label: "Canvas Mode", href: "/workspace/canvas-mode" },
      { label: "Custom Experiences", href: "/workspace/custom" },
      { label: "Domain Experiences", href: "/workspace/domains" },
      { label: "Approvals and Governance", href: "/security" },
    ],
  },
  {
    label: "Solutions",
    href: "/solutions",
    children: SOLUTION_NAV_CHILDREN,
  },
  { label: "Marketplace", href: "/marketplace" },
  { label: "Developers", href: "/developers" },
  {
    label: "Resources",
    href: "/insights",
    children: [
      { label: "Documentation", href: SITE_LINKS.documentation },
      { label: "Insights", href: "/insights" },
      { label: "Security", href: "/security" },
      { label: "How it works", href: "/how-it-works" },
      { label: "Book a demo", href: "/demo" },
      { label: "Product demonstrations & proof", href: "/proof" },
    ],
  },
  { label: "Pricing", href: "/pricing" },
];

/** Supporting text shown inside the Solutions menu (section 00). */
export const SOLUTIONS_MENU_SUPPORTING =
  "Choose your domain to explore its features, workbench and Twin.";

/** Flat set of top-level nav links for the compact (mobile) bar. */
export const SITE_NAV_PRIMARY: NavChild[] = [
  { label: "Platform", href: "/platform" },
  { label: "Workspace", href: "/workspace" },
  { label: "Solutions", href: "/solutions" },
  { label: "Marketplace", href: "/marketplace" },
  { label: "Developers", href: "/developers" },
  { label: "Resources", href: "/insights" },
  { label: "Pricing", href: "/pricing" },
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
      { label: "Contact us", href: "/contact" },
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
