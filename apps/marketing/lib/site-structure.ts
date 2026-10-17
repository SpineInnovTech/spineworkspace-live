/**
 * Full product-site navigation, footer, and CTA library.
 * Copy is taken verbatim from the approved product-site content edition
 * (17 Oct 2026), with the brand rendered as "SpineWorkspace" per repo canon
 * (ADR-2026-09-28-01). New routes are additive; existing routes are preserved.
 */

import { MARKETING_POSITIONING } from "./marketing-positioning";

export type NavChild = { label: string; href: string };
export type NavGroup = { label: string; href?: string; children?: NavChild[] };

/** Primary header: Product · Solutions · Connect · Platform · Developers · Pricing · Resources */
export const SITE_NAV: NavGroup[] = [
  {
    label: "Product",
    href: "/product",
    children: [
      { label: "Product overview", href: "/product" },
      { label: "How Spine works", href: "/product/how-it-works" },
      { label: "Spine Workbench", href: "/product/workbench" },
      { label: "Spine Fabric", href: "/product/fabric" },
      { label: "Spine Twin", href: "/product/twin" },
      { label: "Spine Network MCP", href: "/product/network-mcp" },
      { label: "Governed execution", href: "/product/runtime" },
      { label: "One Auth and One Access", href: "/product/one-access" },
      { label: "Workspace activation", href: "/product/activation" },
      { label: "Connector management", href: "/product/connector" },
      { label: "Work Canvas", href: "/product/canvas" },
      { label: "Context and memory", href: "/product/context-and-memory" },
      { label: "Approvals and receipts", href: "/product/approvals" },
      { label: "Twin goals and agents", href: "/product/agents" },
      { label: "Mobile and desktop", href: "/product/mobile-desktop" },
    ],
  },
  {
    label: "Solutions",
    href: "/solutions",
    children: [
      { label: "Solutions overview", href: "/solutions" },
      { label: "Account Success", href: "/solutions/account-success" },
      { label: "Business Operations", href: "/solutions/business-operations" },
      { label: "Revenue and lifecycle", href: "/solutions/revenue" },
      { label: "Founders and leadership", href: "/solutions/founders" },
      { label: "Teams and roles", href: "/solutions/teams" },
      { label: "Finance and Billing", href: "/solutions/finance" },
      { label: "Procurement and Sourcing", href: "/solutions/procurement" },
      { label: "Marketing", href: "/solutions/marketing" },
      { label: "Product and Engineering", href: "/solutions/product-engineering" },
      { label: "Service and Support", href: "/solutions/service-support" },
      { label: "IT and Platform Admin", href: "/solutions/it-administration" },
      { label: "Personal Work", href: "/solutions/personal-workspace" },
      { label: "Technical Account Success", href: "/solutions/technical-account-success" },
      { label: "Knowledge and Records", href: "/solutions/knowledge-records" },
      { label: "People and Legal", href: "/solutions/people-legal" },
    ],
  },
  {
    label: "Connect",
    children: [
      { label: "Host-connected environments", href: "/connect/hosts" },
      { label: "Connected apps and tools", href: "/connect/integrations" },
      { label: "Spine Marketplace", href: "/marketplace" },
    ],
  },
  {
    label: "Platform",
    href: "/product/platform",
    children: [{ label: "Spine Platform and control plane", href: "/product/platform" }],
  },
  { label: "Developers", href: "/developers" },
  { label: "Pricing", href: "/pricing" },
  {
    label: "Resources",
    children: [
      { label: "Full feature directory", href: "/features" },
      { label: "Use cases", href: "/use-cases" },
      { label: "Security and governance", href: "/security" },
      { label: "Frequently asked questions", href: "/faq" },
      { label: "Contact", href: "/contact" },
    ],
  },
];

/** Flat set of top-level nav links for the compact bar. */
export const SITE_NAV_PRIMARY: NavChild[] = [
  { label: "Product", href: "/product" },
  { label: "Solutions", href: "/solutions" },
  { label: "Connect", href: "/connect/hosts" },
  { label: "Platform", href: "/product/platform" },
  { label: "Developers", href: "/developers" },
  { label: "Pricing", href: "/pricing" },
  { label: "Resources", href: "/faq" },
];

export const GET_STARTED = {
  href: MARKETING_POSITIONING.access.href,
  label: "Get started",
} as const;

export const SIGN_IN = MARKETING_POSITIONING.signIn;

/** Footer link groups (verbatim labels from §45 of the content spec). */
export const FOOTER_GROUPS: { title: string; links: NavChild[] }[] = [
  {
    title: "Product",
    links: [
      { label: "Overview", href: "/product" },
      { label: "Workbench", href: "/product/workbench" },
      { label: "Fabric", href: "/product/fabric" },
      { label: "Twin", href: "/product/twin" },
      { label: "Network MCP", href: "/product/network-mcp" },
      { label: "Runtime", href: "/product/runtime" },
    ],
  },
  {
    title: "Explore",
    links: [
      { label: "How it works", href: "/product/how-it-works" },
      { label: "Solutions", href: "/solutions" },
      { label: "Hosts", href: "/connect/hosts" },
      { label: "Integrations", href: "/connect/integrations" },
      { label: "Marketplace", href: "/marketplace" },
      { label: "Use cases", href: "/use-cases" },
    ],
  },
  {
    title: "Operate",
    links: [
      { label: "Spine Platform", href: "/product/platform" },
      { label: "One Access", href: "/product/one-access" },
      { label: "Activation", href: "/product/activation" },
      { label: "Connector", href: "/product/connector" },
      { label: "Approvals", href: "/product/approvals" },
    ],
  },
  {
    title: "Resources",
    links: [
      { label: "Features", href: "/features" },
      { label: "Developers", href: "/developers" },
      { label: "FAQ", href: "/faq" },
      { label: "Security", href: "/security" },
      { label: "Contact", href: "/contact" },
    ],
  },
  {
    title: "Account",
    links: [
      { label: "Get started", href: GET_STARTED.href },
      { label: "Sign in", href: SIGN_IN.href },
    ],
  },
];

export const FOOTER_BRAND_DESCRIPTION =
  "SpineWorkspace brings governed business context to the people and AI working across your existing tools.";
