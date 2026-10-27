/**
 * Product overview + Features copy (apex marketing). Complements platform pillar pages.
 */

export const PRODUCT_OVERVIEW_SECTIONS = {
  lead:
    "SpineWorkspace is the governed workspace where humans and AI share one view of the business. Your tools stay the systems of record. Your team reviews evidence, decides, and carries outcomes forward.",
  pillars: [
    {
      title: "How it works",
      body: "From scattered records to a reviewed next step — assemble context, prepare with Twin, decide, and continue.",
      href: "/how-it-works",
    },
    {
      title: "Features",
      body: "Context assembly, role-aware work surfaces, Twin preparation, human authority, and governed execution.",
      href: "/features",
    },
    {
      title: "Platform",
      body: "Fabric, Workbench, Twin, Runtime, and Spine Network — one architecture for shared context and follow-through.",
      href: "/platform",
    },
    {
      title: "Solutions",
      body: "Start with Account Success or Technical Account Success on dedicated subdomain doors, or evaluate other responsibilities.",
      href: "/solutions",
    },
  ],
} as const;

export type ProductFeature = {
  name: string;
  summary: string;
  href?: string;
};

export const PRODUCT_FEATURES: readonly ProductFeature[] = [
  {
    name: "Shared business context",
    summary:
      "Relate authorized records, evidence, goals, and decisions around the account — without replacing your systems of record.",
    href: "/platform/fabric",
  },
  {
    name: "Role-aware Workbench",
    summary:
      "Work from surfaces matched to responsibility and current work context, with the history and evidence in view.",
    href: "/platform/workbench",
  },
  {
    name: "Twin preparation",
    summary:
      "Investigate permitted context and draft the next step with reasoning and evidence your team can review.",
    href: "/platform/twin",
  },
  {
    name: "Human authority",
    summary:
      "People approve anything consequential. Policy and entitlements govern what may run — not silent automation.",
  },
  {
    name: "Governed Runtime",
    summary:
      "Separate proposal, approval, execution, and verification. Reconcile outcomes to source systems.",
    href: "/platform/runtime",
  },
  {
    name: "Connections",
    summary:
      "Bring permitted context from existing tools and host-controlled capabilities into the work in front of you.",
    href: "/connections",
  },
  {
    name: "Spine Network",
    summary:
      "Continue permitted context and checkpoints in compatible AI hosts and developer environments.",
    href: "/platform/spine-network",
  },
  {
    name: "Continuity",
    summary:
      "Decisions and outcomes stay with the work across handoffs and sessions — the story does not restart in a new chat.",
    href: "/how-it-works",
  },
];
