/**
 * Unified Pricing Configuration
 * 
 * SINGLE SOURCE OF TRUTH for all pricing across the application.
 * Following Hard Rule #3: Single pricing source - all pricing from unified config.
 * 
 * This eliminates pricing inconsistencies ($99 vs $49 confusion).
 * Any pricing display must import from this file.
 */

export interface PricingPlan {
  id: string;
  name: string;
  price: {
    monthly: string;
    annual: string;
  };
  priceNote: string;
  description: string;
  features: string[];
  cta: string;
  highlighted: boolean;
  trialDays: number;
}

export const PRICING_PLANS: PricingPlan[] = [
  {
    id: "starter",
    name: "Starter",
    price: {
      monthly: "Free",
      annual: "Free",
    },
    priceNote: "Up to 3 users",
    description: "For small teams getting started with unified operations.",
    features: [
      "3 team members",
      "5 integrations",
      "Core workspace modules",
      "Basic AI suggestions",
      "7-day data retention",
      "Community support",
    ],
    cta: "Get started free",
    highlighted: false,
    trialDays: 0,
  },
  {
    id: "pro",
    name: "Pro",
    price: {
      monthly: "$49",
      annual: "$39",
    },
    priceNote: "per user / month",
    description: "For growing teams that need full AI capabilities and governance.",
    features: [
      "Unlimited team members",
      "Unlimited integrations",
      "All 15 workspace modules",
      "7 AI agents with HITL",
      "Full cognitive layer",
      "90-day data retention",
      "Priority support",
      "Custom department hubs",
    ],
    cta: "Start free trial",
    highlighted: true,
    trialDays: 14,
  },
  {
    id: "enterprise",
    name: "Enterprise",
    price: {
      monthly: "Custom",
      annual: "Custom",
    },
    priceNote: "tailored to your org",
    description: "For organizations with advanced security, compliance, and scale needs.",
    features: [
      "Everything in Pro",
      "SSO & SAML authentication",
      "Custom data retention",
      "Dedicated AI model training",
      "SLA guarantees",
      "Dedicated success manager",
      "Custom integrations",
      "On-premise deployment option",
    ],
    cta: "Talk to sales",
    highlighted: false,
    trialDays: 30,
  },
];

export const PRICING_METADATA = {
  currency: "USD",
  annualDiscount: "20%",
  freeTrialDays: 14,
  enterpriseMinSeats: 50,
};

export const PRICING_FAQS = [
  {
    q: "How does the free plan work?",
    a: "The Starter plan is free forever for up to 3 users. You get access to core workspace modules and basic AI suggestions with no credit card required.",
  },
  {
    q: "What's included in the free trial?",
    a: `The ${PRICING_METADATA.freeTrialDays}-day Pro trial includes all features — all 15 modules, 7 AI agents, the full cognitive layer, and unlimited integrations. No credit card needed to start.`,
  },
  {
    q: "How does Human-in-the-Loop billing work?",
    a: "HITL is included in all plans. AI agents propose actions and you approve or reject them — there's no per-action billing. The system learns from your decisions.",
  },
  {
    q: "Can I change plans later?",
    a: "Yes, you can upgrade or downgrade at any time. When upgrading, you'll be prorated. When downgrading, the change takes effect at your next billing cycle.",
  },
  {
    q: "What integrations are supported?",
    a: "We support 200+ integrations out of the box including Salesforce, HubSpot, Jira, Slack, Notion, Linear, GitHub, and more. Enterprise plans include custom integration support.",
  },
  {
    q: "Is my data secure?",
    a: "Absolutely. All data is encrypted at rest and in transit. We're SOC 2 Type II certified with GDPR compliance. Enterprise plans offer additional security controls and on-premise options.",
  },
];

export function getPlanById(id: string): PricingPlan | undefined {
  return PRICING_PLANS.find(plan => plan.id === id);
}

export function calculateAnnualSavings(monthlyPrice: number): number {
  const annualPrice = monthlyPrice * 12 * 0.8; // 20% discount
  return (monthlyPrice * 12) - annualPrice;
}

export function formatPrice(price: string, period: string = "month"): string {
  if (price === "Free" || price === "Custom") {
    return price;
  }
  return `${price}/${period === "month" ? "mo" : "yr"}`;
}
