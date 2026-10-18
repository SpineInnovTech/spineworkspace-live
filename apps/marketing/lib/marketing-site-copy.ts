import { MARKETING_POSITIONING } from "./marketing-positioning";
import { PUBLIC_SOLUTIONS, type PublicSolution } from "./solution-taxonomy";

export type MarketingPageContent = {
  eyebrow: string;
  title: string;
  description: string;
  points: string[];
  cta: string;
  ctaHref?: string;
  integrations?: string;
  secondaryCta?: { label: string; href: string };
};

export const MARKETING_CLAIM_FOOTNOTE =
  "Capability availability varies by tenant, host, and profile. Marketing describes design intent unless a page states verified evidence.";

export const EXAMPLE_SOURCE_CATEGORIES =
  "CRM · Support · Billing · Communication · Documents · Engineering · Data · AI tools";

export const WORK_LENS_POINTS = [
  "Work-centered queues and handoffs",
  "Business context with source labels",
  "Governed proposals before action",
] as const;

/** Legacy workbench slugs → keys in marketing-route solutions map */
export const SOLUTION_SLUG_ALIASES: Record<string, string> = {
  "customer-success": "cs",
  "product-engineering": "productengineering",
  "customer-support": "support",
  "memoryandknowledge": "content",
  "technical-account-success": "technical-account-success",
};

export function primaryWorkspaceCta(): { label: string; href: string } {
  return MARKETING_POSITIONING.access;
}

export function solutionFromTaxonomy(slug: string): MarketingPageContent | null {
  const entry: PublicSolution | undefined = PUBLIC_SOLUTIONS.find(
    (s) => s.id === slug || s.href === `/solutions/${slug}`
  );
  if (!entry) return null;

  return {
    eyebrow: `Work lens · ${entry.name}`,
    title: `${entry.name}: context organized around the work.`,
    description: entry.description,
    points: [...WORK_LENS_POINTS],
    integrations: EXAMPLE_SOURCE_CATEGORIES,
    cta: MARKETING_POSITIONING.access.label,
    ctaHref: MARKETING_POSITIONING.access.href,
    secondaryCta: { label: "Back to overview", href: "/" },
  };
}

export const MARKETING_ROUTE_OVERRIDES: Record<string, MarketingPageContent> = {
  product: {
    eyebrow: MARKETING_POSITIONING.category,
    title: "A shared workspace for daily work, knowledge, and your Twin.",
    description:
      "Spine Workspace organizes governed business context around Work—not another dashboard or chatbot. Start in the bench, discover authorized capabilities through your host, and grow context as evidence arrives.",
    points: [
      "My Work, tasks, lists, and queues on day one",
      "Twin assistance within approval boundaries",
      "Activation and ecosystem readiness inside the bench",
    ],
    cta: MARKETING_POSITIONING.access.label,
    ctaHref: MARKETING_POSITIONING.access.href,
  },
  "spine-workspace": {
    eyebrow: MARKETING_POSITIONING.category,
    title: "A shared workspace for daily work, knowledge, and your Twin.",
    description:
      "Spine Workspace organizes governed business context around Work. Arrive in the working bench; discover the authorized ecosystem; let context mature with evidence.",
    points: [
      "Work as the coordination unit",
      "Host-first connection reuse where authorized",
      "Separate action approval and knowledge publication",
    ],
    cta: MARKETING_POSITIONING.access.label,
    ctaHref: MARKETING_POSITIONING.access.href,
  },
  solutions: {
    eyebrow: "Spine Workspace solutions",
    title: "One workspace. Different work lenses.",
    description:
      "Operating functions and industries are examples of how teams orient work—not separate products. Each lens emphasizes the same workspace with role-relevant context.",
    points: [
      "Account Success · Sales · Finance · Support · RevOps",
      "Marketing · Product & Engineering · Operations · Leadership",
      "Illustrative lenses—not a fixed role catalog",
    ],
    cta: MARKETING_POSITIONING.access.label,
    ctaHref: MARKETING_POSITIONING.access.href,
  },
  "how-it-works": {
    eyebrow: "How it works",
    title: "Start working. Let context grow around the work.",
    description:
      "Sign in, resolve the workspace, and arrive in the bench. Discover authorized tools and capabilities already available through your chosen host—without a connector-shopping first step.",
    points: [
      "Work surfaces first: My Work, Today, tasks, and queues",
      "Readiness and gaps visible inside the bench (Activation Hub)",
      "Prepare · Approve · Act · Verify · Continue",
    ],
    cta: MARKETING_POSITIONING.access.label,
    ctaHref: MARKETING_POSITIONING.access.href,
    secondaryCta: MARKETING_POSITIONING.secondaryCta,
  },
  activation: {
    eyebrow: "Get started",
    title: "Start Workspace Free",
    description:
      "Begin in the working bench. Connect or authorize only when a genuine new grant is required—not because your role, agent, or session changed.",
    points: [
      "Resolve workspace and land in the bench",
      "Review discovered estate and readiness in-product",
      "Grow business context as sources and evidence allow",
    ],
    cta: MARKETING_POSITIONING.access.label,
    ctaHref: MARKETING_POSITIONING.access.href,
  },
  integrations: {
    eyebrow: "Compatibility",
    title: "Use the connections you already have.",
    description:
      "When a host already holds an authorized tool connection, Spine Workspace is designed to use that route. Native records stay with source systems; Spine preserves normalized context and continuity references.",
    points: [
      "Host-controlled capability preferred",
      "Discovered ≠ automatically executable",
      "Authorization denied is never bypassed",
    ],
    integrations: EXAMPLE_SOURCE_CATEGORIES,
    cta: MARKETING_POSITIONING.access.label,
    ctaHref: MARKETING_POSITIONING.access.href,
  },
  platform: {
    eyebrow: "Spine fabric",
    title: "Governed business context beneath the workspace.",
    description:
      "The Spine fabric holds normalized business context, relationships, evidence references, and continuity—not a replacement for your operational systems of record.",
    points: [
      "Business Context and Work contracts",
      "Capability resolution without leaking providers",
      "Governance, execution, and verification boundaries",
    ],
    integrations: EXAMPLE_SOURCE_CATEGORIES,
    cta: "Read trust and security",
    ctaHref: "/security",
  },
  security: {
    eyebrow: "Trust",
    title: "Your context. Your authority. Your audit trail.",
    description:
      "Scoped access, tenant boundaries, exact approvals, and evidence—where implementation supports the claim for your profile and environment.",
    points: [
      "Historical recall does not grant authority",
      "Personal, AI continuity, and org knowledge stay distinct",
      "Governed publication for organizational memory",
    ],
    cta: "Contact security",
    ctaHref: "/contact",
  },
  customers: {
    eyebrow: "Customer stories",
    title: "Less switching. More forward motion.",
    description:
      "Stories emphasize operating patterns and continuity—not unverified performance statistics.",
    points: [
      "Work-centered handoffs",
      "Source-linked context",
      "Governed action with evidence",
    ],
    cta: "Talk to our team",
    ctaHref: "/contact",
  },
  marketplace: {
    eyebrow: "Capabilities",
    title: "Extend the workspace without losing control.",
    description:
      "Semantic capabilities resolve through governance—not a headline integration marketplace. MCP and plugins remain supporting compatibility surfaces.",
    points: [
      "Capability intents, not connector names",
      "Explicit scopes and approvals",
      "Provider-linked evidence where available",
    ],
    cta: MARKETING_POSITIONING.access.label,
    ctaHref: MARKETING_POSITIONING.access.href,
  },
  auth: {
    eyebrow: "Spine Workspace",
    title: "Continue your work with shared context.",
    description: "Sign in to the governed workspace. Your Twin, work, and continuity boundaries resolve with your profile.",
    points: [
      "One workspace entry",
      "Work-first landing",
      "Authority separate from discovery",
    ],
    cta: MARKETING_POSITIONING.signIn.label,
    ctaHref: MARKETING_POSITIONING.signIn.href,
  },
};

export const MARKETING_DEFAULT_PAGE: MarketingPageContent = {
  eyebrow: MARKETING_POSITIONING.productName,
  title: "Your work already has the data. Spine Workspace gives it context.",
  description: MARKETING_POSITIONING.summary,
  points: [
    "Daily work, knowledge, Twin, and approvals in one bench",
    "Host-first ecosystem discovery",
    MARKETING_POSITIONING.tagline,
  ],
  cta: MARKETING_POSITIONING.access.label,
  ctaHref: MARKETING_POSITIONING.access.href,
};
