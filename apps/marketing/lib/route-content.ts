/**
 * Per-route hero and metadata, from the SpineWorkspace Product Website Content
 * Master (Refined, 22 Oct 2026). Hero copy comes from each page's section
 * (02–25). `title`/`description` come from the route & metadata master (26.H).
 *
 * Task 1 owns the site frame, the homepage, the route map and metadata. The
 * platform, solution, compare/demo/connections and insights pages are owned by
 * tasks 2–4; here they are rendered as thin pages that show each page's master
 * hero (H1, intro, CTAs) so navigation never 404s while the deeper body is
 * built. Brand renders as one word everywhere.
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
    heading: "Understand the situation. Prepare the next step. Decide what happens.",
    intro: [
      "Work from shared, authorized context. Let your Twin help prepare. Keep the human decision and the outcome connected to the work.",
    ],
    primary: { label: "Get started", href: "/get-started" },
    secondary: { label: "Walk through an account example", href: "/demo" },
    visualSlug: "how-it-works",
  },
  "/platform": {
    title: "Platform — SpineWorkspace",
    description:
      "Fabric assembles context, people work in Workbench, the Twin prepares, humans decide and Runtime governs execution. The history carries forward.",
    eyebrow: "THE FOUNDATION OF THE WORKSPACE",
    heading: "Shared context. Human decisions. Governed execution.",
    intro: [
      "SpineWorkspace gives people and AI one governed view of the business. Its components carry the context from understanding through preparation, human review, execution and the next handoff.",
      "Your existing tools remain the systems of record.",
    ],
    primary: { label: "See how it works", href: "/how-it-works" },
    secondary: { label: "Discuss your environment", href: "/contact?topic=architecture" },
    visualSlug: "platform",
  },
  "/platform/fabric": {
    title: "Fabric — SpineWorkspace",
    description:
      "Relate authorized records, evidence, goals, decisions and outcomes into business context while source systems retain authority.",
    eyebrow: "SHARED BUSINESS CONTEXT",
    heading: "See the account behind the scattered records.",
    intro: [
      "Fabric assembles authorized records, evidence, goals, decisions and outcomes into shared context, so people and AI can understand the business work in front of them.",
      "Your existing tools remain the systems of record.",
    ],
    primary: { label: "Explore an account workflow", href: "/solutions/account-success" },
    secondary: { label: "Get started", href: "/get-started" },
    visualSlug: "fabric",
  },
  "/platform/workbench": {
    title: "Workbench — SpineWorkspace",
    description:
      "Explore the main working place for role-aware context, investigation, commitments, proposals and human review.",
    eyebrow: "THE MAIN WORKING PLACE",
    heading: "Work with the context in front of you.",
    intro: [
      "The Workbench is your main working place in SpineWorkspace. Review accounts, commitments, tasks and decisions through role-aware surfaces, with the context needed to understand what matters.",
    ],
    primary: { label: "Walk through an example", href: "/demo" },
    secondary: { label: "Get started", href: "/get-started" },
    visualSlug: "workbench",
  },
  "/platform/twin": {
    title: "Twin — SpineWorkspace",
    description:
      "Work with an AI counterpart that investigates permitted business context and prepares the next step within a defined scope.",
    eyebrow: "AI PREPARATION WITHIN YOUR SCOPE",
    heading: "Your Twin prepares from the context of your work.",
    intro: [
      "Your Twin investigates the shared business context you are authorized to use and prepares the next step from it.",
      "Review its reasoning and evidence. Decide what should happen and provide the approvals required by policy.",
    ],
    primary: { label: "See a guided workflow", href: "/demo" },
    secondary: { label: "Get started", href: "/get-started" },
    visualSlug: "twin",
  },
  "/platform/runtime": {
    title: "Runtime — SpineWorkspace",
    description:
      "Understand the boundary between proposal, authorization, execution and verification of a business operation.",
    eyebrow: "GOVERNED FOLLOW-THROUGH",
    heading: "Know what was authorized—and what happened next.",
    intro: [
      "Runtime governs execution after a next step is proposed. It evaluates authority, enforces required approvals and keeps the operation and observed outcome connected to the decision.",
    ],
    primary: { label: "See the review flow", href: "/how-it-works" },
    secondary: { label: "Discuss governance requirements", href: "/contact?topic=security" },
    visualSlug: "runtime",
  },
  "/platform/spine-network": {
    title: "Spine Network — SpineWorkspace",
    description:
      "Explore governed MCP access and continuity of permitted business context and work checkpoints across compatible environments.",
    eyebrow: "CONTEXT ACROSS COMPATIBLE ENVIRONMENTS",
    heading: "Continue the same work beyond a single AI session.",
    intro: [
      "Spine Network brings permitted business context and work checkpoints to compatible AI hosts, developer environments and connected systems.",
      "The Workbench remains the main working place. External environments participate through the interfaces and authority they are permitted to expose.",
    ],
    primary: { label: "Discuss your host environment", href: "/contact?topic=connections" },
    secondary: { label: "Understand connections", href: "/connections" },
    visualSlug: "spine-network",
  },
  "/connections": {
    title: "Connections — SpineWorkspace",
    description:
      "Understand how permitted context and capabilities can be accessed through supported source interfaces and existing host connections.",
    eyebrow: "YOUR EXISTING ENVIRONMENT",
    heading: "Your tools keep the record. Their context informs the work.",
    intro: [
      "Bring authorized information from your business tools into the account, commitment or decision you are working on. Access follows the interfaces and permissions your environment exposes.",
    ],
    primary: { label: "Review your environment", href: "/contact?topic=connections" },
    secondary: { label: "Get started", href: "/get-started" },
    visualSlug: "connect",
  },
  "/solutions": {
    title: "Solutions — SpineWorkspace",
    description:
      "Start with Account Success and Technical Account Success, or discuss a focused evaluation for another business responsibility.",
    eyebrow: "CONTEXT SHAPED BY RESPONSIBILITY",
    heading: "Different roles. One governed business story.",
    intro: [
      "Account owners, technical leads and finance reviewers have different responsibilities. SpineWorkspace brings shared business context into views matched to those responsibilities, with access and authority preserved.",
    ],
    primary: { label: "Evaluate a workflow", href: "/get-started" },
    secondary: { label: "See how it works", href: "/how-it-works" },
    visualSlug: "solutions",
  },
  "/solutions/account-success": {
    title: "Account Success — SpineWorkspace",
    description:
      "Evaluate shared account context across goals, relationships, support history and commitments with AI preparation and human review.",
    eyebrow: "INITIAL WORKFLOW FOCUS · ACCOUNT SUCCESS",
    heading: "Understand the account before you decide the next step.",
    intro: [
      "Bring customer goals, stakeholder relationships, support history and open commitments into one governed account story.",
      "Your Twin helps prepare the next step. Your team reviews the evidence, owns the decision and follows the outcome.",
    ],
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
    heading: "Connect technical reality to the customer outcome.",
    intro: [
      "An incident, integration dependency or adoption blocker matters because of the customer commitment or goal it affects.",
      "SpineWorkspace brings that context into the same review so technical teams and account owners can prepare a coordinated next step.",
    ],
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
    heading: "Bring the business context into the next account conversation.",
    intro: [
      "A sales decision can depend on stakeholder history, existing commitments, service experience and delivery expectations held across different systems.",
      "Explore how a governed account story could help your team prepare a better-informed next step while your CRM keeps its record.",
    ],
    primary: { label: "Discuss your Sales workflow", href: "/contact?topic=sales" },
    secondary: { label: "Explore the initial workflows", href: "/solutions" },
    visualSlug: "solutions",
  },
  "/solutions/finance": {
    title: "Finance Workflow Evaluation — SpineWorkspace",
    description:
      "Discuss how permitted financial, contractual and account evidence could support an appropriately authorized review.",
    eyebrow: "EXPLORE A WORKFLOW · FINANCE",
    heading: "Review the business context behind a financial decision.",
    intro: [
      "A finance question may depend on an invoice, a contractual commitment, an account conversation and the work performed to meet it.",
      "Explore how those permitted references could be reviewed together while financial and contract systems retain their authoritative records.",
    ],
    primary: { label: "Discuss your Finance workflow", href: "/contact?topic=finance" },
    secondary: { label: "Review the governance approach", href: "/security" },
    visualSlug: "solutions",
  },
  "/solutions/operations": {
    title: "Operations Workflow Evaluation — SpineWorkspace",
    description:
      "Discuss a workflow that needs ownership, decisions, dependencies and outcome evidence preserved through team handoffs.",
    eyebrow: "EXPLORE A WORKFLOW · OPERATIONS",
    heading: "Keep ownership and context together through the handoff.",
    intro: [
      "Work can cross several teams before an outcome is complete. Each handoff needs to preserve the decision, evidence, dependencies and responsibility behind the next step.",
      "Explore a governed continuity workflow around the systems your teams already use.",
    ],
    primary: { label: "Discuss your Operations workflow", href: "/contact?topic=operations" },
    secondary: { label: "Understand continuity across environments", href: "/platform/spine-network" },
    visualSlug: "solutions",
  },
  "/compare": {
    title: "Compare Approaches — SpineWorkspace",
    description:
      "Compare the roles of source tools, integrations, dashboards and AI with a workspace focused on governed context and follow-through.",
    eyebrow: "UNDERSTAND THE PRODUCT DISTINCTION",
    heading: "Where the business context, human decision and outcome stay together.",
    intro: [
      "Your tools record activity, integrations move information, and AI helps investigate or prepare. SpineWorkspace brings those contributions into a governed workspace around the business decision.",
      "Compare that role with the capabilities you already have.",
    ],
    primary: { label: "Evaluate your workflow", href: "/get-started" },
    secondary: { label: "Walk through an example", href: "/demo" },
    visualSlug: "compare",
  },
  "/demo": {
    title: "Guided Account Workflow — SpineWorkspace",
    description:
      "Follow a fictional account example from scattered evidence to AI preparation, human review and a continuing outcome checkpoint.",
    eyebrow: "A GUIDED WORKFLOW",
    heading: "Follow an account decision from context to next step.",
    intro: [
      "Follow a fictional account through shared context, Twin preparation, human review and governed follow-through.",
      "Illustrative example · Fictional account scenario.",
      "Source and action availability must be confirmed for the environment being evaluated.",
    ],
    primary: { label: "Request a product walkthrough", href: "/contact?topic=demo" },
    secondary: { label: "Evaluate your own workflow", href: "/get-started" },
    visualSlug: "workbench",
  },
  "/pricing": {
    title: "Pricing & Evaluation — SpineWorkspace",
    description:
      "Discuss the supported scope, evaluation arrangement and commercial options for your first SpineWorkspace workflow.",
    eyebrow: "SCOPE THE WORK FIRST",
    heading: "Plan the right starting point for your team.",
    intro: [
      "Choose the workflow, the people involved and the systems holding its context. Discuss the supported scope and commercial options for your first evaluation.",
    ],
    primary: { label: "Request evaluation and pricing", href: "/contact?topic=pricing" },
    secondary: { label: "Explore the initial workflows", href: "/solutions" },
    visualSlug: "pricing",
  },
  "/security": {
    title: "Security & Governance — SpineWorkspace",
    description:
      "Explore access boundaries, delegated authority, source provenance and outcome evidence, then discuss your deployment requirements.",
    eyebrow: "ACCESS, AUTHORITY AND EVIDENCE",
    heading: "Shared context needs clear boundaries.",
    intro: [
      "SpineWorkspace is designed around authorized context, human authority and accountable execution. Review the controls and evidence that apply to your release, deployment and connected systems.",
    ],
    primary: { label: "Discuss your security requirements", href: "/contact?topic=security" },
    secondary: { label: "Explore Runtime", href: "/platform/runtime" },
    visualSlug: "access",
  },
  "/faq": {
    title: "Frequently Asked Questions — SpineWorkspace",
    description:
      "Answers about the workspace, existing tools, the Twin, permissions, compatible environments and getting started.",
    eyebrow: "FREQUENTLY ASKED QUESTIONS",
    heading: "How SpineWorkspace fits your business.",
    intro: [
      "Understand where your records stay, how people and AI work together, and what governs the next step.",
    ],
    primary: { label: "Get started", href: "/get-started" },
    secondary: { label: "Ask another question", href: "/contact" },
    visualSlug: "access",
  },
  "/why": {
    title: "Why SpineWorkspace",
    description:
      "Learn the product insight behind SpineWorkspace and continue to the Spine InnovTech site for the full founder story.",
    eyebrow: "THE REASON BEHIND THE WORKSPACE",
    heading: "Technology should understand the business it serves.",
    intro: [
      "SpineWorkspace is the workspace where that understanding is shared by people and AI—and governed.",
    ],
    primary: { label: "See how the workspace works", href: "/how-it-works" },
    visualSlug: "why",
  },
  "/insights": {
    title: "Insights — SpineWorkspace",
    description:
      "Practical perspectives on account decisions, technical escalations and continuity of work across people, tools and AI environments.",
    eyebrow: "WORKING WITH SHARED CONTEXT",
    heading: "Practical perspectives on the next business decision.",
    intro: [
      "Explore how context, AI preparation, human authority and continuity fit into account work and the handoffs around it.",
    ],
    primary: { label: "Get started", href: "/get-started" },
    secondary: { label: "Contact for evaluation", href: "/contact" },
    visualSlug: "why",
  },
  "/insights/account-review": {
    title: "Prepare an Account Review — SpineWorkspace",
    description:
      "Start an account review with the decision, relevant evidence and open commitments, then retain the result for the next checkpoint.",
    eyebrow: "ACCOUNT SUCCESS",
    heading: "Prepare an account review from the story behind the status.",
    intro: [
      "An account status tells you where to look. Preparing for a decision requires understanding what the status means.",
    ],
    primary: { label: "Explore Account Success", href: "/solutions/account-success" },
    visualSlug: "account-success",
  },
  "/insights/technical-escalation": {
    title: "Context for Technical Escalations — SpineWorkspace",
    description:
      "Keep the incident, customer outcome, technical hypothesis and authorized commitment distinct within the same review.",
    eyebrow: "TECHNICAL ACCOUNT SUCCESS",
    heading: "Keep a technical escalation connected to the customer outcome.",
    intro: [
      "A technical issue has several descriptions. Support may describe the reported behavior. Engineering may describe a dependency or suspected cause. The customer may describe the business activity they cannot complete.",
    ],
    primary: { label: "Explore Technical Account Success", href: "/solutions/technical-account-success" },
    visualSlug: "technical-account-success",
  },
  "/insights/continuity-handoff": {
    title: "Preserve the Decision Through a Handoff — SpineWorkspace",
    description:
      "Carry the work identity, evidence, ownership and unresolved questions into the next permitted environment.",
    eyebrow: "WORK CONTINUITY",
    heading: "A useful handoff preserves the decision, not just the task.",
    intro: [
      "“Please follow up” can transfer a task while leaving the recipient to reconstruct its purpose.",
    ],
    primary: { label: "Explore Spine Network and continuity", href: "/platform/spine-network" },
    visualSlug: "spine-network",
  },
  "/get-started": {
    title: "Get Started — SpineWorkspace",
    description:
      "Request a focused evaluation around the account review, technical commitment or business decision you want to improve.",
    eyebrow: "START WITH A FOCUSED EVALUATION",
    heading: "Bring one workflow. Establish the right context.",
    intro: [
      "Tell us which account review, technical commitment or business decision you want to improve. We will review the context it needs, the environment involved and the scope an evaluation can support.",
    ],
    secondary: { label: "Ask a question first", href: "/contact" },
    visualSlug: "connect",
  },
  "/contact": {
    title: "Contact — SpineWorkspace",
    description:
      "Contact SpineWorkspace about product evaluation, workflow fit, connected environments, pricing or security requirements.",
    eyebrow: "CONTACT SPINEWORKSPACE",
    heading: "Let's understand the work you need to move forward.",
    intro: [
      "Ask about workflow fit, a product walkthrough, your connected environment, commercial options or security requirements.",
      "Already have a workflow in mind? Use Get started to request an evaluation.",
    ],
    primary: { label: "Start a workflow evaluation", href: "/get-started" },
    visualSlug: "connect",
  },
  "/thank-you": {
    title: "Inquiry Received — SpineWorkspace",
    description: "Thank you for contacting SpineWorkspace.",
    eyebrow: "INQUIRY RECEIVED",
    heading: "Thank you. Your inquiry is with us.",
    intro: [
      "We have received your message and will review it using the information you provided. Any follow-up will go to your email address.",
    ],
    primary: { label: "Return to SpineWorkspace", href: "/" },
    secondary: { label: "Explore how it works", href: "/how-it-works" },
    noindex: true,
  },
};

export function routeHero(path: string): RouteHero | null {
  return ROUTE_HERO[path] ?? null;
}
