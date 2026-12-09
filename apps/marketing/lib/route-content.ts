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

import { launchSolutionById, launchSolutionHref } from "./launch-solutions";
import { REUSED_PUBLIC_PAGES } from "./product-paths";
import { readSolutionTopic } from "./public-solution-topics";
import { PLATFORM_PAGES, type PlatformPageSlug } from "./public-platform-pages";
import { PUBLIC_WORKSPACE_HEROES, type PublicWorkspacePath } from "./public-workspace-pages";

function launchDoorHref(
  id: Parameters<typeof launchSolutionById>[0],
): string {
  return launchSolutionHref(launchSolutionById(id));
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
  /** Visual slug for the shared hero composition. */
  visualSlug?: string;
  /** When true the page is kept out of search + sitemap (26.H: /thank-you). */
  noindex?: boolean;
};

export const APEX_HOME_COPY = {
  company: "Spine InnovTech",
  title: "Spine, the governed record of your business",
  headline: "Your tools change. Your continuity doesn't.",
  intro: "Spine connects your systems into one reconciled record your team and its AI work from, with approval before anything changes.",
} as const;

export const ROUTE_HERO: Record<string, RouteHero> = {
  "/marketplace": {
    title: "Marketplace — Spine Platform",
    description: "Find reusable integrations, intelligence capabilities, business application components, and templates designed for Spine Platform.",
    eyebrow: "SPINE MARKETPLACE",
    heading: "Discover capabilities. Compose solutions. Extend Spine.",
    intro: ["Find reusable integrations, intelligence capabilities, business application components, and templates designed for Spine Platform."],
    primary: { label: "Explore Marketplace", href: "#catalogue" },
    secondary: { label: "Become a Publisher", href: "/contact?topic=Partnership" },
  },
  "/developers": {
    title: "Developer Platform — Spine Platform",
    description: "Use Spine Platform as your integration, contextual data, memory, intelligence, and governed capability infrastructure.",
    eyebrow: "DEVELOPER PLATFORM",
    heading: "Build intelligent applications without rebuilding the foundation.",
    intro: ["Use Spine Platform as your integration, contextual data, memory, intelligence, and governed capability infrastructure. Your frontend. Your business logic. One shared intelligence foundation."],
    primary: { label: "Explore APIs & SDKs", href: "#interfaces" },
    secondary: { label: "Explore Developer Documentation", href: "#documentation" },
  },
  "/business-models": {
    title: "Business models — SpineWorkspace",
    description: "Product organizations and services organizations share one workspace. The work changes. The authority does not.",
    eyebrow: "BUSINESS MODELS",
    heading: "The model changes the work. It does not change who decides.",
    intro: ["Whether you ship a product or deliver a service, the account, the commitment, and the next step stay together."],
    primary: { label: "See domains", href: "/domains" },
    secondary: { label: "Get started", href: "/get-started" },
  },
  "/industries": {
    title: "Industries — SpineWorkspace",
    description: "Industry packs add context for software, services, healthcare, education, and manufacturing. They do not create a separate system of record.",
    eyebrow: "INDUSTRIES",
    heading: "Industry is context. The domain is the work.",
    intro: ["Pick the industry your organization operates in, then open the domain door your team actually uses."],
    primary: { label: "Browse domains", href: "/domains" },
    secondary: { label: "See solutions", href: "/solutions" },
  },
  "/accelerators": {
    title: "Accelerators — SpineWorkspace",
    description: "Plugins, skills, and workflows extend a workspace you already govern. They do not take authority, and they do not replace your tools.",
    eyebrow: "ACCELERATORS",
    heading: "Extend the work. Keep the authority.",
    intro: ["A plugin, a skill, or a workflow can prepare the next step. The person who owns the outcome still decides."],
    primary: { label: "See the marketplace", href: "/marketplace" },
    secondary: { label: "See the runtime", href: "/platform/runtime" },
  },
  "/domains": {
    title: "Domains — SpineWorkspace",
    description: "Twelve domain doors on one business context, from executive work through finance, product, engineering, people, and legal.",
    eyebrow: "DOMAINS",
    heading: "Same Spine. Different work.",
    intro: ["Each door is a projection of the same authorized context. The navigation grammar does not change. The work does."],
    primary: { label: "Open the directory", href: "/domains" },
    secondary: { label: "See solutions", href: "/solutions" },
  },
  "/enter": {
    title: "Customer entry — SpineWorkspace",
    description: "Sign in, create a workspace, choose a package, and connect an AI host. This site does not run a second account system.",
    eyebrow: "CUSTOMER ENTRY",
    heading: "Enter the workspace you already have authority for.",
    intro: ["Sign-in, signup, package choice, and host connection are one path. One Access still decides what you can do after you arrive."],
    primary: { label: "Get started", href: "/get-started" },
    secondary: { label: "See connections", href: "/connections" },
  },
  "/legal/terms": {
    title: "Terms — SpineWorkspace",
    description: "Website terms for spineworkspace.com, published by Spine InnovTech Private Limited. A signed agreement covers a workspace.",
    eyebrow: "TERMS",
    heading: "Terms for this website.",
    intro: ["SpineWorkspace assembles authorized context. Your tools remain the systems of record. A workspace you buy is covered by the agreement you sign."],
    primary: { label: "Contact us", href: "/contact" },
  },
  "/legal/privacy": {
    title: "Privacy — SpineWorkspace",
    description: "What the SpineWorkspace website collects when you contact us, and how a workspace keeps tenant-scoped context.",
    eyebrow: "PRIVACY",
    heading: "Privacy for this website.",
    intro: ["If you write to us, we keep what you send so we can reply. We do not sell it. Workspace data stays inside the workspace."],
    primary: { label: "Contact us", href: "/contact" },
  },
  "/legal/cookies": {
    title: "Cookies — SpineWorkspace",
    description: "Essential cookies that keep the SpineWorkspace website working. This site does not set advertising cookies.",
    eyebrow: "COOKIES",
    heading: "Cookies that keep the site working.",
    intro: ["Essential cookies support the pages and forms on this site. They are not an advertising profile."],
    primary: { label: "Privacy", href: "/legal/privacy" },
  },
  "/developers/mcp": {
    title: "Spine Network MCP — Spine Platform",
    description: "Extend authorized context, business capabilities, and continuity into supported external AI environments.",
    eyebrow: "SPINE NETWORK MCP",
    heading: "Bring business context to the AI environments you already use.",
    intro: ["Spine Network MCP extends authorized context, business capabilities, and continuity into supported external AI environments. Work in your preferred host while Spine Platform provides relevant context and governance."],
    primary: { label: "Explore MCP Documentation", href: "#documentation" },
    secondary: { label: "Explore Supported Connections", href: "/connections" },
  },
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
    secondary: { label: "Take a product tour", href: "/demo" },
    visualSlug: "how-it-works",
  },
  "/workspace": {
    title: "Spine Workspace — Spine",
    description:
      "The working surface where your team and its AI share one reconciled record, with approval before anything changes.",
    eyebrow: "SPINE WORKSPACE",
    heading: "One place for the work, the record, and the approval.",
    intro: ["Keep your applications. Choose your AI. Own the record."],
    primary: { label: "Book a pilot", href: "/contact?topic=pilot" },
    secondary: { label: "See pricing", href: "/pricing" },
    visualSlug: "workbench",
  },
  "/platform": {
    title: "Spine Platform — Spine",
    description:
      "The governed record underneath Spine Workspace: connect, reconcile, remember, govern, act, and verify.",
    eyebrow: "SPINE PLATFORM",
    heading: "The governed record of your business.",
    intro: [
      "Spine Platform connects your systems into one reconciled record. Your existing tools remain the systems of record.",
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
    primary: { label: "Take a product tour", href: "/demo" },
    secondary: { label: "Get started", href: "/get-started" },
    visualSlug: "workbench",
  },
  "/platform/twin": {
    title: "Twin — Spine",
    description:
      "Twin prepares the next step from the record you own. You approve before anything changes.",
    eyebrow: "TWIN",
    heading: "AI you rent. Approval in between.",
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
      "Explore workspaces for all 13 domains, from Sales and Founder Ops to Finance and Account Success.",
    eyebrow: "CONTEXT SHAPED BY RESPONSIBILITY",
    heading: "Different roles. Same shared context.",
    intro: [
      "Choose your domain and work from connected context, with views shaped by your responsibilities and permissions.",
    ],
    primary: { label: "Get started", href: "/get-started" },
    secondary: { label: "See how it works", href: "/how-it-works" },
    visualSlug: "solutions",
  },
  "/solutions/account-success": {
    title: "Account Success — SpineWorkspace",
    description:
      "Evaluate shared account context across goals, relationships, support history and commitments with AI preparation and human review.",
    eyebrow: "ACCOUNT SUCCESS",
    heading: "Understand the account before you decide the next step.",
    intro: [
      "Bring customer goals, stakeholder relationships, support history and open commitments into one governed account story.",
      "Your Twin helps prepare the next step. Your team reviews the evidence, owns the decision and follows the outcome.",
    ],
    primary: {
      label: "Evaluate Account Success",
      href: "/get-started?workflow=account-success",
    },
    secondary: { label: "Take a product tour", href: "/demo" },
    visualSlug: "account-success",
  },
  "/solutions/technical-account-success": {
    title: "Technical Account Success — Coming soon — SpineWorkspace",
    description: "Technical Account Success is coming soon to SpineWorkspace. Explore the planned views and join the waitlist for availability updates.",
    eyebrow: "TECHNICAL ACCOUNT SUCCESS",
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
    title: "Personal — Coming soon — SpineWorkspace",
    description: "Personal is coming soon to SpineWorkspace. Explore the planned views and join the waitlist for availability updates.",
    eyebrow: "PERSONAL",
    heading: "A workspace for your own thinking and follow-through.",
    intro: ["Capture notes, organize knowledge and develop ideas. Share deliberately when work is ready for others."],
    primary: { label: "Discuss your Personal workflow", href: "/contact?topic=workflow" },
    secondary: { label: "Explore all solutions", href: "/solutions" },
    visualSlug: "solutions",
  },
  "/solutions/ops": {
    title: "Ops — Coming soon — SpineWorkspace",
    description: "Ops is coming soon to SpineWorkspace. Explore the planned views and join the waitlist for availability updates.",
    eyebrow: "OPS",
    heading: "Keep the incident and its next step in view.",
    intro: ["Bring severity, ownership and mitigation history into one incident review. Missing evidence stays visible."],
    primary: { label: "Discuss your Ops workflow", href: "/contact?topic=workflow" },
    secondary: { label: "Explore all solutions", href: "/solutions" },
    visualSlug: "solutions",
  },
  "/solutions/sales": {
    title: "Sales — Coming soon — SpineWorkspace",
    description: "Sales is coming soon to SpineWorkspace. Explore the planned views and join the waitlist for availability updates.",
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
    title: "Finance — Coming soon — SpineWorkspace",
    description: "Finance is coming soon to SpineWorkspace. Explore the planned views and join the waitlist for availability updates.",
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
    title: "RevOps — Coming soon — SpineWorkspace",
    description: "RevOps is coming soon to SpineWorkspace. Explore the planned views and join the waitlist for availability updates.",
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
    title: "Marketing — Coming soon — SpineWorkspace",
    description: "Marketing is coming soon to SpineWorkspace. Explore the planned views and join the waitlist for availability updates.",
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
    title: "Content — Coming soon — SpineWorkspace",
    description: "Content is coming soon to SpineWorkspace. Explore the planned views and join the waitlist for availability updates.",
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
    title: "Services — Coming soon — SpineWorkspace",
    description: "Services is coming soon to SpineWorkspace. Explore the planned views and join the waitlist for availability updates.",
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
    title: "Support — Coming soon — SpineWorkspace",
    description: "Support is coming soon to SpineWorkspace. Explore the planned views and join the waitlist for availability updates.",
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
    title: "Product & Engineering — Coming soon — SpineWorkspace",
    description: "Product & Engineering is coming soon to SpineWorkspace. Explore the planned views and join the waitlist for availability updates.",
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
    title: "Human Resources — Coming soon — SpineWorkspace",
    description: "Human Resources is coming soon to SpineWorkspace. Explore the planned views and join the waitlist for availability updates.",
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
    title: "Legal — Coming soon — SpineWorkspace",
    description: "Legal is coming soon to SpineWorkspace. Explore the planned views and join the waitlist for availability updates.",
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
    title: "Founder & Operations — Coming soon — SpineWorkspace",
    description: "Founder & Operations is coming soon to SpineWorkspace. Explore the planned views and join the waitlist for availability updates.",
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
    title: "Business Operations — Coming soon — SpineWorkspace",
    description: "Business Operations is coming soon to SpineWorkspace. Explore the planned views and join the waitlist for availability updates.",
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
    primary: { label: "Get started", href: "/get-started" },
    secondary: { label: "Take a product tour", href: "/demo" },
    visualSlug: "compare",
  },
  "/demo": {
    title: "Product tour — SpineWorkspace",
    description: "Explore Workbench views across your teams and domains.",
    eyebrow: "PRODUCT TOUR",
    heading: "One workspace. Every team's work.",
    intro: ["Explore connected context, work and next steps in SpineWorkspace."],
    primary: { label: "Get started", href: "/get-started" },
    secondary: { label: "Find your solution", href: "/solutions" },
    visualSlug: "workbench",
  },

  "/pricing": {
    title: "Pricing — Spine",
    description:
      "The commercial model for Spine Workspace. Prices are not published yet. Talk to us.",
    eyebrow: "PRICING",
    heading: "Talk to us.",
    intro: [
      "Choose the workflow, the people involved and the systems holding its context. Discuss the supported scope and commercial options for your first evaluation.",
    ],
    primary: { label: "Request evaluation and pricing", href: "/contact?topic=pricing" },
    secondary: { label: "Explore the initial workflows", href: "/solutions" },
    visualSlug: "pricing",
  },
  "/security": {
    title: "Security — Spine",
    description:
      "The security overview is held until the controls behind it are verified. Contact security@spineworkspace.com.",
    eyebrow: "SECURITY",
    heading: "Built so you can prove what happened.",
    intro: [
      "This overview stays unpublished until the controls behind it are verified. Write to security@spineworkspace.com.",
    ],
    primary: { label: "Contact", href: "/contact" },
    secondary: { label: "Email security", href: "mailto:security@spineworkspace.com" },
    visualSlug: "access",
  },
  "/about": {
    title: "About — Spine InnovTech",
    description:
      "Spine InnovTech builds Spine Platform and Spine Workspace. Founded in Bengaluru.",
    eyebrow: "ABOUT",
    heading: "We run our own company on it.",
    intro: ["Truth you own. AI you rent. Approval in between."],
    primary: { label: "Book a pilot", href: "/contact?topic=pilot" },
    secondary: { label: "Contact", href: "/contact" },
    visualSlug: "workbench",
  },
  "/claude-and-chatgpt": {
    title: "Spine for Claude and ChatGPT — Spine",
    description:
      "A private alpha. Use Claude or ChatGPT against the governed record, with approval before anything changes.",
    eyebrow: "PRIVATE ALPHA",
    heading: "Spine for Claude and ChatGPT.",
    intro: ["Keep your applications. Choose your AI. Own the record."],
    primary: { label: "Request access", href: "/contact?topic=pilot" },
    secondary: { label: "Developers", href: "/developers" },
    visualSlug: "twin",
  },
  "/workspace/account-success": {
    title: "Account Success — Spine Workspace",
    description:
      "The launch edition of Spine Workspace for account teams. An example, not a customer story.",
    eyebrow: "SPINE WORKSPACE",
    heading: "Account Success.",
    intro: ["The record of the account, shared by the team and its Twin."],
    primary: { label: "Book a pilot", href: "/contact?topic=pilot" },
    secondary: { label: "Spine Workspace", href: "/workspace" },
    visualSlug: "workbench",
  },
  "/workspace/technical-account-success": {
    title: "Technical Account Success — Spine Workspace",
    description:
      "The launch edition of Spine Workspace for technical account teams. An example, not a customer story.",
    eyebrow: "SPINE WORKSPACE",
    heading: "Technical Account Success.",
    intro: ["The technical record of the account, with approval before anything changes."],
    primary: { label: "Book a pilot", href: "/contact?topic=pilot" },
    secondary: { label: "Account Success", href: "/workspace/account-success" },
    visualSlug: "workbench",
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
    secondary: { label: "Contact us", href: "/contact" },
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
    title: "Create your workspace — SpineWorkspace",
    description: "Start with Account Success, or join the waitlist for another team.",
    eyebrow: "GET STARTED",
    heading: "Your team. Your workspace.",
    intro: ["Choose where you work. We'll carry it through signup."],
    primary: { label: "Explore solutions", href: "/solutions" },
    secondary: { label: "Contact us", href: "/contact" },
    visualSlug: "solutions",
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
    primary: { label: "Create your workspace", href: "/get-started" },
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
  if (Object.hasOwn(PUBLIC_WORKSPACE_HEROES, path)) return PUBLIC_WORKSPACE_HEROES[path as PublicWorkspacePath];
  if (path.startsWith("/platform/")) {
    const slug = path.slice("/platform/".length);
    if (Object.hasOwn(PLATFORM_PAGES, slug)) return PLATFORM_PAGES[slug as PlatformPageSlug].hero;
  }
  const topic = path.startsWith("/solutions/") ? readSolutionTopic(path.slice("/solutions/".length)) : undefined;
  if (topic) return {
    title: `${topic.name} — Spine Workspace`,
    description: topic.intro,
    eyebrow: topic.name,
    heading: topic.headline,
    intro: [topic.intro],
    primary: topic.contact,
    secondary: { label: "All solutions", href: "/solutions" },
  };
  const reused = Object.hasOwn(REUSED_PUBLIC_PAGES, path)
    ? REUSED_PUBLIC_PAGES[path as keyof typeof REUSED_PUBLIC_PAGES]
    : path;
  return ROUTE_HERO[reused] ?? null;
}
