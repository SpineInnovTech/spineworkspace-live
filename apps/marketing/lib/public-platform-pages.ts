import type { Metadata } from "next";
import type { RouteHero } from "./route-content";

export const PLATFORM_PAGE_SLUGS = ["memory-continuity", "intelligence", "governance", "operations"] as const;
export type PlatformPageSlug = (typeof PLATFORM_PAGE_SLUGS)[number];

type PlatformPage = {
  hero: RouteHero;
  section: { id: string; headline: string; body: string };
  entries: { title: string; body: string }[];
  ordered?: boolean;
  boundary: { title: string; body: string };
  related: { label: string; href: string };
};

export const PLATFORM_PAGES: Record<PlatformPageSlug, PlatformPage> = {
  "memory-continuity": {
    hero: {
      title: "Memory & Continuity — Spine Platform",
      description: "Keep decisions, commitments and work history connected to their source evidence across authorized handoffs.",
      eyebrow: "Memory & Continuity",
      heading: "Every decision should inform the next.",
      intro: ["Preserve the context behind business work so it can continue across people, applications, teams, and AI environments."],
      primary: { label: "Explore memory scopes", href: "#memory" },
      secondary: { label: "Discuss continuity requirements", href: "/contact?topic=Continuity" },
    },
    section: { id: "memory", headline: "Memory with purpose and boundaries.", body: "What can be recalled depends on who owns the information, how it was recorded, and who is authorized to use it." },
    entries: [
      { title: "Personal memory", body: "Keep individual notes and working context separate from shared organizational records." },
      { title: "Organizational memory", body: "Preserve the shared decisions and commitments others are authorized to use, with references to their evidence." },
      { title: "AI working memory", body: "Carry relevant context between supported interactions without turning every conversation into organizational truth." },
      { title: "Continuity checkpoints", body: "Give the next person or session a starting point: what changed, what remains open, and which evidence supports it." },
    ],
    boundary: { title: "A candidate is not a published memory.", body: "Candidate information can be staged for review. It remains distinct from published memory; a review decision is not proof of promotion. A handoff should not resume from a stale or inaccessible checkpoint." },
    related: { label: "Read the continuity handoff scenario", href: "/insights/continuity-handoff" },
  },
  intelligence: {
    hero: {
      title: "Intelligence & AI — Spine Platform",
      description: "Ground one role-aware Twin and supported AI environments in relevant, authorized business context.",
      eyebrow: "Intelligence & AI",
      heading: "AI that understands the work, not just the question.",
      intro: ["Give AI the relevant business context, goals, responsibilities, permissions, and operational capabilities it needs to help move work forward."],
      primary: { label: "Meet Twin", href: "#twin" },
      secondary: { label: "Explore Spine Network MCP", href: "/developers/mcp" },
    },
    section: { id: "twin", headline: "Meet Twin, your role-aware AI counterpart.", body: "Twin is one capability, not a collection of departmental assistants. It helps assemble evidence, prepare work, and propose next steps within each person’s access." },
    entries: [
      { title: "Start with business context", body: "Give the model relevant entities, objectives, decisions, and source evidence instead of asking it to infer them from chat history." },
      { title: "Adapt to the responsibility", body: "An account owner could investigate renewal risks while a support lead reviews open escalations for the same account. Each sees only the context they are entitled to use." },
      { title: "Keep people in control", body: "Twin can prepare a proposal. The applicable authorization and approval requirements govern whether the operation can proceed." },
    ],
    boundary: { title: "The model is not the authority.", body: "The account example illustrates role-aware preparation; it is not an observed customer outcome. Model, host, and tool availability depend on configuration and support." },
    related: { label: "Explore how Twin prepares work", href: "/platform/twin" },
  },
  governance: {
    hero: {
      title: "Governance & Execution — Spine Platform",
      description: "Understand the path from evidence and policy through authorization, execution, and supported outcome verification.",
      eyebrow: "Governance & Execution",
      heading: "Intelligence with authority. Execution with accountability.",
      intro: ["Spine Platform places governance between intelligence and consequential business actions so work can move forward without removing human responsibility."],
      primary: { label: "Follow the execution steps", href: "#execution" },
      secondary: { label: "Explore security and trust", href: "/security" },
    },
    section: { id: "execution", headline: "From evidence to verified outcome.", body: "The control boundary belongs to Spine Platform, whether a proposal starts in Spine Workspace, an integration, or a supported external host." },
    ordered: true,
    entries: [
      { title: "Observe", body: "Resolve relevant context, signals, and source evidence." },
      { title: "Prepare", body: "Capture the proposed operation, its inputs, and the intended result." },
      { title: "Review", body: "Present the affected records and supporting evidence to the responsible person." },
      { title: "Authorize", body: "Resolve permissions and policy, and obtain human approval where required." },
      { title: "Execute", body: "Invoke only the authorized operation through the governed capability path." },
      { title: "Verify", body: "Where supported, independently read back the result and compare it with the approved intent." },
      { title: "Continue", body: "Retain the decision and available outcome evidence for subsequent work." },
    ],
    boundary: { title: "Approval is not outcome evidence.", body: "A prepared plan, accepted approval, provider response, and verified outcome are different states. If independent readback is unavailable or does not match, the outcome must not be presented as verified." },
    related: { label: "Explore the governed runtime", href: "/platform/runtime" },
  },
  operations: {
    hero: {
      title: "Platform Operations — Spine Platform",
      description: "Understand organization-scoped operations, the limits of service evidence, and the separate internal operator boundary.",
      eyebrow: "Platform Operations",
      heading: "Intelligence infrastructure you can understand and operate.",
      intro: ["Spine Workspace brings available views of services, integrations, and activity into one place, with separate authority for customer and internal operations."],
      primary: { label: "Explore service management", href: "#service-management" },
      secondary: { label: "Discuss deployment requirements", href: "/contact?topic=Spine%20Platform" },
    },
    section: { id: "service-management", headline: "Know what the evidence actually shows.", body: "The service catalogue tells you what is declared. It does not tell you that a service is healthy or that a particular operation worked." },
    entries: [
      { title: "Service inventory", body: "Identify the declared service and its documented responsibility or dependency." },
      { title: "Configuration and reachability", body: "Distinguish a configured connection from a service that has actually responded in the current environment." },
      { title: "Observed health", body: "Check the source and time of an available observation. Missing or stale telemetry should not be shown as healthy." },
      { title: "Execution evidence", body: "Inspect the available readback for a specific operation; neither inventory nor a health check proves its outcome." },
    ],
    boundary: { title: "One workspace does not mean one privilege level.", body: "Customer administrators operate within their verified organization scope. Internal infrastructure, deployments, incidents, and secrets require separate operator authority. This page is an overview, not a status dashboard or an operator entry point." },
    related: { label: "Explore Spine Workspace", href: "/workspace" },
  },
};

export function platformPageMetadata(slug: PlatformPageSlug): Metadata {
  const { title, description } = PLATFORM_PAGES[slug].hero;
  const url = `/platform/${slug}`;
  return { title, description, alternates: { canonical: url }, openGraph: { title, description, url } };
}
