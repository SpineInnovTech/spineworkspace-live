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
  /** Canonical one-liner (YC application + site). */
  oneLiner:
    "SpineWorkspace is the governed workspace where humans and AI share one view of the business, while your existing tools remain the systems of record.",
  /** One sentence for reviewers — leads with outcome, not plumbing. */
  corePositioning:
    "SpineWorkspace is where humans and AI share one governed view of the business, while your existing tools keep the record.",
  summary:
    "SpineWorkspace is the governed workspace where humans and AI share one view of the business, while your existing tools remain the systems of record.",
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
  hero: {
    eyebrow: "SPINEWORKSPACE",
    headline: "Humans govern the business.",
    accent: "AI helps the work.",
    lead:
      "SpineWorkspace is where humans and AI share one governed view of the business. Your existing tools keep the record. Your Twin prepares the next step. You decide. The story continues.",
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
    title: "Spine Intelligence Platform — Shared business context. Governed intelligence.",
    description:
      "Connect your existing business tools, assemble continuous context, and power human–AI work through one governed platform. Use domain applications, AI Home, or supported AI hosts to access the same permitted context, Work and continuity.",
    imageText:
      "Spine Intelligence Platform / Shared business context. Governed intelligence.",
  },
  /** Canonical origin for metadata (section 26.H). */
  canonicalOrigin: SITE_LINKS.product,
} as const;
