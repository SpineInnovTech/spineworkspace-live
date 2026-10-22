/** Canonical public language for the marketing application. */
import { SITE_LINKS } from "./site-links";

export const MARKETING_POSITIONING = {
  companyName: "Spine InnovTech",
  legalEntity: "Spine InnovTech Private Limited",
  productName: "Spine Workspace",
  category: "The Governed Business-Context Workspace",
  platformCategory: "Operational Continuity Platform",
  tagline: "Source systems stay authoritative. Authority stays with people. Context stays with the work.",
  summary:
    "Spine Workspace is the governed workspace where humans and AI share one view of the business, while your existing tools keep the record.",
  hero: {
    headline: "Humans govern the business.",
    accent: "AI helps the work.",
    lead: "SpineWorkspace is where humans and AI share one governed view of the business. Your existing tools keep the record. Your Twin prepares the next step. You decide. The story continues.",
    accessNote: "Source systems stay authoritative. Authority stays with people. Context stays with the work.",
  },
  doctrine: {
    headline: "Your work already has the data.",
    subhead: "Spine Workspace gives it context.",
    humansGovern: "Humans govern the business. AI helps the work. Spine preserves continuity.",
  },
  access: {
    href: SITE_LINKS.signup,
    label: "Start Workspace Free",
  },
  signIn: {
    href: SITE_LINKS.login,
    label: "Sign in",
  },
  secondaryCta: {
    href: "#how-it-works",
    label: "See how it works",
  },
  solutionsCta: {
    href: "/solutions",
    label: "Explore solutions",
  },
  pillars: {
    zeroEngineering: {
      headline: "Start with useful work",
      body: "Begin with My Work, tasks, lists, and queues. Domain context grows as authorized sources, evidence, and workspace readiness allow.",
    },
    unifiedAccountGravity: {
      headline: "Keep account context linked",
      body: "Link permitted deals, tickets, contracts, and invoices through account relationships when their sources supply them. Missing evidence remains visible.",
    },
    oneAuth: {
      headline: "One Auth, scoped access",
      body: "One Auth resolves your identity and workspace. Host, source, and resource permissions still apply, along with the consent each connection requires.",
    },
    hostConnections: {
      headline: "Keep your host and its boundaries",
      body: "Spine Network MCP exposes governed Spine capabilities to compatible AI hosts. Reusing a host-owned tool connection requires a supported, authorized route; credentials stay with their owner.",
    },
  },
} as const;

export const MARKETING_CAPABILITY_AREAS = [
  {
    title: "Daily work",
    body: "Find tasks, lists, queues, communications, and the next work that needs attention.",
  },
  {
    title: "Business context",
    body: "Understand the available facts, relationships, evidence, and missing pieces around the work.",
  },
  {
    title: "Your AI Twin",
    body: "Explore context, prepare work, compare alternatives, and refine proposed next steps.",
  },
  {
    title: "Knowledge",
    body: "Bring documents, policies, decisions, and playbooks alongside the work they support.",
  },
  {
    title: "Decisions and approvals",
    body: "Review proposed effects, scope, risks, and evidence before granting authority.",
  },
  {
    title: "Coordination and continuity",
    body: "Keep responsibilities, handoffs, progress, and outcomes attached to the work.",
  },
] as const;
