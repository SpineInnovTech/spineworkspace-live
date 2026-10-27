/**
 * DomainDoor section copy — Content Master §§11–15 (launch five).
 * Served on `{host}.spineworkspace.com`, not apex `/solutions/*`.
 */

import type { LaunchSolutionId } from "./launch-solutions";
import { ROUTE_HERO, type RouteHero } from "./route-content";

export type DoorWorkflowStep = { title: string; body: string };

export type DomainDoorContent = {
  id: LaunchSolutionId;
  apexPath: `/solutions/${string}`;
  hero: RouteHero;
  /** Section after hero — prose. */
  introHeading: string;
  introParagraphs: readonly string[];
  previewEyebrow: string;
  previewHeading: string;
  workflowHeading: string;
  workflow: readonly DoorWorkflowStep[];
  /** Optional checklist (Account Success style). */
  establishHeading?: string;
  establish?: readonly string[];
  establishNote?: string;
  /** Availability note for non–initial-focus doors. */
  availabilityNote?: string;
  finalEyebrow: string;
  finalHeading: string;
  evaluateCta: string;
  secondaryCtaLabel: string;
  secondaryCtaHref: string;
};

const AS_HERO = ROUTE_HERO["/solutions/account-success"];
const TAS_HERO = ROUTE_HERO["/solutions/technical-account-success"];
const SALES_HERO = ROUTE_HERO["/solutions/sales"];
const REVOPS_HERO = ROUTE_HERO["/solutions/revops"];
const MARKETING_HERO = ROUTE_HERO["/solutions/marketing"];
const CONTENT_HERO = ROUTE_HERO["/solutions/content"];
const SERVICE_HERO = ROUTE_HERO["/solutions/service"];
const SUPPORT_HERO = ROUTE_HERO["/solutions/support"];
const PRODUCTENGINEERING_HERO = ROUTE_HERO["/solutions/productengineering"];
const FINANCE_HERO = ROUTE_HERO["/solutions/finance"];
const HUMANRESOURCES_HERO = ROUTE_HERO["/solutions/humanresources"];
const LEGAL_HERO = ROUTE_HERO["/solutions/legal"];
const FOUNDEROPS_HERO = ROUTE_HERO["/solutions/founderops"];
const OPS_HERO = ROUTE_HERO["/solutions/operations"];

export const DOMAIN_DOOR_CONTENT: Record<LaunchSolutionId, DomainDoorContent> = {
  "account-success": {
    id: "account-success",
    apexPath: "/solutions/account-success",
    hero: AS_HERO,
    introHeading: "Prepare for the account decision",
    introParagraphs: [
      "Customer goals, product experience, technical blockers and open promises all affect the next step.",
      "Bring the review back to the questions your team owns: what changed, what is at risk, what did we promise and who is following through?",
    ],
    previewEyebrow: "ACCOUNT SUCCESS · ROLE-AWARE VIEW",
    previewHeading: "The account story in a governed Workbench view.",
    workflowHeading: "A workflow to evaluate",
    workflow: [
      {
        title: "Establish the account context",
        body: "Relate the permitted records and evidence around the account. Keep source references and gaps available for inspection.",
      },
      {
        title: "Prepare the review",
        body: "Ask your Twin to summarize changes, identify commitments requiring attention and prepare questions or follow-up options.",
      },
      {
        title: "Review the next step",
        body: "Check the evidence and proposed communication or action. Confirm the owner and any required approval.",
      },
      {
        title: "Carry the decision forward",
        body: "Keep the agreed step, its rationale and the observed result connected to the account so the next review can begin from that checkpoint.",
      },
    ],
    establishHeading: "What to establish in an evaluation",
    establish: [
      "Which account and source systems are in scope.",
      "What an account owner and reviewer are permitted to see.",
      "Which summaries or proposals would be useful.",
      "Which actions need approval and which source interfaces support them.",
      "What evidence would demonstrate a useful, completed workflow.",
    ],
    establishNote: "The account story continues with the responsibility.",
    finalEyebrow: "INITIAL WORKFLOW FOCUS · ACCOUNT SUCCESS",
    finalHeading: "Start an Account Success evaluation.",
    evaluateCta: "Start an Account Success evaluation",
    secondaryCtaLabel: "Walk through an account example",
    secondaryCtaHref: "/demo",
  },
  "technical-account-success": {
    id: "technical-account-success",
    apexPath: "/solutions/technical-account-success",
    hero: TAS_HERO,
    introHeading: "The work crosses several boundaries",
    introParagraphs: [
      "The customer describes an impact. Support records an issue. Engineering investigates a cause. Account owners need to know what to say next.",
      "Technical Account Success keeps those threads connected to the customer outcome without inventing a cause the evidence does not support.",
    ],
    previewEyebrow: "TECHNICAL ACCOUNT SUCCESS · ROLE-AWARE VIEW",
    previewHeading: "Technical reality beside the customer commitment.",
    workflowHeading: "A workflow to evaluate",
    workflow: [
      {
        title: "Establish the affected context",
        body: "Identify the account, the technical issue and the customer goal or commitment it may affect.",
      },
      {
        title: "Investigate with the Twin",
        body: "Review the permitted evidence, technical history and unresolved questions. Prepare an investigation plan or proposed next step.",
      },
      {
        title: "Coordinate the decision",
        body: "Bring the relevant owners into review. Distinguish a technical hypothesis from a confirmed cause and an internal plan from an authorized customer commitment.",
      },
      {
        title: "Follow through with evidence",
        body: "Keep the technical work, account communication and observed outcome connected. Carry unresolved dependencies into the next checkpoint.",
      },
    ],
    finalEyebrow: "INITIAL WORKFLOW FOCUS · TECHNICAL ACCOUNT SUCCESS",
    finalHeading: "Start a Technical Account Success evaluation.",
    evaluateCta: "Start a Technical Account Success evaluation",
    secondaryCtaLabel: "See how it works",
    secondaryCtaHref: "/how-it-works",
  },
  sales: {
    id: "sales",
    apexPath: "/solutions/sales",
    hero: SALES_HERO,
    introHeading: "Questions worth exploring",
    introParagraphs: [
      "What changed for this account since the last conversation?",
      "Which commitments, risks and stakeholders should shape the next step?",
    ],
    previewEyebrow: "SALES · ROLE-AWARE VIEW",
    previewHeading: "Pipeline work with the business context attached.",
    workflowHeading: "A focused evaluation",
    workflow: [
      {
        title: "Pick one account conversation",
        body: "Choose a live opportunity or renewal-adjacent conversation where context is currently fragmented across CRM, notes and other systems.",
      },
      {
        title: "Establish permitted context",
        body: "Confirm which records and evidence the sales owner may see, and which gaps must stay visible.",
      },
      {
        title: "Prepare with the Twin",
        body: "Summarize changes, open questions and a proposed next communication or action for human review.",
      },
      {
        title: "Decide and continue",
        body: "Approve only what authority allows. Carry the decision and evidence forward with the account.",
      },
    ],
    availabilityNote:
      "Our initial workflow focus is Account Success and Technical Account Success. Contact us to assess the supported scope for your Sales use case.",
    finalEyebrow: "SALES · WORKFLOW EVALUATION",
    finalHeading: "Discuss a Sales workflow with us.",
    evaluateCta: "Request a Sales evaluation",
    secondaryCtaLabel: "Contact about Sales",
    secondaryCtaHref: "/contact?topic=sales",
  },
  finance: {
    id: "finance",
    apexPath: "/solutions/finance",
    hero: FINANCE_HERO,
    introHeading: "Questions worth exploring",
    introParagraphs: [
      "Which financial events affect a customer commitment or delivery decision right now?",
      "Where does evidence stop and where must a person approve before anything consequential happens?",
    ],
    previewEyebrow: "FINANCE · ROLE-AWARE VIEW",
    previewHeading: "Financial work beside the operational story.",
    workflowHeading: "A focused evaluation",
    workflow: [
      {
        title: "Pick one finance decision",
        body: "Choose an invoice, approval or subscription change that currently requires reconstructing context across systems.",
      },
      {
        title: "Map authority and evidence",
        body: "Confirm which finance records are in scope, who may see them and which actions need review.",
      },
      {
        title: "Prepare the next step",
        body: "Use Twin to assemble permitted context and a proposal — never silent execution.",
      },
      {
        title: "Govern and reconcile",
        body: "Approve, execute through permitted capabilities and confirm the source outcome.",
      },
    ],
    availabilityNote:
      "Our initial workflow focus is Account Success and Technical Account Success. Finance workflows require a separate assessment of supported capabilities, controls and evidence.",
    finalEyebrow: "FINANCE · WORKFLOW EVALUATION",
    finalHeading: "Discuss a Finance workflow with us.",
    evaluateCta: "Request a Finance evaluation",
    secondaryCtaLabel: "Contact about Finance",
    secondaryCtaHref: "/contact?topic=finance",
  },
  revops: {
    id: "revops",
    apexPath: "/solutions/revops",
    hero: REVOPS_HERO,
    introHeading: "Eliminate revenue friction and unaligned pipeline data",
    introParagraphs: [
      "Conversion velocity, quota attainment, and forecast models break when CRM, billing, and product usage exist in separate silos.",
      "RevOps in SpineWorkspace establishes unified commercial context governed by actual customer and contract milestones.",
    ],
    previewEyebrow: "REVOPS · ROLE-AWARE VIEW",
    previewHeading: "Unified revenue pipeline beside real billing and usage events.",
    workflowHeading: "A workflow to evaluate",
    workflow: [
      {
        title: "Unify revenue signals",
        body: "Reconcile opportunity pipeline with signed contracts, invoices, and product telemetry without manual data duct tape.",
      },
      {
        title: "Evaluate forecast risks",
        body: "Ask your Twin to detect pipeline velocity drop-offs, account health risks, and quota coverage gaps.",
      },
      {
        title: "Align cross-functional targets",
        body: "Coordinate sales incentives, marketing attribution, and finance rev-rec schedules in one governed review.",
      },
      {
        title: "Execute with accountability",
        body: "Deploy approved pipeline adjustments and stage progressions directly into your systems of record.",
      },
    ],
    establishHeading: "What to establish in an evaluation",
    establish: [
      "Which CRM, billing, and subscription systems are in scope.",
      "What quota, pipeline, and rev-rec metrics your RevOps team monitors.",
      "Which forecast summaries or pipeline alerts your Twin should prepare.",
      "Which quota and stage change actions require managerial approval.",
    ],
    finalEyebrow: "REVOPS · WORKFLOW EVALUATION",
    finalHeading: "Start a RevOps evaluation.",
    evaluateCta: "Start a RevOps evaluation",
    secondaryCtaLabel: "Discuss your RevOps workflow",
    secondaryCtaHref: "/contact?topic=revops",
  },
  marketing: {
    id: "marketing",
    apexPath: "/solutions/marketing",
    hero: MARKETING_HERO,
    introHeading: "Connect campaign investments to verified customer outcomes",
    introParagraphs: [
      "Marketing campaigns and audience engagement drive real growth when connected to verified sales pipelines and customer adoption evidence.",
      "Bring campaign spend, attribution signals, and asset performance into one governed marketing workbench.",
    ],
    previewEyebrow: "MARKETING · ROLE-AWARE VIEW",
    previewHeading: "Campaign execution and attribution tied directly to account revenue.",
    workflowHeading: "A workflow to evaluate",
    workflow: [
      {
        title: "Establish campaign context",
        body: "Link multi-channel campaign initiatives with pipeline opportunities, customer touchpoints, and account milestones.",
      },
      {
        title: "Synthesize audience signals",
        body: "Twin analyzes campaign engagement trends, attribution pathways, and content resonance across account segments.",
      },
      {
        title: "Plan and coordinate launches",
        body: "Review campaign deliverables, cross-channel schedules, and budget allocations with stakeholders before launch.",
      },
      {
        title: "Measure pipeline impact",
        body: "Track verified account conversions and pipeline velocity directly connected to campaign investments.",
      },
    ],
    finalEyebrow: "MARKETING · WORKFLOW EVALUATION",
    finalHeading: "Start a Marketing evaluation.",
    evaluateCta: "Start a Marketing evaluation",
    secondaryCtaLabel: "Discuss your Marketing workflow",
    secondaryCtaHref: "/contact?topic=marketing",
  },
  content: {
    id: "content",
    apexPath: "/solutions/content",
    hero: CONTENT_HERO,
    introHeading: "Keep content pipelines and editorial strategy connected to the business",
    introParagraphs: [
      "A content asset or technical article is not an isolated draft—it serves an active audience, marketing campaign, or customer narrative.",
      "Streamline content research, editorial review, and asset governance with full business context and Twin preparation.",
    ],
    previewEyebrow: "CONTENT · ROLE-AWARE VIEW",
    previewHeading: "Editorial roadmap and content assets connected to active campaigns.",
    workflowHeading: "A workflow to evaluate",
    workflow: [
      {
        title: "Map editorial priorities",
        body: "Align content initiatives with key product releases, domain pain points, and target buyer personas.",
      },
      {
        title: "Research and draft with Twin",
        body: "Twin synthesizes verified product specs, customer stories, and brand guidelines into accurate draft briefs.",
      },
      {
        title: "Review brand and technical accuracy",
        body: "Collaborate on editorial reviews with domain experts, ensuring compliance with brand positioning.",
      },
      {
        title: "Distribute and track adoption",
        body: "Publish across target channels and track reader engagement and pipeline contribution over time.",
      },
    ],
    finalEyebrow: "CONTENT · WORKFLOW EVALUATION",
    finalHeading: "Start a Content evaluation.",
    evaluateCta: "Start a Content evaluation",
    secondaryCtaLabel: "Discuss your Content workflow",
    secondaryCtaHref: "/contact?topic=content",
  },
  service: {
    id: "service",
    apexPath: "/solutions/service",
    hero: SERVICE_HERO,
    introHeading: "Deliver client commitments with verified milestone evidence",
    introParagraphs: [
      "Professional services and implementation delivery require keeping scope, client sign-off, and billing milestones synchronized across teams.",
      "SpineWorkspace bridges statement-of-work promises, project deliverables, and client satisfaction in one governed surface.",
    ],
    previewEyebrow: "SERVICES · ROLE-AWARE VIEW",
    previewHeading: "Client deliverable milestones beside contractual commitments.",
    workflowHeading: "A workflow to evaluate",
    workflow: [
      {
        title: "Establish delivery scope",
        body: "Map statement of work deliverables, client milestones, and resource allocation to the account contract.",
      },
      {
        title: "Track progress and dependencies",
        body: "Twin monitors milestone delivery timelines, cross-team blockers, and resource utilization rates.",
      },
      {
        title: "Coordinate client sign-offs",
        body: "Review completed deliverables with stakeholders, verify acceptance criteria, and document sign-offs.",
      },
      {
        title: "Trigger billing checkpoints",
        body: "Link completed milestones to invoice schedules and hand off operational context to account success.",
      },
    ],
    finalEyebrow: "SERVICES · WORKFLOW EVALUATION",
    finalHeading: "Start a Services evaluation.",
    evaluateCta: "Start a Services evaluation",
    secondaryCtaLabel: "Discuss your Services workflow",
    secondaryCtaHref: "/contact?topic=service",
  },
  support: {
    id: "support",
    apexPath: "/solutions/support",
    hero: SUPPORT_HERO,
    introHeading: "Resolve customer issues with complete account context",
    introParagraphs: [
      "A support ticket is an account checkpoint. Knowing customer ARR, renewal timing, and ongoing incidents transforms how priority is set.",
      "Equip support engineers with live context from the entire account graph without forcing manual context hunting.",
    ],
    previewEyebrow: "SUPPORT · ROLE-AWARE VIEW",
    previewHeading: "Customer ticket queue enriched with full account and SLA context.",
    workflowHeading: "A workflow to evaluate",
    workflow: [
      {
        title: "Ingest and enrich tickets",
        body: "Automatically contextualize incoming tickets with account tier, renewal urgency, past issues, and open bugs.",
      },
      {
        title: "Triage with Twin assistance",
        body: "Twin identifies similar past resolutions, matches relevant documentation, and drafts verified responses.",
      },
      {
        title: "Coordinate technical escalation",
        body: "Escalate blockers to engineering with complete diagnostic logs and customer business impact attached.",
      },
      {
        title: "Close and capture knowledge",
        body: "Verify resolution with the customer, update account health indicators, and record solutions in memory.",
      },
    ],
    finalEyebrow: "SUPPORT · WORKFLOW EVALUATION",
    finalHeading: "Start a Support evaluation.",
    evaluateCta: "Start a Support evaluation",
    secondaryCtaLabel: "Discuss your Support workflow",
    secondaryCtaHref: "/contact?topic=support",
  },
  productengineering: {
    id: "productengineering",
    apexPath: "/solutions/productengineering",
    hero: PRODUCTENGINEERING_HERO,
    introHeading: "Align software delivery and incident triage to customer outcomes",
    introParagraphs: [
      "Engineering tasks and feature releases matter because of the user experience and customer commitments they advance.",
      "Connect sprint backlogs, architectural decisions, and bug triage directly to account revenue impact and customer feedback.",
    ],
    previewEyebrow: "PRODUCT & ENGINEERING · ROLE-AWARE VIEW",
    previewHeading: "Sprint backlog and pull requests connected to customer commitments.",
    workflowHeading: "A workflow to evaluate",
    workflow: [
      {
        title: "Connect sprint items to accounts",
        body: "Associate roadmap initiatives and bug fixes with affected customer accounts and contractual commitments.",
      },
      {
        title: "Investigate defects with Twin",
        body: "Twin correlates error logs, customer reproductions, and git history to pinpoint failure roots.",
      },
      {
        title: "Review delivery and governance",
        body: "Verify pull requests, security scans, and deployment checklists before promoting changes.",
      },
      {
        title: "Verify resolution in production",
        body: "Confirm post-deploy stability and notify customer-facing teams with verified release evidence.",
      },
    ],
    finalEyebrow: "PRODUCT & ENGINEERING · WORKFLOW EVALUATION",
    finalHeading: "Start a Product & Engineering evaluation.",
    evaluateCta: "Start a Product & Engineering evaluation",
    secondaryCtaLabel: "Discuss your Engineering workflow",
    secondaryCtaHref: "/contact?topic=engineering",
  },
  humanresources: {
    id: "humanresources",
    apexPath: "/solutions/humanresources",
    hero: HUMANRESOURCES_HERO,
    introHeading: "Coordinate people operations while protecting strict privacy boundaries",
    introParagraphs: [
      "People operations require clear boundary protection: personal context stays strictly confidential, while organizational workflows advance with governance.",
      "Coordinate onboarding, headcount planning, compensation reviews, and policy approvals in a secure, audit-ready workbench.",
    ],
    previewEyebrow: "HUMAN RESOURCES · ROLE-AWARE VIEW",
    previewHeading: "Headcount planning and talent milestones with governed privacy controls.",
    workflowHeading: "A workflow to evaluate",
    workflow: [
      {
        title: "Manage talent pipelines",
        body: "Track candidate stages, headcount approvals, and interview feedback with permission-governed access.",
      },
      {
        title: "Streamline employee onboarding",
        body: "Coordinate IT provisioning, compliance training, and role objectives in a structured checklist.",
      },
      {
        title: "Facilitate performance cycles",
        body: "Twin helps summarize team feedback and milestone completion while keeping sensitive reviews private.",
      },
      {
        title: "Maintain organizational compliance",
        body: "Verify policy sign-offs, certifications, and compliance logs with immutable audit trails.",
      },
    ],
    finalEyebrow: "HUMAN RESOURCES · WORKFLOW EVALUATION",
    finalHeading: "Start a Human Resources evaluation.",
    evaluateCta: "Start a Human Resources evaluation",
    secondaryCtaLabel: "Discuss your HR workflow",
    secondaryCtaHref: "/contact?topic=hr",
  },
  legal: {
    id: "legal",
    apexPath: "/solutions/legal",
    hero: LEGAL_HERO,
    introHeading: "Govern contracts and compliance with verified audit lineage",
    introParagraphs: [
      "Contract terms, customer redlines, and regulatory obligations demand rigorous evidence and human approval before execution.",
      "Equip in-house counsel with contextual clause analysis, obligation tracking, and verifiable receipts across all agreements.",
    ],
    previewEyebrow: "LEGAL · ROLE-AWARE VIEW",
    previewHeading: "Contract obligation register and redline review with human approval gating.",
    workflowHeading: "A workflow to evaluate",
    workflow: [
      {
        title: "Intake and analyze contracts",
        body: "Twin extracts clauses, liabilities, and renewal commitments from draft MSAs, NDAs, and vendor agreements.",
      },
      {
        title: "Review redlines with context",
        body: "Compare proposed contract revisions against organizational standard positions and past negotiated terms.",
      },
      {
        title: "Gate approval and execution",
        body: "Enforce multi-stakeholder approval chains before signing authority is granted.",
      },
      {
        title: "Track continuing obligations",
        body: "Monitor compliance milestones, renewal notification windows, and audit deliverables over the contract lifecycle.",
      },
    ],
    finalEyebrow: "LEGAL · WORKFLOW EVALUATION",
    finalHeading: "Start a Legal evaluation.",
    evaluateCta: "Start a Legal evaluation",
    secondaryCtaLabel: "Discuss your Legal workflow",
    secondaryCtaHref: "/contact?topic=legal",
  },
  founderops: {
    id: "founderops",
    apexPath: "/solutions/founderops",
    hero: FOUNDEROPS_HERO,
    introHeading: "Drive strategic execution from real cross-department truth",
    introParagraphs: [
      "Founders and executive leaders need to know what demands a decision today across revenue, engineering delivery, runway, and team health.",
      "Unify cross-department signals, KPI trends, and board reporting into one authoritative operating surface without vanity metrics.",
    ],
    previewEyebrow: "FOUNDER & OPERATIONS · ROLE-AWARE VIEW",
    previewHeading: "Executive operating surface uniting cross-department KPIs and decisions.",
    workflowHeading: "A workflow to evaluate",
    workflow: [
      {
        title: "Synthesize company vitals",
        body: "Aggregate ARR velocity, burn rate, customer retention, and release milestones into a single dashboard.",
      },
      {
        title: "Identify operational bottlenecks",
        body: "Twin surfaces critical cross-functional blocks, delayed handoffs, and resource constraints.",
      },
      {
        title: "Coordinate leadership decisions",
        body: "Review strategic tradeoffs, board deck preparations, and budget reallocations with verified data.",
      },
      {
        title: "Cascade accountable action",
        body: "Assign initiatives to departmental owners and track follow-through to completion.",
      },
    ],
    finalEyebrow: "FOUNDER & OPERATIONS · WORKFLOW EVALUATION",
    finalHeading: "Start a Founder & Operations evaluation.",
    evaluateCta: "Start a Founder & Operations evaluation",
    secondaryCtaLabel: "Discuss your Founder workflow",
    secondaryCtaHref: "/contact?topic=founderops",
  },
  personal: {
    id: "personal", apexPath: "/solutions/personal", hero: ROUTE_HERO["/solutions/personal"],
    introHeading: "Your context, organized for you",
    introParagraphs: ["Keep private work separate from organizational records. Sharing follows your workspace permissions."],
    previewEyebrow: "PERSONAL WORKBENCH", previewHeading: "Notes, knowledge and ideas in one place.",
    workflowHeading: "Your Personal workflow",
    workflow: [
      { title: "Capture a thought", body: "Save a note with the context you will need later." },
      { title: "Develop an idea", body: "Use your knowledge and brainstorming space to prepare the next step." },
      { title: "Continue the work", body: "Return to your activity and decide what to keep private or share." },
    ],
    finalEyebrow: "PERSONAL", finalHeading: "Start from your own work.",
    evaluateCta: "Discuss your Personal workflow", secondaryCtaLabel: "Explore all solutions", secondaryCtaHref: "/solutions",
  },
  ops: {
    id: "ops", apexPath: "/solutions/ops", hero: ROUTE_HERO["/solutions/ops"],
    introHeading: "From incident to accountable follow-through",
    introParagraphs: ["Review the incident queue, acknowledge ownership and keep the mitigation trail attached."],
    previewEyebrow: "OPS WORKBENCH", previewHeading: "An incident command view for your operations team.",
    workflowHeading: "Your Ops workflow",
    workflow: [
      { title: "Triage the incident", body: "Review severity, affected service and current state." },
      { title: "Establish ownership", body: "Acknowledge the incident and keep the responsible team visible." },
      { title: "Track mitigation", body: "Record the mitigation trail and review the evidence before closing." },
    ],
    finalEyebrow: "OPS", finalHeading: "Bring one incident workflow.",
    evaluateCta: "Discuss your Ops workflow", secondaryCtaLabel: "Explore all solutions", secondaryCtaHref: "/solutions",
  },
  operations: {
    id: "operations",
    apexPath: "/solutions/operations",
    hero: OPS_HERO,
    introHeading: "Questions worth exploring",
    introParagraphs: [
      "Where does handoff context break between teams and tools?",
      "Which exceptions need a shared account of owners, evidence and next steps?",
    ],
    previewEyebrow: "OPERATIONS · ROLE-AWARE VIEW",
    previewHeading: "Cross-team work with dependencies still attached.",
    workflowHeading: "A focused evaluation",
    workflow: [
      {
        title: "Pick one operational exception",
        body: "Choose a blocked handoff or exception that currently recreates the same investigation in every queue.",
      },
      {
        title: "Establish shared context",
        body: "Relate permitted work, owners, deadlines and source evidence without inventing a company-wide score.",
      },
      {
        title: "Prepare and review",
        body: "Twin prepares options; humans confirm ownership and authority before action.",
      },
      {
        title: "Continue with continuity",
        body: "Carry the decision and observed result so the next handoff does not start from zero.",
      },
    ],
    availabilityNote:
      "Our initial workflow focus is Account Success and Technical Account Success. Contact us to assess the fit for a particular Operations workflow.",
    finalEyebrow: "OPERATIONS · WORKFLOW EVALUATION",
    finalHeading: "Discuss an Operations workflow with us.",
    evaluateCta: "Request an Operations evaluation",
    secondaryCtaLabel: "Contact about Operations",
    secondaryCtaHref: "/contact?topic=operations",
  },
};

export function domainDoorContent(id: LaunchSolutionId): DomainDoorContent {
  return DOMAIN_DOOR_CONTENT[id];
}
