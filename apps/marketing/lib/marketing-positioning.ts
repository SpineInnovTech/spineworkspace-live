/** Canonical public language for the marketing application.
 *
 * Source of truth: SpineWorkspace Product Website Content Master — Refined,
 * 22 October 2026. This edition supersedes all earlier marketing copy,
 * including the earlier "One workbench for people and AI" home idea.
 * Brand renders as "SpineWorkspace" (one word) in all visitor-facing prose
 * per section 26.B. Company is "Spine InnovTech"
 * (legal entity "Spine InnovTech Private Limited").
 */
import { SITE_LINKS } from "./site-links";

export const MARKETING_POSITIONING = {
  companyName: "Spine InnovTech",
  legalEntity: "Spine InnovTech Private Limited",
  productName: "SpineWorkspace",
  /** Section 00 header brand. */
  brand: "SpineWorkspace",
  category: "SPINEWORKSPACE",
  /** Canonical one-liner (YC application + site). Leads with the Platform. */
  oneLiner:
    "Spine Intelligence Platform is the governed business-context platform beneath every Workbench: it connects your existing tools, assembles permitted context and exposes it through explicit contracts, while your tools remain the systems of record.",
  /** One sentence for reviewers — Platform explicit, Workbenches as the product line. */
  corePositioning:
    "Spine Intelligence Platform is the platform; Human Workbench and the thirteen domain Workbenches are the products built on it, and adopting any one of them is optional.",
  summary:
    "Spine Intelligence Platform connects your business tools, assembles governed context and serves it to Workbenches, AI hosts and your own applications.",
  /** Footer brand statement + closing line (section 00). */
  footerBrandStatement: "Humans govern the business. AI helps the work.",
  closingLine:
    "Source systems stay authoritative. Authority stays with people. Context stays with the work.",
  tagline:
    "Source systems stay authoritative. Authority stays with people. Context stays with the work.",
  /** Spine Intelligence Platform — the platform layer beneath the workspace.
   *  The workspace remains the first-party experience built on it; the platform
   *  is consumable on its own through published contracts. */
  platform: {
    heading: "Spine Intelligence Platform",
    headline: "Shared business context. Governed intelligence. Any authorized frontend.",
    supporting:
      "Connect your existing business tools, assemble continuous context, and power human–AI work through one governed platform. Use domain applications, AI Home, or supported AI hosts to access the same permitted context, Work and continuity—through explicit APIs and shared controls.",
    loop: [
      "Connect",
      "Assemble context",
      "Reason and prepare",
      "Approve where required",
      "Execute",
      "Verify",
      "Continue",
    ],
    pillars: [
      {
        term: "Spine",
        body: "The connected foundation of business entities, relationships, evidence, Work and memory. Context remains continuous across the systems and applications your organization uses.",
      },
      {
        term: "Intelligence",
        body: "Models, agents and one role-aware Twin that use permitted context to investigate, explain and prepare work. Consequential actions follow policy, required approval and verification.",
      },
      {
        term: "Platform",
        body: "A configuration-driven foundation with identity, integrations, pipelines, retrieval, projections and operational controls—available through versioned APIs, SDKs and supported MCP interfaces.",
      },
      {
        term: "Memory",
        body: "User, organizational and agentic memory, classified by ownership and lifecycle—not trapped inside a service or model. Sharing and recall remain governed by current access.",
      },
      {
        term: "Configuration",
        body: "Configuration Fabric assembles the environment and its permitted variations. Spine Fabric supplies the governed business context at runtime.",
      },
    ],
    closingLine: "Context is continuous. Intelligence is governed. The Platform is shared.",
  },
  /** Homepage hero — section 01, verbatim. */
  /** Workbenches — the products built on the Platform. Adopting one is optional. */
  workbenches: {
    heading: "Workbenches",
    headline: "The products built on the Platform.",
    supporting:
      "A Workbench consumes governed context, capabilities and policy through the Platform. Human Workbench is the first-party business workspace; thirteen domain Workbenches package it for a specific function. Adopt one, several, or none.",
    firstParty: {
      name: "Human Workbench",
      body: "Business work in two modes — applications and collaborative canvases — with governed actions and one Twin.",
    },
    domains: [
      "Executive & Strategy",
      "Sales & Pipeline",
      "Revenue Operations",
      "Customer Success",
      "Customer Support",
      "Marketing & Demand",
      "Finance & Billing",
      "Operations & Process",
      "Product & Adoption",
      "Engineering & Delivery",
      "People & Talent",
      "Legal & Compliance",
      "Platform & Administration",
    ],
    /** What a Workbench is not. */
    boundary:
      "A Workbench is a product, not the Platform. The Platform's own consoles — Platform Console, Operator Console, Spine Fabric views, AI Workbench and Marketplace — are its user interface, not Workbenches.",
  },
  hero: {
    eyebrow: "SPINE INTELLIGENCE PLATFORM",
    headline: "One platform for governed business context.",
    accent: "Workbenches built on top of it.",
    lead:
      "Spine Intelligence Platform connects your existing tools, assembles permitted context and exposes it through explicit contracts. Human Workbench and thirteen domain Workbenches are the products built on it — adopt one, all, or none and build your own.",
    body:
      "Prepare the next step with AI. Review the evidence. Decide what happens next. Carry the decision forward with its context.",
    supporting:
      "Source systems stay authoritative. Authority stays with people. Context stays with the work.",
  },
  /** Header CTA + secondary action (section 00). */
  primaryCta: { href: "/get-started", label: "Get started" },
  secondaryContact: { href: "/contact", label: "Contact us" },
  /** Shared closing CTA (section 00). */
  closingCta: {
    heading: "Start with one account and a decision that matters.",
    body: "Bring the workflow and the systems behind it. Evaluate shared context, AI preparation and human review around the decision your team needs to make.",
    primary: { href: "/get-started", label: "Get started" },
    secondary: { href: "/demo", label: "Walk through an example" },
  },
  /** Open Graph / social defaults (section 26.H). */
  social: {
    siteName: "SpineWorkspace",
    title: "One platform for governed business context. Workbenches built on top of it.",
    description:
      "Spine Intelligence Platform is the governed business-context platform beneath every Workbench: it connects your existing tools, assembles permitted context and exposes it through explicit contracts, while your tools remain the systems of record.",
    imageText:
      "Spine Intelligence Platform / One platform for governed business context.",
  },
  /** Canonical origin for metadata (section 26.H). */
  canonicalOrigin: SITE_LINKS.product,
} as const;
