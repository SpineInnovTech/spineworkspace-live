/** Canonical public language for the marketing application. */
export const MARKETING_POSITIONING = {
  companyName: "Spine InnovLabs",
  productName: "SpineWorkspace",
  category: "The connected workspace for people and AI",
  platformCategory: "Operational Continuity Platform",
  tagline: "Context you own. AI you rent. Approval in between.",
  summary:
    "A connected workspace where people and their AI Twin work from the same governed business context — across the tools the company already uses.",
  doctrine: {
    headline: "Your work already has the data.",
    subhead: "SpineWorkspace gives it context.",
    humansGovern: "Humans govern. AI helps. Spine preserves continuity.",
  },
  access: {
    href: "https://app.spineworkspace.com/signup?next=%2Fworkspace%2Fmy-work",
    label: "Start Workspace Free",
  },
  signIn: {
    href: "https://app.spineworkspace.com/login?next=%2Fworkspace%2Fmy-work",
    label: "Sign in",
  },
  secondaryCta: {
    href: "#how-it-works",
    label: "See how work comes together",
  },
  solutionsCta: {
    href: "/solutions",
    label: "Explore solutions",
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
