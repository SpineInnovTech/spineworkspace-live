/** Canonical public language for the marketing application. */
import { SITE_LINKS } from "./site-links";

export const MARKETING_POSITIONING = {
  companyName: "Spine InnovTech",
  legalEntity: "Spine InnovTech Private Limited",
  productName: "Spine Workspace",
  category: "The connected workspace for people and AI",
  platformCategory: "Operational Continuity Platform",
  tagline: "Context you own. AI you rent. Approval in between.",
  summary:
    "One workbench for people and AI. Spine Workspace brings authorized business context into shared work, where your AI Twin prepares and humans retain decision authority.",
  hero: {
    headline: "One workbench for",
    accent: "people and AI.",
    lead: "Spine Workspace gives your team and AI assistants one shared business context, scoped to what each is allowed to see—so AI can prepare the work, and people can review, decide, and approve.",
    accessNote: "Host connections depend on supported integrations and your permissions.",
  },
  doctrine: {
    headline: "Your work already has the data.",
    subhead: "Spine Workspace gives it context.",
    humansGovern: "Humans govern. AI helps. Spine preserves continuity.",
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
