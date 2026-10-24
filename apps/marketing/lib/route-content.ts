/**
 * The existing route metadata and CTA authority. Hero copy was shortened by
 * the founder on 24 October 2026 across the complete public product site.
 * The 28 destinations and their metadata remain governed by product-paths.ts.
 */

export type HeroCta = { label: string; href: string };

export type RouteHero = {
  /** Metadata (26.H). */
  title: string;
  description: string;
  /** Hero. */
  eyebrow: string;
  heading: string;
  intro: string[];
  primary?: HeroCta;
  secondary?: HeroCta;
  /** Visual slug for the hero illustration; "Illustrative view" labelled. */
  visualSlug?: string;
  /** When true the page is kept out of search + sitemap (26.H: /thank-you). */
  noindex?: boolean;
};

export const ROUTE_HERO: Record<string, RouteHero> = {
  "/how-it-works": {
    title: "How It Works — SpineWorkspace",
    description:
      "Establish shared context, prepare with your Twin, then review, decide and continue with governed execution and the outcome retained.",
    eyebrow: "FROM CONTEXT TO OUTCOME",
    heading: "Connect. Prepare. Decide.",
    intro: ["The right context. A useful proposal. A decision your team owns."],
    primary: { label: "Get started", href: "/get-started" },
    secondary: { label: "Walk through an account example", href: "/demo" },
    visualSlug: "how-it-works",
  },
  "/platform": {
    title: "Platform — SpineWorkspace",
    description:
      "Fabric assembles context, people work in Workbench, the Twin prepares, humans decide and Runtime governs execution. The history carries forward.",
    eyebrow: "THE FOUNDATION OF THE WORKSPACE",
    heading: "One workspace. Connected by Spine.",
    intro: ["Explore the five parts that bring context, people and AI together."],
    primary: { label: "See how it works", href: "/how-it-works" },
    secondary: { label: "Discuss your environment", href: "/contact?topic=architecture" },
    visualSlug: "platform",
  },
  "/platform/fabric": {
    title: "Fabric — SpineWorkspace",
    description:
      "Relate authorized records, evidence, goals, decisions and outcomes into business context while source systems retain authority.",
    eyebrow: "SHARED BUSINESS CONTEXT",
    heading: "See the story behind the records.",
    intro: ["Connect permitted records, evidence and decisions while your tools keep their authoritative data."],
    primary: { label: "Explore an account workflow", href: "/solutions/account-success" },
    secondary: { label: "Get started", href: "/get-started" },
    visualSlug: "fabric",
  },
  "/platform/workbench": {
    title: "Workbench — SpineWorkspace",
    description:
      "Explore the main working place for role-aware context, investigation, commitments, proposals and human review.",
    eyebrow: "THE MAIN WORKING PLACE",
    heading: "Your work, with context.",
    intro: ["Dashboards, visual canvases, structured records and editable drafts. Your work stays connected to its context."],
    primary: { label: "Walk through an example", href: "/demo" },
    secondary: { label: "Get started", href: "/get-started" },
    visualSlug: "workbench",
  },
  "/platform/twin": {
    title: "Twin — SpineWorkspace",
    description:
      "Work with an AI counterpart that investigates permitted business context and prepares the next step within a defined scope.",
    eyebrow: "AI PREPARATION WITHIN YOUR SCOPE",
    heading: "Your AI counterpart, in context.",
    intro: ["Ask questions, prepare next steps and keep the evidence in view."],
    primary: { label: "See a guided workflow", href: "/demo" },
    secondary: { label: "Get started", href: "/get-started" },
    visualSlug: "twin",
  },
  "/platform/runtime": {
    title: "Runtime — SpineWorkspace",
    description:
      "Understand the boundary between proposal, authorization, execution and verification of a business operation.",
    eyebrow: "GOVERNED FOLLOW-THROUGH",
    heading: "Every action, within authority.",
    intro: ["Review the proposal, apply policy and follow the observable result."],
    primary: { label: "See the review flow", href: "/how-it-works" },
    secondary: { label: "Discuss governance requirements", href: "/contact?topic=security" },
    visualSlug: "runtime",
  },
  "/platform/spine-network": {
    title: "Spine Network — SpineWorkspace",
    description:
      "Explore governed MCP access and continuity of permitted business context and work checkpoints across compatible environments.",
    eyebrow: "CONTEXT ACROSS COMPATIBLE ENVIRONMENTS",
    heading: "Keep your work connected.",
    intro: ["Bring permitted context and continuity into compatible AI hosts and environments."],
    primary: { label: "Discuss your host environment", href: "/contact?topic=connections" },
    secondary: { label: "Understand connections", href: "/connections" },
    visualSlug: "spine-network",
  },
  "/connections": {
    title: "Connections — SpineWorkspace",
    description:
      "Understand how permitted context and capabilities can be accessed through supported source interfaces and existing host connections.",
    eyebrow: "YOUR EXISTING ENVIRONMENT",
    heading: "Keep the tools you already use.",
    intro: ["Connect around the work, through the access your environment supports."],
    primary: { label: "Review your environment", href: "/contact?topic=connections" },
    secondary: { label: "Get started", href: "/get-started" },
    visualSlug: "connect",
  },
  "/solutions": {
    title: "Solutions — SpineWorkspace",
    description:
      "Start with Account Success and Technical Account Success, or discuss a focused evaluation for another business responsibility.",
    eyebrow: "CONTEXT SHAPED BY RESPONSIBILITY",
    heading: "Start with the work you own.",
    intro: ["Begin with Account Success and Technical Account Success. Explore other responsibilities with us."],
    primary: { label: "Evaluate a workflow", href: "/get-started" },
    secondary: { label: "See how it works", href: "/how-it-works" },
    visualSlug: "solutions",
  },
  "/solutions/account-success": {
    title: "Account Success — SpineWorkspace",
    description:
      "Evaluate shared account context across goals, relationships, support history and commitments with AI preparation and human review.",
    eyebrow: "INITIAL WORKFLOW FOCUS · ACCOUNT SUCCESS",
    heading: "Prepare a better account review.",
    intro: ["Customer goals, commitments and evidence in one view."],
    primary: {
      label: "Evaluate Account Success",
      href: "/get-started?workflow=account-success",
    },
    secondary: { label: "Walk through an account example", href: "/demo" },
    visualSlug: "account-success",
  },
  "/solutions/technical-account-success": {
    title: "Technical Account Success — SpineWorkspace",
    description:
      "Evaluate context connecting incidents, dependencies and engineering work to customer commitments and outcomes.",
    eyebrow: "INITIAL WORKFLOW FOCUS · TECHNICAL ACCOUNT SUCCESS",
    heading: "Connect technical work to customer outcomes.",
    intro: ["Keep incidents, dependencies and customer commitments in the same conversation."],
    primary: {
      label: "Evaluate Technical Account Success",
      href: "/get-started?workflow=technical-account-success",
    },
    secondary: { label: "Read an escalation example", href: "/insights/technical-escalation" },
    visualSlug: "technical-account-success",
  },
  "/solutions/sales": {
    title: "Sales Workflow Evaluation — SpineWorkspace",
    description:
      "Discuss a Sales workflow that needs stakeholder history, customer commitments and delivery context for the next account decision.",
    eyebrow: "EXPLORE A WORKFLOW · SALES",
    heading: "Explore Sales workflows.",
    intro: ["Evaluate how account context could improve your next customer conversation."],
    primary: { label: "Discuss your Sales workflow", href: "/contact?topic=sales" },
    secondary: { label: "Explore the initial workflows", href: "/solutions" },
    visualSlug: "solutions",
  },
  "/solutions/finance": {
    title: "Finance Workflow Evaluation — SpineWorkspace",
    description:
      "Discuss how permitted financial, contractual and account evidence could support an appropriately authorized review.",
    eyebrow: "EXPLORE A WORKFLOW · FINANCE",
    heading: "Explore Finance workflows.",
    intro: ["Evaluate the records, approvals and context behind a financial decision."],
    primary: { label: "Discuss your Finance workflow", href: "/contact?topic=finance" },
    secondary: { label: "Review the governance approach", href: "/security" },
    visualSlug: "solutions",
  },
  "/solutions/operations": {
    title: "Operations Workflow Evaluation — SpineWorkspace",
    description:
      "Discuss a workflow that needs ownership, decisions, dependencies and outcome evidence preserved through team handoffs.",
    eyebrow: "EXPLORE A WORKFLOW · OPERATIONS",
    heading: "Explore Operations workflows.",
    intro: ["Evaluate a handoff with clear ownership, dependencies and evidence."],
    primary: { label: "Discuss your Operations workflow", href: "/contact?topic=operations" },
    secondary: { label: "Understand continuity across environments", href: "/platform/spine-network" },
    visualSlug: "solutions",
  },
  "/compare": {
    title: "Compare Approaches — SpineWorkspace",
    description:
      "Compare the roles of source tools, integrations, dashboards and AI with a workspace focused on governed context and follow-through.",
    eyebrow: "UNDERSTAND THE PRODUCT DISTINCTION",
    heading: "Keep your tools. Connect the work.",
    intro: ["See how shared context, AI preparation and review fit around your existing systems."],
    primary: { label: "Evaluate your workflow", href: "/get-started" },
    secondary: { label: "Walk through an example", href: "/demo" },
    visualSlug: "compare",
  },
  "/demo": {
    title: "Guided Account Workflow — SpineWorkspace",
    description:
      "Follow a fictional account example from scattered evidence to AI preparation, human review and a continuing outcome checkpoint.",
    eyebrow: "A GUIDED WORKFLOW",
    heading: "See the work take shape.",
    intro: ["Explore an illustrative flow from shared context to human review."],
    primary: { label: "Request a product walkthrough", href: "/contact?topic=demo" },
    secondary: { label: "Evaluate your own workflow", href: "/get-started" },
    visualSlug: "workbench",
  },
  "/pricing": {
    title: "Pricing & Evaluation — SpineWorkspace",
    description:
      "Discuss the supported scope, evaluation arrangement and commercial options for your first SpineWorkspace workflow.",
    eyebrow: "SCOPE THE WORK FIRST",
    heading: "Start small. Evaluate real work.",
    intro: ["Agree the workflow, environment and commercial terms with us."],
    primary: { label: "Request evaluation and pricing", href: "/contact?topic=pricing" },
    secondary: { label: "Explore the initial workflows", href: "/solutions" },
    visualSlug: "pricing",
  },
  "/security": {
    title: "Security & Governance — SpineWorkspace",
    description:
      "Explore access boundaries, delegated authority, source provenance and outcome evidence, then discuss your deployment requirements.",
    eyebrow: "ACCESS, AUTHORITY AND EVIDENCE",
    heading: "Authority stays with your team.",
    intro: ["Understand the access, review and knowledge boundaries behind the workspace."],
    primary: { label: "Discuss your security requirements", href: "/contact?topic=security" },
    secondary: { label: "Explore Runtime", href: "/platform/runtime" },
    visualSlug: "access",
  },
  "/faq": {
    title: "Frequently Asked Questions — SpineWorkspace",
    description:
      "Answers about the workspace, existing tools, the Twin, permissions, compatible environments and getting started.",
    eyebrow: "FREQUENTLY ASKED QUESTIONS",
    heading: "Your questions, answered.",
    intro: ["Quick answers about context, connections and how to begin."],
    primary: { label: "Get started", href: "/get-started" },
    secondary: { label: "Ask another question", href: "/contact" },
    visualSlug: "access",
  },
  "/why": {
    title: "Why SpineWorkspace",
    description:
      "Learn the product insight behind SpineWorkspace and continue to the Spine InnovTech site for the full founder story.",
    eyebrow: "THE REASON BEHIND THE WORKSPACE",
    heading: "The work deserves a memory.",
    intro: ["SpineWorkspace exists to keep context, decisions and follow-through together."],
    primary: { label: "See how the workspace works", href: "/how-it-works" },
    visualSlug: "why",
  },
  "/insights": {
    title: "Insights — SpineWorkspace",
    description:
      "Practical perspectives on account decisions, technical escalations and continuity of work across people, tools and AI environments.",
    eyebrow: "WORKING WITH SHARED CONTEXT",
    heading: "Perspectives on better work.",
    intro: ["Short reads on customer decisions, technical follow-through and continuity."],
    primary: { label: "Get started", href: "/get-started" },
    secondary: { label: "Contact for evaluation", href: "/contact" },
    visualSlug: "why",
  },
  "/insights/account-review": {
    title: "Prepare an Account Review — SpineWorkspace",
    description:
      "Start an account review with the decision, relevant evidence and open commitments, then retain the result for the next checkpoint.",
    eyebrow: "ACCOUNT SUCCESS",
    heading: "An account review needs the story.",
    intro: ["Start with the decision. Bring the evidence that helps your team make it."],
    primary: { label: "Explore Account Success", href: "/solutions/account-success" },
    visualSlug: "account-success",
  },
  "/insights/technical-escalation": {
    title: "Context for Technical Escalations — SpineWorkspace",
    description:
      "Keep the incident, customer outcome, technical hypothesis and authorized commitment distinct within the same review.",
    eyebrow: "TECHNICAL ACCOUNT SUCCESS",
    heading: "An escalation crosses team boundaries.",
    intro: ["Keep the customer impact, technical facts and next owner connected."],
    primary: { label: "Explore Technical Account Success", href: "/solutions/technical-account-success" },
    visualSlug: "technical-account-success",
  },
  "/insights/continuity-handoff": {
    title: "Preserve the Decision Through a Handoff — SpineWorkspace",
    description:
      "Carry the work identity, evidence, ownership and unresolved questions into the next permitted environment.",
    eyebrow: "WORK CONTINUITY",
    heading: "A handoff needs more than a task.",
    intro: ["Give the next person the decision, evidence and responsibility."],
    primary: { label: "Explore Spine Network and continuity", href: "/platform/spine-network" },
    visualSlug: "spine-network",
  },
  "/get-started": {
    title: "Get Started — SpineWorkspace",
    description:
      "Request a focused evaluation around the account review, technical commitment or business decision you want to improve.",
    eyebrow: "START WITH A FOCUSED EVALUATION",
    heading: "Bring one workflow.",
    intro: ["Tell us about your team and the work you want to improve."],
    secondary: { label: "Ask a question first", href: "/contact" },
    visualSlug: "connect",
  },
  "/contact": {
    title: "Contact — SpineWorkspace",
    description:
      "Contact SpineWorkspace about product evaluation, workflow fit, connected environments, pricing or security requirements.",
    eyebrow: "CONTACT SPINEWORKSPACE",
    heading: "Let’s talk.",
    intro: ["Choose a topic and send us your question."],
    primary: { label: "Start a workflow evaluation", href: "/get-started" },
    visualSlug: "connect",
  },
  "/thank-you": {
    title: "Inquiry Received — SpineWorkspace",
    description: "Thank you for contacting SpineWorkspace.",
    eyebrow: "INQUIRY RECEIVED",
    heading: "Thanks for getting in touch.",
    intro: ["We’ll follow up after reviewing your inquiry."],
    primary: { label: "Return to SpineWorkspace", href: "/" },
    secondary: { label: "Explore how it works", href: "/how-it-works" },
    noindex: true,
  },
};

export function routeHero(path: string): RouteHero | null {
  return ROUTE_HERO[path] ?? null;
}
