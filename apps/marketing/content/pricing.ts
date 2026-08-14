import type { PricingPlanSummary } from "./types";

export const PRICING_PLANS: PricingPlanSummary[] = [
  {
    id: "starter",
    name: "Starter",
    priceLabel: "$49/user/month",
    description: "For individuals and small teams getting started with one domain workflow.",
    highlights: [
      "1 workspace",
      "Core domain views",
      "Contextual AI assistance",
      "Basic governed actions",
      "Standard integrations",
    ],
    cta: {
      label: "Start free",
      href: "/signup",
      variant: "primary",
    },
  },
  {
    id: "growth",
    name: "Growth",
    priceLabel: "$149/user/month",
    description:
      "For cross-functional teams that need deeper context, workflows, and operational visibility.",
    highlights: [
      "Multiple domain solutions",
      "Advanced workflows and automations",
      "Cross-system context",
      "Expanded governance controls",
      "Team analytics and collaboration",
    ],
    cta: {
      label: "Book a demo",
      href: "/book-demo",
      variant: "primary",
    },
  },
  {
    id: "enterprise",
    name: "Enterprise",
    priceLabel: "Custom pricing",
    description:
      "For organizations that need governed multi-system execution, advanced security, and custom operating models.",
    highlights: [
      "Enterprise governance",
      "Custom integrations and policies",
      "Advanced approvals and audit",
      "Domain-specific rollout",
      "Dedicated support and onboarding",
    ],
    cta: {
      label: "Talk to sales",
      href: "/contact",
      variant: "primary",
    },
  },
];

export const PRICING_PAGE_CONTENT = {
  seo: {
    title: "Pricing | Spine Workspace",
    description:
      "Explore Spine Workspace pricing for self-organizing, governed human–AI work across operational domains.",
  },
  hero: {
    eyebrow: "Pricing",
    title: "Pricing for governed human–AI work",
    subtitle:
      "Start with one team, expand across functions, and scale into governed cross-system execution as your workspace matures.",
    primaryCta: {
      label: "Start free",
      href: "/signup",
      variant: "primary",
    },
    secondaryCta: {
      label: "Book a demo",
      href: "/book-demo",
      variant: "secondary",
    },
  },
  comparisonNotes: [
    "All plans include the Spine Workspace workspace, contextual AI assistance, and governed operational workflows.",
    "Solution pages highlight the recommended plan for each domain.",
    "Enterprise plans support broader governance, higher integration depth, and custom rollout requirements.",
  ],
} as const;
