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
 *
 * Launch solution detail CTAs point at subdomain DomainDoors.
 */

import { launchSolutionById, launchSolutionOrigin } from "./launch-solutions";

function launchDoorHref(
  id: Parameters<typeof launchSolutionById>[0],
): string {
  return `${launchSolutionOrigin(launchSolutionById(id))}/`;
}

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
  "/product": {
    title: "Product — SpineWorkspace",
    description:
      "The governed workspace where humans and AI share one view of the business while your existing tools remain the systems of record.",
    eyebrow: "THE WORKSPACE",
    heading: "One workspace for shared context, human decisions, and governed follow-through.",
    intro: [
      "SpineWorkspace assembles authorized context from the tools you already use. Your Twin prepares the next step. Your team reviews evidence, decides, and carries outcomes forward.",
    ],
    primary: { label: "Get started", href: "/get-started" },
    secondary: { label: "See features", href: "/features" },
    visualSlug: "platform",
  },
  "/features": {
    title: "Features — SpineWorkspace",
    description:
      "Context assembly, role-aware work surfaces, Twin preparation, human authority, governed execution, and continuity across handoffs.",
    eyebrow: "CAPABILITIES",
    heading: "Features that keep context, authority, and outcomes together.",
    intro: [
      "Each capability supports the same loop: understand the situation, prepare the next step, decide with evidence, and continue without rebuilding the story.",
    ],
    primary: { label: "Explore the platform", href: "/platform" },
    secondary: { label: "How it works", href: "/how-it-works" },
    visualSlug: "platform",
  },
  "/how-it-works": {
    title: "How It Works — SpineWorkspace",
    description:
      "Establish shared context, prepare with your Twin, then review, decide and continue with governed execution and the outcome retained.",
    eyebrow: "FROM CONTEXT TO OUTCOME",
    heading: "From scattered records to a reviewed next step.",
    intro: [
      "Connect what you are authorized to see. Let your Twin prepare from that context. You review, decide, and carry the outcome forward — without rebuilding the story in every tool.",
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
    heading: "One architecture for shared context, human work, and governed follow-through.",
    intro: [
      "Fabric holds the context. Workbench is where people work. Twin prepares. Runtime governs execution after you decide.",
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
    heading: "The context that stays with the work.",
    intro: [
      "Relate authorized records, evidence, goals, and decisions into shared business context — without becoming another system of record.",
    ],
    primary: { label: "Explore an account workflow", href: launchDoorHref("account-success") },
    secondary: { label: "Get started", href: "/get-started" },
    visualSlug: "fabric",
  },
  "/platform/workbench": {
    title: "Workbench — SpineWorkspace",
    description:
      "Explore the main working place for role-aware context, investigation, commitments, proposals and human review.",
    eyebrow: "THE MAIN WORKING PLACE",
    heading: "The workspace where business context becomes daily work.",
    intro: [
      "Role-aware surfaces for the account, commitment, or decision in front of you — with the evidence and history you need to act.",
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
    heading: "An AI counterpart grounded in the context of your work.",
    intro: [
      "Investigate permitted context, draft the next step, and surface evidence for human review — within the scope you authorize.",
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
    heading: "Separate proposals, approval, execution, and verification.",
    intro: [
      "After you decide, Runtime governs what runs, records what happened, and reconciles outcomes to your systems of record.",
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
    heading: "Bring external AI hosts into governed business context.",
    intro: [
      "Permitted context and work checkpoints can continue in compatible AI hosts and developer environments — under the same authority model.",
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
    heading: "Different roles. Same shared context.",
    intro: [
      "Views adapt to responsibility — Account Success, Technical Account Success, and evaluation paths for other teams — without splitting the account story.",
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
  "/solutions/personal": {
    title: "Personal — SpineWorkspace",
    description: "Keep private notes, knowledge and ideas together in your Personal workbench.",
    eyebrow: "PERSONAL",
    heading: "A workspace for your own thinking and follow-through.",
    intro: ["Capture notes, organize knowledge and develop ideas. Share deliberately when work is ready for others."],
    primary: { label: "Discuss your Personal workflow", href: "/contact?topic=workflow" },
    secondary: { label: "Explore all solutions", href: "/solutions" },
    visualSlug: "solutions",
  },
  "/solutions/ops": {
    title: "Ops — SpineWorkspace",
    description: "Review incidents, acknowledge ownership and track mitigation in the Ops workbench.",
    eyebrow: "OPS",
    heading: "Keep the incident and its next step in view.",
    intro: ["Bring severity, ownership and mitigation history into one incident review. Missing evidence stays visible."],
    primary: { label: "Discuss your Ops workflow", href: "/contact?topic=workflow" },
    secondary: { label: "Explore all solutions", href: "/solutions" },
    visualSlug: "solutions",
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
  "/solutions/revops": {
    title: "RevOps Workflow Evaluation — SpineWorkspace",
    description:
      "Evaluate unified revenue operations, funnel velocity, and quota attainment governed by real customer and contract events.",
    eyebrow: "EXPLORE A WORKFLOW · REVOPS",
    heading: "Bring operational truth and evidence to the revenue forecast.",
    intro: [
      "Conversion funnels, quota allocations, and forecast adjustments depend on actual customer and billing milestones across systems.",
      "Explore how governed context unites CRM, billing, and pipeline data without manual reconciliation.",
    ],
    primary: { label: "Discuss your RevOps workflow", href: "/contact?topic=revops" },
    secondary: { label: "Explore the initial workflows", href: "/solutions" },
    visualSlug: "solutions",
  },
  "/solutions/marketing": {
    title: "Marketing Workflow Evaluation — SpineWorkspace",
    description:
      "Connect campaign execution, audience signals, and attribution to verified pipeline outcomes and customer commitments.",
    eyebrow: "EXPLORE A WORKFLOW · MARKETING",
    heading: "Connect campaign investments to verified customer outcomes.",
    intro: [
      "Marketing campaigns, content drafts, and audience engagement drive pipeline when connected to verified sales and product evidence.",
      "Explore how a governed marketing workbench keeps campaign decisions tied to real account stories.",
    ],
    primary: { label: "Discuss your Marketing workflow", href: "/contact?topic=marketing" },
    secondary: { label: "Explore the initial workflows", href: "/solutions" },
    visualSlug: "solutions",
  },
  "/solutions/content": {
    title: "Content Operations Evaluation — SpineWorkspace",
    description:
      "Align editorial planning, brand assets, and content pipelines directly with marketing campaigns and customer narratives.",
    eyebrow: "EXPLORE A WORKFLOW · CONTENT",
    heading: "Keep content pipelines and editorial strategy connected to the business.",
    intro: [
      "A content asset or article is not an isolated draft—it serves an active audience, campaign, or customer story.",
      "Explore how permitted business context and Twin preparation streamline content research and review.",
    ],
    primary: { label: "Discuss your Content workflow", href: "/contact?topic=content" },
    secondary: { label: "Explore the initial workflows", href: "/solutions" },
    visualSlug: "solutions",
  },
  "/solutions/service": {
    title: "Services Delivery Evaluation — SpineWorkspace",
    description:
      "Govern client deliverables, milestone acceptance, and team capacity beside the commercial commitments they fulfill.",
    eyebrow: "EXPLORE A WORKFLOW · SERVICES",
    heading: "Deliver client commitments with verified milestone evidence.",
    intro: [
      "Professional services delivery requires keeping scope, client sign-off, and billing milestones in sync across tools.",
      "Explore how governed context bridges statement-of-work promises and project execution.",
    ],
    primary: { label: "Discuss your Services workflow", href: "/contact?topic=service" },
    secondary: { label: "Explore the initial workflows", href: "/solutions" },
    visualSlug: "solutions",
  },
  "/solutions/support": {
    title: "Customer Support Evaluation — SpineWorkspace",
    description:
      "Resolve tickets and escalations with full account context, SLA tracking, and customer history beside the issue.",
    eyebrow: "EXPLORE A WORKFLOW · SUPPORT",
    heading: "Resolve customer issues with complete account context.",
    intro: [
      "A ticket is an account checkpoint. Knowing customer ARR, renewal timing, and past escalations changes how priority is assigned.",
      "Explore how support teams resolve faster with live context from the entire account graph.",
    ],
    primary: { label: "Discuss your Support workflow", href: "/contact?topic=support" },
    secondary: { label: "Explore the initial workflows", href: "/solutions" },
    visualSlug: "solutions",
  },
  "/solutions/productengineering": {
    title: "Product & Engineering Evaluation — SpineWorkspace",
    description:
      "Connect roadmap initiatives, sprint backlogs, and defect triage to customer commitments and revenue impact.",
    eyebrow: "EXPLORE A WORKFLOW · PRODUCT & ENGINEERING",
    heading: "Align software delivery and incident triage to customer outcomes.",
    intro: [
      "Engineering tasks and feature releases matter because of the user experience and customer commitments they advance.",
      "Explore how permitted context brings account impact and Twin assistance into code and release workflows.",
    ],
    primary: { label: "Discuss your Engineering workflow", href: "/contact?topic=engineering" },
    secondary: { label: "Explore the initial workflows", href: "/solutions" },
    visualSlug: "solutions",
  },
  "/solutions/humanresources": {
    title: "Human Resources Evaluation — SpineWorkspace",
    description:
      "Coordinate employee onboarding, talent reviews, and organization planning with strict personal privacy boundaries.",
    eyebrow: "EXPLORE A WORKFLOW · HUMAN RESOURCES",
    heading: "Coordinate people operations while protecting privacy boundaries.",
    intro: [
      "People operations require strict boundary protection: personal context stays private, while organizational workflows advance with governance.",
      "Explore how HR leaders coordinate onboarding, performance cycles, and approvals.",
    ],
    primary: { label: "Discuss your HR workflow", href: "/contact?topic=hr" },
    secondary: { label: "Explore the initial workflows", href: "/solutions" },
    visualSlug: "solutions",
  },
  "/solutions/legal": {
    title: "Legal & Compliance Evaluation — SpineWorkspace",
    description:
      "Review contracts, manage redlines, and track regulatory obligations with immutable audit trails and human sign-off.",
    eyebrow: "EXPLORE A WORKFLOW · LEGAL",
    heading: "Govern contracts and compliance with verified audit lineage.",
    intro: [
      "Contract terms, NDA obligations, and compliance reviews demand rigorous evidence and human approval before execution.",
      "Explore how SpineWorkspace equips legal counsel with contextual analysis and verifiable receipts.",
    ],
    primary: { label: "Discuss your Legal workflow", href: "/contact?topic=legal" },
    secondary: { label: "Explore the initial workflows", href: "/solutions" },
    visualSlug: "solutions",
  },
  "/solutions/founderops": {
    title: "Founder & Operations Evaluation — SpineWorkspace",
    description:
      "Track company-wide objectives, runway, board reporting, and cross-department decisions in one governed operational surface.",
    eyebrow: "EXPLORE A WORKFLOW · FOUNDER & OPERATIONS",
    heading: "Drive strategic execution from real cross-department truth.",
    intro: [
      "Founders and executive operators need to see what needs a decision today across revenue, engineering, cash, and talent.",
      "Explore how the Founder & Operations workbench unifies cross-team signals without fabricating vanity metrics.",
    ],
    primary: { label: "Discuss your Founder workflow", href: "/contact?topic=founderops" },
    secondary: { label: "Explore the initial workflows", href: "/solutions" },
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
    heading: "The experience behind the workspace.",
    intro: [
      "SpineWorkspace exists because governed shared context was missing in real account work — not because another connector was needed.",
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
    primary: { label: "Explore Account Success", href: launchDoorHref("account-success") },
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
    primary: {
      label: "Explore Technical Account Success",
      href: launchDoorHref("technical-account-success"),
    },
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
