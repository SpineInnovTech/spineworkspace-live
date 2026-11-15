import {
  Activity,
  AlertCircle,
  BarChart3,
  Brain,
  Briefcase,
  Building2,
  Calendar,
  CheckCircle2,
  CheckSquare,
  Clock,
  Compass,
  Cpu,
  DollarSign,
  FileCheck,
  FileCode,
  FileText,
  Filter,
  HeartPulse,
  Kanban,
  Layers,
  LayoutGrid,
  Lock,
  Milestone,
  Network,
  PieChart,
  Receipt,
  Scale,
  Search,
  ShieldAlert,
  ShieldCheck,
  Sliders,
  Sparkles,
  Target,
  TrendingUp,
  Users,
  Workflow,
  type LucideIcon,
} from "lucide-react";
import type { CanvasBlock } from "@spineworkspace/contracts";
import type { ProjectionRecord } from "@/components/projections/projection-surfaces";

export interface WorkbenchTemplate {
  id: string;
  name: string;
  description: string;
  icon: LucideIcon;
  category?: "shared" | "domain";
  domain?: string;
  createBlocks: (records: ProjectionRecord[], entityTitle: string) => CanvasBlock[];
}

function makeTimestampId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

// =============================================================================
// 12 SHARED CROSS-DOMAIN CANVAS BLUEPRINTS
// =============================================================================
export const SHARED_CROSS_DOMAIN_CANVASES: WorkbenchTemplate[] = [
  {
    id: "freeform_workspace",
    name: "Freeform Workspace Canvas",
    description: "Unstructured spatial canvas for freeform card layout, notes, and Spine entity linkages.",
    icon: LayoutGrid,
    category: "shared",
    createBlocks: (_records, entityTitle) => [
      {
        id: makeTimestampId("blk-head"),
        type: "heading",
        content: `${entityTitle || "Operational"} · Freeform Workspace`,
        properties: {},
      },
      {
        id: makeTimestampId("blk-para"),
        type: "paragraph",
        content: "Open spatial frame for unstructured thinking, notes, and dragging live Spine entity cards into place.",
        properties: {},
      },
      {
        id: makeTimestampId("blk-table"),
        type: "table",
        properties: { title: "Spine Context Projection" },
        dataBinding: { resourceType: "spine.entity", liveSync: true },
      },
      {
        id: makeTimestampId("blk-twin"),
        type: "twin_assistant",
        properties: { entityTitle },
      },
    ],
  },
  {
    id: "brainstorming_ideation",
    name: "Brainstorming & Ideation",
    description: "Creative ideation frame for sticky clustering, hypothesis generation, and affinity mapping.",
    icon: Brain,
    category: "shared",
    createBlocks: (_records, entityTitle) => [
      {
        id: makeTimestampId("blk-head"),
        type: "heading",
        content: `${entityTitle || "Domain"} · Brainstorming & Ideation Frame`,
        properties: {},
      },
      {
        id: makeTimestampId("blk-callout"),
        type: "callout",
        content: "Capture divergent ideas, cluster operational hypotheses, and vote on high-conviction paths forward.",
        properties: { variant: "tip" },
      },
      {
        id: makeTimestampId("blk-check-1"),
        type: "checklist",
        content: "Opportunity / Problem hypothesis defined and grounded in observed signals",
        properties: { completed: false },
      },
      {
        id: makeTimestampId("blk-check-2"),
        type: "checklist",
        content: "Solution archetypes drafted across high-impact leverage vectors",
        properties: { completed: false },
      },
      {
        id: makeTimestampId("blk-twin"),
        type: "twin_assistant",
        properties: { entityTitle },
      },
    ],
  },
  {
    id: "strategy_objectives",
    name: "Strategy & Objectives",
    description: "Strategic OKR alignment frame with objective trees, goal pillars, and key result tracking.",
    icon: Target,
    category: "shared",
    createBlocks: (_records, entityTitle) => [
      {
        id: makeTimestampId("blk-head"),
        type: "heading",
        content: `${entityTitle || "Company"} · Strategy & Objectives Alignment`,
        properties: {},
      },
      {
        id: makeTimestampId("blk-kpi"),
        type: "kpi_strip",
        properties: {
          kpis: [
            { label: "Objective Health", value: "—", trend: "unbound", status: "unbound", metricKey: "strategy.okr_health" },
            { label: "Milestone Pacing", value: "—", trend: "unbound", status: "unbound", metricKey: "strategy.milestone_pacing" },
            { label: "Team Velocity", value: "—", trend: "unbound", status: "unbound", metricKey: "strategy.velocity" },
          ],
        },
      },
      {
        id: makeTimestampId("blk-check-1"),
        type: "checklist",
        content: "Pillar 1: Authoritative Business Context & Governance Closure",
        properties: { completed: true },
      },
      {
        id: makeTimestampId("blk-check-2"),
        type: "checklist",
        content: "Pillar 2: Zero Cross-Department Leakage & Strict One Access Boundaries",
        properties: { completed: false },
      },
      {
        id: makeTimestampId("blk-twin"),
        type: "twin_assistant",
        properties: { entityTitle },
      },
    ],
  },
  {
    id: "system_process_flow",
    name: "System & Process Flow",
    description: "Operational workflow diagram frame for sequential steps, decision gates, and handoffs.",
    icon: Workflow,
    category: "shared",
    createBlocks: (_records, entityTitle) => [
      {
        id: makeTimestampId("blk-head"),
        type: "heading",
        content: `${entityTitle || "System"} · Process & Architecture Flow`,
        properties: {},
      },
      {
        id: makeTimestampId("blk-callout"),
        type: "callout",
        content: "Sequential capability execution flow with automated policy gates and immutable receipts.",
        properties: { variant: "info" },
      },
      {
        id: makeTimestampId("blk-check-1"),
        type: "checklist",
        content: "1. Intake signal observed and classified into staging",
        properties: { completed: true },
      },
      {
        id: makeTimestampId("blk-check-2"),
        type: "checklist",
        content: "2. Governance reviews plan proposal; human signs off in Workbench",
        properties: { completed: false },
      },
      {
        id: makeTimestampId("blk-action"),
        type: "action_button",
        content: "Execute Governed Workflow Step",
        properties: { capabilityId: "workflow.step.execute", riskClass: "medium" },
      },
    ],
  },
  {
    id: "account_entity_360",
    name: "Account / Entity 360 Frame",
    description: "Universal entity anchor frame binding core account context, bridge keys, and relationship graphs.",
    icon: Building2,
    category: "shared",
    createBlocks: (_records, entityTitle) => [
      {
        id: makeTimestampId("blk-head"),
        type: "heading",
        content: `${entityTitle || "Account"} · 360 Unified Anchor`,
        properties: {},
      },
      {
        id: makeTimestampId("blk-kpi"),
        type: "kpi_strip",
        properties: {
          kpis: [
            { label: "Account Health", value: "—", trend: "unbound", status: "unbound", metricKey: "health.score" },
            { label: "Active ARR", value: "—", trend: "unbound", status: "unbound", metricKey: "account.arr" },
            { label: "Open Signals", value: "—", trend: "unbound", status: "unbound", metricKey: "account.open_signals" },
          ],
        },
      },
      {
        id: makeTimestampId("blk-table"),
        type: "table",
        properties: { title: "Live Account Records" },
        dataBinding: { resourceType: "crm.account", liveSync: true },
      },
      {
        id: makeTimestampId("blk-doc"),
        type: "document_vault",
        properties: {
          title: "Master Agreements & Addenda",
          storageUri: "r2://spine-documents/contracts/master-account-agreement.pdf",
        },
      },
      {
        id: makeTimestampId("blk-twin"),
        type: "twin_assistant",
        properties: { entityTitle },
      },
    ],
  },
  {
    id: "initiative_milestone_map",
    name: "Initiative & Milestone Map",
    description: "Gantt-style timeline milestone map for tracking cross-functional initiatives and deliverables.",
    icon: Milestone,
    category: "shared",
    createBlocks: (_records, entityTitle) => [
      {
        id: makeTimestampId("blk-head"),
        type: "heading",
        content: `${entityTitle || "Initiative"} · Milestone Delivery Map`,
        properties: {},
      },
      {
        id: makeTimestampId("blk-kpi"),
        type: "kpi_strip",
        properties: {
          kpis: [
            { label: "Milestones Completed", value: "—", trend: "unbound", status: "unbound", metricKey: "initiative.completed" },
            { label: "On-Track Pacing", value: "—", trend: "unbound", status: "unbound", metricKey: "initiative.pacing" },
            { label: "Critical Path Blockers", value: "—", trend: "unbound", status: "unbound", metricKey: "initiative.blockers" },
          ],
        },
      },
      {
        id: makeTimestampId("blk-check-1"),
        type: "checklist",
        content: "Phase 1: Architecture Review & Security Attestation",
        properties: { completed: true },
      },
      {
        id: makeTimestampId("blk-check-2"),
        type: "checklist",
        content: "Phase 2: Dogfooding & Customer Zero Rehearsal",
        properties: { completed: false },
      },
      {
        id: makeTimestampId("blk-twin"),
        type: "twin_assistant",
        properties: { entityTitle },
      },
    ],
  },
  {
    id: "risk_matrix_mitigation",
    name: "Risk Matrix & Mitigation",
    description: "Probability × Impact risk matrix frame with mitigation controls and escalation triggers.",
    icon: ShieldAlert,
    category: "shared",
    createBlocks: (_records, entityTitle) => [
      {
        id: makeTimestampId("blk-head"),
        type: "heading",
        content: `${entityTitle || "Operational"} · Risk Matrix & Mitigation Plan`,
        properties: {},
      },
      {
        id: makeTimestampId("blk-callout"),
        type: "callout",
        content: "Evaluates systemic operational risks and assigns preventive governance controls.",
        properties: { variant: "alert" },
      },
      {
        id: makeTimestampId("blk-check-1"),
        type: "checklist",
        content: "Risk item: Third-party API rate limit saturation during peak ingestion",
        properties: { completed: false },
      },
      {
        id: makeTimestampId("blk-action"),
        type: "action_button",
        content: "Trigger Emergency Mitigation Control",
        properties: { capabilityId: "governance.mitigation.escalate", riskClass: "high" },
      },
    ],
  },
  {
    id: "root_cause_analysis",
    name: "Root Cause Analysis",
    description: "5 Whys and Fishbone diagnostic frame for post-incident analysis and systematic issue resolution.",
    icon: Search,
    category: "shared",
    createBlocks: (_records, entityTitle) => [
      {
        id: makeTimestampId("blk-head"),
        type: "heading",
        content: `${entityTitle || "Incident"} · Root Cause Analysis (5 Whys)`,
        properties: {},
      },
      {
        id: makeTimestampId("blk-callout"),
        type: "callout",
        content: "Forensic analysis tracing symptoms back to fundamental system or operational faults.",
        properties: { variant: "info" },
      },
      {
        id: makeTimestampId("blk-check-1"),
        type: "checklist",
        content: "1. Why did the service degrade? Ingress connection pool exhaustion",
        properties: { completed: true },
      },
      {
        id: makeTimestampId("blk-check-2"),
        type: "checklist",
        content: "2. Why was pool exhausted? Spike in unauthenticated bot traffic",
        properties: { completed: true },
      },
      {
        id: makeTimestampId("blk-check-3"),
        type: "checklist",
        content: "3. Remediation: Enforce WAF rate limiting on public routes",
        properties: { completed: false },
      },
      {
        id: makeTimestampId("blk-twin"),
        type: "twin_assistant",
        properties: { entityTitle },
      },
    ],
  },
  {
    id: "decision_tradeoff",
    name: "Decision & Trade-Off Frame",
    description: "Structured trade-off evaluation matrix comparing architecture, vendor, or strategic options.",
    icon: Scale,
    category: "shared",
    createBlocks: (_records, entityTitle) => [
      {
        id: makeTimestampId("blk-head"),
        type: "heading",
        content: `${entityTitle || "Architecture"} · Decision & Trade-Off Matrix`,
        properties: {},
      },
      {
        id: makeTimestampId("blk-callout"),
        type: "callout",
        content: "Compares Option A vs Option B across latency, cost, security, and developer ergonomics.",
        properties: { variant: "tip" },
      },
      {
        id: makeTimestampId("blk-check-1"),
        type: "checklist",
        content: "Option A: Native edge execution with Cloudflare Workers",
        properties: { completed: true },
      },
      {
        id: makeTimestampId("blk-check-2"),
        type: "checklist",
        content: "Option B: Centralized regional microservice",
        properties: { completed: false },
      },
      {
        id: makeTimestampId("blk-action"),
        type: "action_button",
        content: "Record Immutable ADR in Spine",
        properties: { capabilityId: "knowledge.adr.create", riskClass: "low" },
      },
    ],
  },
  {
    id: "stakeholder_org_map",
    name: "Stakeholder & Org Map",
    description: "Influence × Interest stakeholder mapping grid tracking sponsors, champions, and blockers.",
    icon: Users,
    category: "shared",
    createBlocks: (_records, entityTitle) => [
      {
        id: makeTimestampId("blk-head"),
        type: "heading",
        content: `${entityTitle || "Account"} · Stakeholder & Org Map`,
        properties: {},
      },
      {
        id: makeTimestampId("blk-table"),
        type: "table",
        properties: { title: "Executive Sponsors & Contacts" },
        dataBinding: { resourceType: "crm.contact", liveSync: true },
      },
      {
        id: makeTimestampId("blk-check-1"),
        type: "checklist",
        content: "Executive Sponsor aligned on mutual success plan",
        properties: { completed: true },
      },
      {
        id: makeTimestampId("blk-twin"),
        type: "twin_assistant",
        properties: { entityTitle },
      },
    ],
  },
  {
    id: "executive_qbr_prep",
    name: "Executive / QBR Prep",
    description: "Executive business review workspace with narrative blocks, customer achievements, and roadmap commitments.",
    icon: Briefcase,
    category: "shared",
    createBlocks: (_records, entityTitle) => [
      {
        id: makeTimestampId("blk-head"),
        type: "heading",
        content: `${entityTitle || "Account"} · Executive QBR Briefing & Narrative`,
        properties: {},
      },
      {
        id: makeTimestampId("blk-kpi"),
        type: "kpi_strip",
        properties: {
          kpis: [
            { label: "Quarterly ROI", value: "—", trend: "unbound", status: "unbound", metricKey: "qbr.roi" },
            { label: "Feature Adoption", value: "—", trend: "unbound", status: "unbound", metricKey: "qbr.adoption" },
            { label: "SLA Adherence", value: "—", trend: "unbound", status: "unbound", metricKey: "qbr.sla" },
          ],
        },
      },
      {
        id: makeTimestampId("blk-callout"),
        type: "callout",
        content: "Executive review narrative summarizing realized business value, active initiatives, and upcoming roadmap bets.",
        properties: { variant: "tip" },
      },
      {
        id: makeTimestampId("blk-twin"),
        type: "twin_assistant",
        properties: { entityTitle },
      },
    ],
  },
  {
    id: "human_twin_coworking",
    name: "Human + Twin Co-Working Canvas",
    description: "Collaborative delegation canvas featuring shared human-twin task swimlanes and approval checkpoints.",
    icon: Sparkles,
    category: "shared",
    createBlocks: (_records, entityTitle) => [
      {
        id: makeTimestampId("blk-head"),
        type: "heading",
        content: `${entityTitle || "Operational"} · Human + AI Twin Co-Working Canvas`,
        properties: {},
      },
      {
        id: makeTimestampId("blk-callout"),
        type: "callout",
        content: "Twin observes context and formulates proposals; Human provides judgment and signs off on consequential writes.",
        properties: { variant: "info" },
      },
      {
        id: makeTimestampId("blk-check-1"),
        type: "checklist",
        content: "Human Lane: Review and approve pending quota reallocation plan",
        properties: { completed: false },
      },
      {
        id: makeTimestampId("blk-check-2"),
        type: "checklist",
        content: "Twin Lane: Assemble background context from Salesforce and Zendesk",
        properties: { completed: true },
      },
      {
        id: makeTimestampId("blk-action"),
        type: "action_button",
        content: "Approve Twin Plan (Route B)",
        properties: { capabilityId: "twin.plan.approve", riskClass: "medium" },
      },
    ],
  },
];

// =============================================================================
// 65 DEDICATED DOMAIN CANVASES (5 PER DOMAIN × 13 CANONICAL DOMAINS)
// =============================================================================
export const DOMAIN_DEDICATED_CANVASES: WorkbenchTemplate[] = [
  // ---------------------------------------------------------------------------
  // 1. Account Success (5 Canvases)
  // ---------------------------------------------------------------------------
  {
    id: "account_success_360",
    name: "Account 360 Canvas",
    description: "Executive 360 overview with KPIs, live account table, governed renewal action, Twin copilot, and MSA vault.",
    icon: Target,
    domain: "account-success",
    category: "domain",
    createBlocks: (_records, entityTitle) => [
      {
        id: makeTimestampId("blk-head"),
        type: "heading",
        content: `${entityTitle} · Account 360 Operational Context`,
        properties: {},
      },
      {
        id: makeTimestampId("blk-kpi"),
        type: "kpi_strip",
        properties: {
          kpis: [
            { label: "Net Revenue Retention", value: "—", trend: "unbound", status: "unbound", metricKey: "retention.nrr" },
            { label: "Account Health", value: "—", trend: "unbound", status: "unbound", metricKey: "health.score" },
            { label: "Open Pipeline", value: "—", trend: "unbound", status: "unbound", metricKey: "pipeline.open" },
          ],
        },
      },
      {
        id: makeTimestampId("blk-table"),
        type: "table",
        properties: { title: "Live Account Projection" },
        dataBinding: { resourceType: "crm.account", liveSync: true },
      },
      {
        id: makeTimestampId("blk-action"),
        type: "action_button",
        content: "Execute Governed Renewal (Route B)",
        properties: { capabilityId: "crm.account.update", policyRef: "dec_approve_24m_renewal", riskClass: "medium" },
      },
      {
        id: makeTimestampId("blk-twin"),
        type: "twin_assistant",
        properties: { entityTitle },
      },
    ],
  },
  {
    id: "account_success_customer_health",
    name: "Customer Health Canvas",
    description: "Multi-dimensional customer health matrix tracking sentiment drift, product usage, and support escalations.",
    icon: Activity,
    domain: "account-success",
    category: "domain",
    createBlocks: (_records, entityTitle) => [
      {
        id: makeTimestampId("blk-head"),
        type: "heading",
        content: `${entityTitle} · Customer Health & Engagement Pulse`,
        properties: {},
      },
      {
        id: makeTimestampId("blk-kpi"),
        type: "kpi_strip",
        properties: {
          kpis: [
            { label: "Health Index", value: "—", trend: "unbound", status: "unbound", metricKey: "health.index" },
            { label: "Usage Trajectory", value: "—", trend: "unbound", status: "unbound", metricKey: "usage.active_users" },
            { label: "Ticket Velocity", value: "—", trend: "unbound", status: "unbound", metricKey: "support.velocity" },
          ],
        },
      },
      {
        id: makeTimestampId("blk-callout"),
        type: "callout",
        content: "Synthesized operational health combining CRM sentiment, product telemetry, and support SLAs.",
        properties: { variant: "info" },
      },
      {
        id: makeTimestampId("blk-twin"),
        type: "twin_assistant",
        properties: { entityTitle },
      },
    ],
  },
  {
    id: "account_success_renewal_playbook",
    name: "Renewal Playbook Canvas",
    description: "Contract renewal execution frame mapping timeline, executive stakeholder engagement, and expansion terms.",
    icon: FileCheck,
    domain: "account-success",
    category: "domain",
    createBlocks: (_records, entityTitle) => [
      {
        id: makeTimestampId("blk-head"),
        type: "heading",
        content: `${entityTitle} · Renewal Execution Playbook`,
        properties: {},
      },
      {
        id: makeTimestampId("blk-check-1"),
        type: "checklist",
        content: "90 Days Out: Audit contract terms and license consumption",
        properties: { completed: true },
      },
      {
        id: makeTimestampId("blk-check-2"),
        type: "checklist",
        content: "60 Days Out: Executive sponsor checkpoint and commercial proposal",
        properties: { completed: false },
      },
      {
        id: makeTimestampId("blk-action"),
        type: "action_button",
        content: "Dispatch Renewal Proposal (Route B)",
        properties: { capabilityId: "sales.proposal.dispatch", riskClass: "high" },
      },
    ],
  },
  {
    id: "account_success_joint_plan",
    name: "Joint Success Plan Canvas",
    description: "Collaborative mutual success plan establishing shared customer outcomes, milestones, and governance cadence.",
    icon: CheckSquare,
    domain: "account-success",
    category: "domain",
    createBlocks: (_records, entityTitle) => [
      {
        id: makeTimestampId("blk-head"),
        type: "heading",
        content: `${entityTitle} · Joint Mutual Success Plan`,
        properties: {},
      },
      {
        id: makeTimestampId("blk-callout"),
        type: "callout",
        content: "Shared charter between customer leadership and customer success team.",
        properties: { variant: "tip" },
      },
      {
        id: makeTimestampId("blk-check-1"),
        type: "checklist",
        content: "Objective: 40% reduction in data reconciliation cycle time",
        properties: { completed: true },
      },
      {
        id: makeTimestampId("blk-twin"),
        type: "twin_assistant",
        properties: { entityTitle },
      },
    ],
  },
  {
    id: "account_success_customer_journey",
    name: "Customer Journey Canvas",
    description: "End-to-end customer lifecycle journey from onboarding through adoption, expansion, and advocacy.",
    icon: Compass,
    domain: "account-success",
    category: "domain",
    createBlocks: (_records, entityTitle) => [
      {
        id: makeTimestampId("blk-head"),
        type: "heading",
        content: `${entityTitle} · Lifecycle Journey & Touchpoints`,
        properties: {},
      },
      {
        id: makeTimestampId("blk-check-1"),
        type: "checklist",
        content: "Onboarding Phase: Complete SSO and data fabric connection",
        properties: { completed: true },
      },
      {
        id: makeTimestampId("blk-check-2"),
        type: "checklist",
        content: "Adoption Phase: 80% weekly active users in core workbench",
        properties: { completed: false },
      },
      {
        id: makeTimestampId("blk-twin"),
        type: "twin_assistant",
        properties: { entityTitle },
      },
    ],
  },

  // ---------------------------------------------------------------------------
  // 2. Technical Account Success (5 Canvases)
  // ---------------------------------------------------------------------------
  {
    id: "tech_success_architecture",
    name: "Technical Account Architecture Canvas",
    description: "System integration topology, infrastructure endpoints, identity providers, and data flow paths.",
    icon: Network,
    domain: "technical-account-success",
    category: "domain",
    createBlocks: (_records, entityTitle) => [
      {
        id: makeTimestampId("blk-head"),
        type: "heading",
        content: `${entityTitle} · Technical Architecture Blueprint`,
        properties: {},
      },
      {
        id: makeTimestampId("blk-callout"),
        type: "callout",
        content: "Authoritative architectural mapping of customer integrations, authentication routes, and edge workers.",
        properties: { variant: "info" },
      },
      {
        id: makeTimestampId("blk-table"),
        type: "table",
        properties: { title: "Connected Capability Endpoints" },
        dataBinding: { resourceType: "platform.capabilities", liveSync: true },
      },
    ],
  },
  {
    id: "tech_success_topology",
    name: "Integration Topology Canvas",
    description: "Active connector bindings, webhook ingestion pipelines, and protocol adapters.",
    icon: Cpu,
    domain: "technical-account-success",
    category: "domain",
    createBlocks: (_records, entityTitle) => [
      {
        id: makeTimestampId("blk-head"),
        type: "heading",
        content: `${entityTitle} · Integration & Webhook Topology`,
        properties: {},
      },
      {
        id: makeTimestampId("blk-check-1"),
        type: "checklist",
        content: "Inbound Webhook: Salesforce Event Relay (Active & verified)",
        properties: { completed: true },
      },
      {
        id: makeTimestampId("blk-check-2"),
        type: "checklist",
        content: "Outbound Webhook: Jira Cloud Hermes Dispatcher (Active)",
        properties: { completed: true },
      },
      {
        id: makeTimestampId("blk-action"),
        type: "action_button",
        content: "Verify Webhook Signature Health",
        properties: { capabilityId: "spine.proof.echo", riskClass: "low" },
      },
    ],
  },
  {
    id: "tech_success_api_health",
    name: "API Health & Latency Canvas",
    description: "Telemetry dashboard tracking endpoint latency, error rates, token quotas, and rate limit ceilings.",
    icon: Activity,
    domain: "technical-account-success",
    category: "domain",
    createBlocks: (_records, entityTitle) => [
      {
        id: makeTimestampId("blk-head"),
        type: "heading",
        content: `${entityTitle} · API Health & Telemetry`,
        properties: {},
      },
      {
        id: makeTimestampId("blk-kpi"),
        type: "kpi_strip",
        properties: {
          kpis: [
            { label: "P95 Latency", value: "—", trend: "unbound", status: "unbound", metricKey: "api.p95" },
            { label: "Success Rate", value: "—", trend: "unbound", status: "unbound", metricKey: "api.success_rate" },
            { label: "Quota Remaining", value: "—", trend: "unbound", status: "unbound", metricKey: "api.quota" },
          ],
        },
      },
      {
        id: makeTimestampId("blk-twin"),
        type: "twin_assistant",
        properties: { entityTitle },
      },
    ],
  },
  {
    id: "tech_success_escalation",
    name: "Technical Escalation Canvas",
    description: "Critical bug and outage escalation room coordinating TAMs, engineering triage, and client architects.",
    icon: AlertCircle,
    domain: "technical-account-success",
    category: "domain",
    createBlocks: (_records, entityTitle) => [
      {
        id: makeTimestampId("blk-head"),
        type: "heading",
        content: `${entityTitle} · Technical Escalation War Room`,
        properties: {},
      },
      {
        id: makeTimestampId("blk-callout"),
        type: "callout",
        content: "Urgent engineering triage session. Consequential write actions require explicit TAM authorization.",
        properties: { variant: "alert" },
      },
      {
        id: makeTimestampId("blk-action"),
        type: "action_button",
        content: "Dispatch Priority Engineering Triage Plan",
        properties: { capabilityId: "eng.incident.escalate", riskClass: "high" },
      },
    ],
  },
  {
    id: "tech_success_poc_migration",
    name: "POC & Migration Canvas",
    description: "Proof-of-concept validation milestones, migration cutover checklists, and data verification tests.",
    icon: Workflow,
    domain: "technical-account-success",
    category: "domain",
    createBlocks: (_records, entityTitle) => [
      {
        id: makeTimestampId("blk-head"),
        type: "heading",
        content: `${entityTitle} · POC & Data Migration Cutover`,
        properties: {},
      },
      {
        id: makeTimestampId("blk-check-1"),
        type: "checklist",
        content: "Data schema verification in staging environment",
        properties: { completed: true },
      },
      {
        id: makeTimestampId("blk-check-2"),
        type: "checklist",
        content: "Reconciliation delta check against legacy database",
        properties: { completed: false },
      },
      {
        id: makeTimestampId("blk-twin"),
        type: "twin_assistant",
        properties: { entityTitle },
      },
    ],
  },

  // ---------------------------------------------------------------------------
  // 3. Sales (5 Canvases)
  // ---------------------------------------------------------------------------
  {
    id: "deal_closing_room",
    name: "Revenue & Deal Room",
    description: "High-velocity deal workspace with pipeline KPIs, opportunity data grid, closing action, and contract vault.",
    icon: TrendingUp,
    domain: "sales",
    category: "domain",
    createBlocks: (_records, entityTitle) => [
      {
        id: makeTimestampId("blk-head"),
        type: "heading",
        content: `${entityTitle} · Deal Closing Room`,
        properties: {},
      },
      {
        id: makeTimestampId("blk-kpi"),
        type: "kpi_strip",
        properties: {
          kpis: [
            { label: "Contract ARR", value: "—", trend: "unbound", status: "unbound", metricKey: "deal.arr" },
            { label: "Close Probability", value: "—", trend: "unbound", status: "unbound", metricKey: "deal.probability" },
            { label: "Days to Close", value: "—", trend: "unbound", status: "unbound", metricKey: "deal.days_to_close" },
          ],
        },
      },
      {
        id: makeTimestampId("blk-table"),
        type: "table",
        properties: { title: "Live Opportunities" },
        dataBinding: { resourceType: "crm.opportunity", liveSync: true },
      },
      {
        id: makeTimestampId("blk-action"),
        type: "action_button",
        content: "Execute Governed Contract Finalization (Route B)",
        properties: { capabilityId: "crm.deal.close", policyRef: "dec_approve_deal_close", riskClass: "high" },
      },
    ],
  },
  {
    id: "sales_territory_whitespace",
    name: "Account Territory & Whitespace Canvas",
    description: "Market expansion analysis mapping account penetration, white space TAM, and competitor footprints.",
    icon: LayoutGrid,
    domain: "sales",
    category: "domain",
    createBlocks: (_records, entityTitle) => [
      {
        id: makeTimestampId("blk-head"),
        type: "heading",
        content: `${entityTitle} · Territory & Whitespace TAM Analysis`,
        properties: {},
      },
      {
        id: makeTimestampId("blk-check-1"),
        type: "checklist",
        content: "Tier 1 Enterprise accounts mapped by revenue tier",
        properties: { completed: true },
      },
      {
        id: makeTimestampId("blk-twin"),
        type: "twin_assistant",
        properties: { entityTitle },
      },
    ],
  },
  {
    id: "sales_battlecard",
    name: "Competitive Battlecard Canvas",
    description: "Real-time competitive intelligence workspace featuring feature matrices, pricing teardowns, and objection scripts.",
    icon: ShieldCheck,
    domain: "sales",
    category: "domain",
    createBlocks: (_records, entityTitle) => [
      {
        id: makeTimestampId("blk-head"),
        type: "heading",
        content: `${entityTitle} · Competitive Battlecard & Defense`,
        properties: {},
      },
      {
        id: makeTimestampId("blk-callout"),
        type: "callout",
        content: "Grounded competitive teardown highlighting Spine's governed business context vs siloed alternatives.",
        properties: { variant: "tip" },
      },
      {
        id: makeTimestampId("blk-twin"),
        type: "twin_assistant",
        properties: { entityTitle },
      },
    ],
  },
  {
    id: "sales_opportunity_pipeline",
    name: "Opportunity Pipeline Canvas",
    description: "Visual pipeline staging frame for moving deals across discovery, validation, negotiation, and closed-won.",
    icon: Layers,
    domain: "sales",
    category: "domain",
    createBlocks: (_records, entityTitle) => [
      {
        id: makeTimestampId("blk-head"),
        type: "heading",
        content: `${entityTitle} · Opportunity Pipeline Stage Flow`,
        properties: {},
      },
      {
        id: makeTimestampId("blk-table"),
        type: "table",
        properties: { title: "Pipeline Deals" },
        dataBinding: { resourceType: "crm.opportunity", liveSync: true },
      },
      {
        id: makeTimestampId("blk-twin"),
        type: "twin_assistant",
        properties: { entityTitle },
      },
    ],
  },
  {
    id: "sales_executive_briefing",
    name: "Executive Briefing Canvas",
    description: "C-suite deal briefing workspace highlighting business impact, strategic alignment, and ROI proof points.",
    icon: FileText,
    domain: "sales",
    category: "domain",
    createBlocks: (_records, entityTitle) => [
      {
        id: makeTimestampId("blk-head"),
        type: "heading",
        content: `${entityTitle} · Executive Sponsor Briefing`,
        properties: {},
      },
      {
        id: makeTimestampId("blk-callout"),
        type: "callout",
        content: "Pre-briefing notes and executive priorities for upcoming board or sponsor checkpoint.",
        properties: { variant: "tip" },
      },
      {
        id: makeTimestampId("blk-twin"),
        type: "twin_assistant",
        properties: { entityTitle },
      },
    ],
  },

  // ---------------------------------------------------------------------------
  // 4. RevOps (5 Canvases)
  // ---------------------------------------------------------------------------
  {
    id: "revops_revenue_architecture",
    name: "Revenue Architecture Canvas",
    description: "Full-funnel revenue lifecycle architecture from marketing lead ingestion to ASC 606 revenue recognition.",
    icon: TrendingUp,
    domain: "revops",
    category: "domain",
    createBlocks: (_records, entityTitle) => [
      {
        id: makeTimestampId("blk-head"),
        type: "heading",
        content: `${entityTitle} · Revenue Systems Architecture`,
        properties: {},
      },
      {
        id: makeTimestampId("blk-kpi"),
        type: "kpi_strip",
        properties: {
          kpis: [
            { label: "Funnel Conversion", value: "—", trend: "unbound", status: "unbound", metricKey: "revops.funnel_rate" },
            { label: "Cycle Velocity", value: "—", trend: "unbound", status: "unbound", metricKey: "revops.cycle_time" },
            { label: "Data Integrity", value: "—", trend: "unbound", status: "unbound", metricKey: "revops.data_integrity" },
          ],
        },
      },
      {
        id: makeTimestampId("blk-twin"),
        type: "twin_assistant",
        properties: { entityTitle },
      },
    ],
  },
  {
    id: "revops_sales_marketing_funnel",
    name: "Sales & Marketing Funnel Canvas",
    description: "Funnel stage leakage diagnosis tracking MQL -> SQL -> Opportunity -> Closed Won conversion rates.",
    icon: Filter,
    domain: "revops",
    category: "domain",
    createBlocks: (_records, entityTitle) => [
      {
        id: makeTimestampId("blk-head"),
        type: "heading",
        content: `${entityTitle} · Funnel Conversion & Leakage Analysis`,
        properties: {},
      },
      {
        id: makeTimestampId("blk-callout"),
        type: "callout",
        content: "Tracks drop-offs between marketing attribution and sales stage progression.",
        properties: { variant: "info" },
      },
      {
        id: makeTimestampId("blk-twin"),
        type: "twin_assistant",
        properties: { entityTitle },
      },
    ],
  },
  {
    id: "revops_quota_capacity",
    name: "Quota & Capacity Planning Canvas",
    description: "Headcount ramp, quota allocation modeling, and territory coverage simulation.",
    icon: PieChart,
    domain: "revops",
    category: "domain",
    createBlocks: (_records, entityTitle) => [
      {
        id: makeTimestampId("blk-head"),
        type: "heading",
        content: `${entityTitle} · Quota & Rep Capacity Modeling`,
        properties: {},
      },
      {
        id: makeTimestampId("blk-check-1"),
        type: "checklist",
        content: "Simulate 2026 quota distribution across AE bands",
        properties: { completed: false },
      },
      {
        id: makeTimestampId("blk-twin"),
        type: "twin_assistant",
        properties: { entityTitle },
      },
    ],
  },
  {
    id: "revops_territory_design",
    name: "Territory Design Canvas",
    description: "Geographic and industry vertical account territory balancing frame.",
    icon: LayoutGrid,
    domain: "revops",
    category: "domain",
    createBlocks: (_records, entityTitle) => [
      {
        id: makeTimestampId("blk-head"),
        type: "heading",
        content: `${entityTitle} · Territory Rebalancing`,
        properties: {},
      },
      {
        id: makeTimestampId("blk-table"),
        type: "table",
        properties: { title: "Territory Allocation Table" },
        dataBinding: { resourceType: "crm.territory", liveSync: true },
      },
    ],
  },
  {
    id: "revops_attribution_lineage",
    name: "Attribution Lineage Canvas",
    description: "Multi-touch marketing touchpoint lineage tracing first touch, lead creation, and closed pipeline.",
    icon: Network,
    domain: "revops",
    category: "domain",
    createBlocks: (_records, entityTitle) => [
      {
        id: makeTimestampId("blk-head"),
        type: "heading",
        content: `${entityTitle} · Multi-Touch Attribution Lineage`,
        properties: {},
      },
      {
        id: makeTimestampId("blk-twin"),
        type: "twin_assistant",
        properties: { entityTitle },
      },
    ],
  },

  // ---------------------------------------------------------------------------
  // 5. Marketing (5 Canvases)
  // ---------------------------------------------------------------------------
  {
    id: "marketing_campaign_command",
    name: "Campaign Launch Command Canvas",
    description: "Cross-channel campaign command center orchestrating creative, budgets, ad channels, and conversion goals.",
    icon: Target,
    domain: "marketing",
    category: "domain",
    createBlocks: (_records, entityTitle) => [
      {
        id: makeTimestampId("blk-head"),
        type: "heading",
        content: `${entityTitle} · Campaign Launch Command`,
        properties: {},
      },
      {
        id: makeTimestampId("blk-kpi"),
        type: "kpi_strip",
        properties: {
          kpis: [
            { label: "Target CAC", value: "—", trend: "unbound", status: "unbound", metricKey: "mktg.cac" },
            { label: "Inbound Leads", value: "—", trend: "unbound", status: "unbound", metricKey: "mktg.leads" },
            { label: "ROAS", value: "—", trend: "unbound", status: "unbound", metricKey: "mktg.roas" },
          ],
        },
      },
      {
        id: makeTimestampId("blk-twin"),
        type: "twin_assistant",
        properties: { entityTitle },
      },
    ],
  },
  {
    id: "marketing_audience_persona",
    name: "Audience Persona & Segment Canvas",
    description: "ICP persona definitions, job-to-be-done pains, and industry segment qualifiers.",
    icon: Users,
    domain: "marketing",
    category: "domain",
    createBlocks: (_records, entityTitle) => [
      {
        id: makeTimestampId("blk-head"),
        type: "heading",
        content: `${entityTitle} · ICP Persona Mapping`,
        properties: {},
      },
      {
        id: makeTimestampId("blk-callout"),
        type: "callout",
        content: "Defines buying committee personas: VP RevOps, Head of CS, Lead Architect.",
        properties: { variant: "info" },
      },
    ],
  },
  {
    id: "marketing_content_funnel",
    name: "Content Funnel Mapping Canvas",
    description: "Mapping of top-of-funnel thought leadership, middle-of-funnel whitepapers, and bottom-of-funnel case studies.",
    icon: Filter,
    domain: "marketing",
    category: "domain",
    createBlocks: (_records, entityTitle) => [
      {
        id: makeTimestampId("blk-head"),
        type: "heading",
        content: `${entityTitle} · Content Funnel Map`,
        properties: {},
      },
      {
        id: makeTimestampId("blk-twin"),
        type: "twin_assistant",
        properties: { entityTitle },
      },
    ],
  },
  {
    id: "marketing_demand_gen",
    name: "Demand Generation Canvas",
    description: "Paid acquisition and outbound pipeline modeling workspace.",
    icon: TrendingUp,
    domain: "marketing",
    category: "domain",
    createBlocks: (_records, entityTitle) => [
      {
        id: makeTimestampId("blk-head"),
        type: "heading",
        content: `${entityTitle} · Demand Gen Strategy`,
        properties: {},
      },
      {
        id: makeTimestampId("blk-twin"),
        type: "twin_assistant",
        properties: { entityTitle },
      },
    ],
  },
  {
    id: "marketing_brand_architecture",
    name: "Brand Architecture Canvas",
    description: "Brand identity, messaging pillars, visual design tokens, and domain door positioning.",
    icon: Building2,
    domain: "marketing",
    category: "domain",
    createBlocks: (_records, entityTitle) => [
      {
        id: makeTimestampId("blk-head"),
        type: "heading",
        content: `${entityTitle} · Brand Architecture & Guidelines`,
        properties: {},
      },
      {
        id: makeTimestampId("blk-callout"),
        type: "callout",
        content: "Spine InnovTech is parent company; SpineWorkspace is the single product brand.",
        properties: { variant: "tip" },
      },
    ],
  },

  // ---------------------------------------------------------------------------
  // 6. Content (5 Canvases)
  // ---------------------------------------------------------------------------
  {
    id: "content_editorial_calendar",
    name: "Editorial Board & Content Calendar Canvas",
    description: "Publishing schedule, editorial review gates, content assignments, and production backlog.",
    icon: Calendar,
    domain: "content",
    category: "domain",
    createBlocks: (_records, entityTitle) => [
      {
        id: makeTimestampId("blk-head"),
        type: "heading",
        content: `${entityTitle} · Editorial Calendar & Production`,
        properties: {},
      },
      {
        id: makeTimestampId("blk-check-1"),
        type: "checklist",
        content: "Draft article: The Death of the Connector — Capability-First Future",
        properties: { completed: true },
      },
      {
        id: makeTimestampId("blk-twin"),
        type: "twin_assistant",
        properties: { entityTitle },
      },
    ],
  },
  {
    id: "content_topic_cluster",
    name: "Content Topic Cluster Canvas",
    description: "SEO pillar and cluster page relationship graph for authority building.",
    icon: Layers,
    domain: "content",
    category: "domain",
    createBlocks: (_records, entityTitle) => [
      {
        id: makeTimestampId("blk-head"),
        type: "heading",
        content: `${entityTitle} · SEO Pillar & Topic Clusters`,
        properties: {},
      },
      {
        id: makeTimestampId("blk-twin"),
        type: "twin_assistant",
        properties: { entityTitle },
      },
    ],
  },
  {
    id: "content_brand_voice",
    name: "Brand Voice & Messaging Canvas",
    description: "Tone, voice rubric, disallowed clichés, and copy testing framework.",
    icon: Sparkles,
    domain: "content",
    category: "domain",
    createBlocks: (_records, entityTitle) => [
      {
        id: makeTimestampId("blk-head"),
        type: "heading",
        content: `${entityTitle} · Voice & Prose Guidelines`,
        properties: {},
      },
      {
        id: makeTimestampId("blk-callout"),
        type: "callout",
        content: "Voice: Direct, technical, clear. Never use hyperbole or empty marketing buzzwords.",
        properties: { variant: "info" },
      },
    ],
  },
  {
    id: "content_repurposing_distribution",
    name: "Repurposing & Distribution Canvas",
    description: "1-to-many content derivative engine: long-form -> LinkedIn -> newsletter -> docs.",
    icon: Workflow,
    domain: "content",
    category: "domain",
    createBlocks: (_records, entityTitle) => [
      {
        id: makeTimestampId("blk-head"),
        type: "heading",
        content: `${entityTitle} · Content Repurposing Pipeline`,
        properties: {},
      },
      {
        id: makeTimestampId("blk-twin"),
        type: "twin_assistant",
        properties: { entityTitle },
      },
    ],
  },
  {
    id: "content_performance",
    name: "Content Performance Canvas",
    description: "Readership, engagement depth, conversion attribution, and SEO ranking tracker.",
    icon: BarChart3,
    domain: "content",
    category: "domain",
    createBlocks: (_records, entityTitle) => [
      {
        id: makeTimestampId("blk-head"),
        type: "heading",
        content: `${entityTitle} · Content Analytics & Readership`,
        properties: {},
      },
      {
        id: makeTimestampId("blk-kpi"),
        type: "kpi_strip",
        properties: {
          kpis: [
            { label: "Unique Readers", value: "—", trend: "unbound", status: "unbound", metricKey: "content.readers" },
            { label: "Avg Read Time", value: "—", trend: "unbound", status: "unbound", metricKey: "content.read_time" },
            { label: "Assisted Pipeline", value: "—", trend: "unbound", status: "unbound", metricKey: "content.pipeline" },
          ],
        },
      },
    ],
  },

  // ---------------------------------------------------------------------------
  // 7. Services (5 Canvases)
  // ---------------------------------------------------------------------------
  {
    id: "services_engagement_delivery",
    name: "Engagement Delivery Canvas",
    description: "Client engagement roadmap, burn tracking, milestone checkpoints, and status reports.",
    icon: Briefcase,
    domain: "service",
    category: "domain",
    createBlocks: (_records, entityTitle) => [
      {
        id: makeTimestampId("blk-head"),
        type: "heading",
        content: `${entityTitle} · Engagement Delivery Workspace`,
        properties: {},
      },
      {
        id: makeTimestampId("blk-check-1"),
        type: "checklist",
        content: "Phase 1: Architecture Blueprint Sign-off",
        properties: { completed: true },
      },
      {
        id: makeTimestampId("blk-twin"),
        type: "twin_assistant",
        properties: { entityTitle },
      },
    ],
  },
  {
    id: "services_sow_scope",
    name: "Statement of Work (SOW) Scope Canvas",
    description: "Deliverables matrix, out-of-scope boundaries, change order triggers, and fee schedules.",
    icon: FileText,
    domain: "service",
    category: "domain",
    createBlocks: (_records, entityTitle) => [
      {
        id: makeTimestampId("blk-head"),
        type: "heading",
        content: `${entityTitle} · SOW Scope & Deliverables Matrix`,
        properties: {},
      },
      {
        id: makeTimestampId("blk-doc"),
        type: "document_vault",
        properties: { title: "Signed Statement of Work" },
      },
    ],
  },
  {
    id: "services_milestone_burn",
    name: "Project Milestone & Burn Canvas",
    description: "Hour burn rate vs milestone delivery pacing with budget alert thresholds.",
    icon: Milestone,
    domain: "service",
    category: "domain",
    createBlocks: (_records, entityTitle) => [
      {
        id: makeTimestampId("blk-head"),
        type: "heading",
        content: `${entityTitle} · Budget Burn & Milestone Pacing`,
        properties: {},
      },
      {
        id: makeTimestampId("blk-kpi"),
        type: "kpi_strip",
        properties: {
          kpis: [
            { label: "Hours Delivered", value: "—", trend: "unbound", status: "unbound", metricKey: "services.hours" },
            { label: "Budget Consumed", value: "—", trend: "unbound", status: "unbound", metricKey: "services.budget" },
            { label: "Burn Velocity", value: "—", trend: "unbound", status: "unbound", metricKey: "services.velocity" },
          ],
        },
      },
    ],
  },
  {
    id: "services_resource_allocation",
    name: "Resource Allocation Canvas",
    description: "Consultant staffing matrix, billable utilization, and skills availability.",
    icon: Users,
    domain: "service",
    category: "domain",
    createBlocks: (_records, entityTitle) => [
      {
        id: makeTimestampId("blk-head"),
        type: "heading",
        content: `${entityTitle} · Staffing & Utilization Matrix`,
        properties: {},
      },
      {
        id: makeTimestampId("blk-twin"),
        type: "twin_assistant",
        properties: { entityTitle },
      },
    ],
  },
  {
    id: "services_onboarding_handover",
    name: "Client Onboarding Handover Canvas",
    description: "Post-implementation handover checklist to long-term CSM and Support teams.",
    icon: CheckCircle2,
    domain: "service",
    category: "domain",
    createBlocks: (_records, entityTitle) => [
      {
        id: makeTimestampId("blk-head"),
        type: "heading",
        content: `${entityTitle} · Handover to Customer Success`,
        properties: {},
      },
      {
        id: makeTimestampId("blk-check-1"),
        type: "checklist",
        content: "Knowledge transfer session completed with client admin",
        properties: { completed: false },
      },
    ],
  },

  // ---------------------------------------------------------------------------
  // 8. Support (5 Canvases)
  // ---------------------------------------------------------------------------
  {
    id: "support_escalation_war_room",
    name: "Support Escalation War Room Canvas",
    description: "High-priority ticket escalation workspace coordinating tier 3 support and engineering.",
    icon: AlertCircle,
    domain: "support",
    category: "domain",
    createBlocks: (_records, entityTitle) => [
      {
        id: makeTimestampId("blk-head"),
        type: "heading",
        content: `${entityTitle} · Support Escalation Command`,
        properties: {},
      },
      {
        id: makeTimestampId("blk-callout"),
        type: "callout",
        content: "Escalated customer support war room for P0/P1 incidents.",
        properties: { variant: "alert" },
      },
      {
        id: makeTimestampId("blk-table"),
        type: "table",
        properties: { title: "Open Support Tickets" },
        dataBinding: { resourceType: "support.ticket", liveSync: true },
      },
    ],
  },
  {
    id: "support_ticket_cluster",
    name: "Ticket Cluster & Deflection Canvas",
    description: "Semantic clustering of incoming inquiries to identify systemic product confusion.",
    icon: Layers,
    domain: "support",
    category: "domain",
    createBlocks: (_records, entityTitle) => [
      {
        id: makeTimestampId("blk-head"),
        type: "heading",
        content: `${entityTitle} · Semantic Ticket Clusters`,
        properties: {},
      },
      {
        id: makeTimestampId("blk-twin"),
        type: "twin_assistant",
        properties: { entityTitle },
      },
    ],
  },
  {
    id: "support_csat_sentiment",
    name: "CSAT & Sentiment Trend Canvas",
    description: "Post-resolution customer feedback trends, NPS distribution, and agent quality scoring.",
    icon: HeartPulse,
    domain: "support",
    category: "domain",
    createBlocks: (_records, entityTitle) => [
      {
        id: makeTimestampId("blk-head"),
        type: "heading",
        content: `${entityTitle} · CSAT & Customer Sentiment`,
        properties: {},
      },
      {
        id: makeTimestampId("blk-kpi"),
        type: "kpi_strip",
        properties: {
          kpis: [
            { label: "Overall CSAT", value: "—", trend: "unbound", status: "unbound", metricKey: "support.csat" },
            { label: "First Response Time", value: "—", trend: "unbound", status: "unbound", metricKey: "support.frt" },
            { label: "Resolution Rate", value: "—", trend: "unbound", status: "unbound", metricKey: "support.resolution_rate" },
          ],
        },
      },
    ],
  },
  {
    id: "support_root_cause",
    name: "Root Cause & Known Issue Canvas",
    description: "Repository of confirmed known issues, workarounds, and bug resolution tickets.",
    icon: Search,
    domain: "support",
    category: "domain",
    createBlocks: (_records, entityTitle) => [
      {
        id: makeTimestampId("blk-head"),
        type: "heading",
        content: `${entityTitle} · Known Issues & Bug Lineage`,
        properties: {},
      },
      {
        id: makeTimestampId("blk-twin"),
        type: "twin_assistant",
        properties: { entityTitle },
      },
    ],
  },
  {
    id: "support_knowledge_synthesis",
    name: "Knowledge Base Synthesis Canvas",
    description: "AI-assisted authoring of customer-facing troubleshooting guides from solved tickets.",
    icon: Brain,
    domain: "support",
    category: "domain",
    createBlocks: (_records, entityTitle) => [
      {
        id: makeTimestampId("blk-head"),
        type: "heading",
        content: `${entityTitle} · Knowledge Base Synthesis`,
        properties: {},
      },
      {
        id: makeTimestampId("blk-callout"),
        type: "callout",
        content: "Twin synthesizes resolution transcripts into structured help center articles.",
        properties: { variant: "tip" },
      },
    ],
  },

  // ---------------------------------------------------------------------------
  // 9. Product & Engineering (5 Canvases)
  // ---------------------------------------------------------------------------
  {
    id: "engineering_incident_room",
    name: "Engineering Command Canvas",
    description: "Operational incident triage workspace with latency/error KPIs, diagnostic actions, and remediation checklist.",
    icon: Activity,
    domain: "productengineering",
    category: "domain",
    createBlocks: (_records, entityTitle) => [
      {
        id: makeTimestampId("blk-eng-callout"),
        type: "callout",
        content: `${entityTitle} · Production Incident Command and telemetry diagnosis.`,
        properties: { variant: "alert" },
      },
      {
        id: makeTimestampId("blk-eng-kpi"),
        type: "kpi_strip",
        properties: {
          kpis: [
            { label: "P99 Latency", value: "—", trend: "unbound", status: "unbound", metricKey: "ops.latency_p99" },
            { label: "Error Rate", value: "—", trend: "unbound", status: "unbound", metricKey: "ops.error_rate" },
            { label: "MTTR", value: "—", trend: "unbound", status: "unbound", metricKey: "ops.mttr" },
          ],
        },
      },
      {
        id: makeTimestampId("blk-eng-action"),
        type: "action_button",
        content: "Execute Governed Traffic Reroute (Route B)",
        properties: {
          capabilityId: "ops.gateway.reroute",
          policyRef: "dec_emergency_reroute",
          riskClass: "critical",
        },
      },
      {
        id: makeTimestampId("blk-eng-check-1"),
        type: "checklist",
        content: "1. Drain affected edge worker instances in region us-east-1",
        properties: { completed: false },
      },
      {
        id: makeTimestampId("blk-eng-check-2"),
        type: "checklist",
        content: "2. Verify database connection pool capacity and health",
        properties: { completed: false },
      },
      {
        id: makeTimestampId("blk-eng-twin"),
        type: "twin_assistant",
        properties: { entityTitle },
      },
    ],
  },
  {
    id: "engineering_system_adr",
    name: "System Architecture & ADR Canvas",
    description: "Architectural decision record authoring, system boundary maps, and rule compliance tracking.",
    icon: FileCode,
    domain: "productengineering",
    category: "domain",
    createBlocks: (_records, entityTitle) => [
      {
        id: makeTimestampId("blk-head"),
        type: "heading",
        content: `${entityTitle} · Architectural Decision Record (ADR)`,
        properties: {},
      },
      {
        id: makeTimestampId("blk-callout"),
        type: "callout",
        content: "Status: Proposed / Approved. Invariants and boundary rules recorded in Spine.",
        properties: { variant: "info" },
      },
      {
        id: makeTimestampId("blk-twin"),
        type: "twin_assistant",
        properties: { entityTitle },
      },
    ],
  },
  {
    id: "engineering_roadmap_bet",
    name: "Product Roadmap & Bet Canvas",
    description: "Strategic product bets, feature specifications, and expected customer outcome metrics.",
    icon: Target,
    domain: "productengineering",
    category: "domain",
    createBlocks: (_records, entityTitle) => [
      {
        id: makeTimestampId("blk-head"),
        type: "heading",
        content: `${entityTitle} · Product Roadmap & High-Conviction Bets`,
        properties: {},
      },
      {
        id: makeTimestampId("blk-twin"),
        type: "twin_assistant",
        properties: { entityTitle },
      },
    ],
  },
  {
    id: "engineering_sprint_release",
    name: "Sprint & Release Delivery Canvas",
    description: "Active sprint burndown, PR review status, CI test results, and deployment rollout gates.",
    icon: Kanban,
    domain: "productengineering",
    category: "domain",
    createBlocks: (_records, entityTitle) => [
      {
        id: makeTimestampId("blk-head"),
        type: "heading",
        content: `${entityTitle} · Sprint Delivery & Release Health`,
        properties: {},
      },
      {
        id: makeTimestampId("blk-kpi"),
        type: "kpi_strip",
        properties: {
          kpis: [
            { label: "Sprint Velocity", value: "—", trend: "unbound", status: "unbound", metricKey: "eng.velocity" },
            { label: "Open PRs", value: "—", trend: "unbound", status: "unbound", metricKey: "eng.prs" },
            { label: "Build Success", value: "—", trend: "unbound", status: "unbound", metricKey: "eng.ci_success" },
          ],
        },
      },
    ],
  },
  {
    id: "engineering_incident_postmortem",
    name: "Incident Timeline & Postmortem Canvas",
    description: "Post-incident chronological timeline, root cause breakdown, and permanent action items.",
    icon: Clock,
    domain: "productengineering",
    category: "domain",
    createBlocks: (_records, entityTitle) => [
      {
        id: makeTimestampId("blk-head"),
        type: "heading",
        content: `${entityTitle} · Postmortem & Preventative Action Items`,
        properties: {},
      },
      {
        id: makeTimestampId("blk-twin"),
        type: "twin_assistant",
        properties: { entityTitle },
      },
    ],
  },

  // ---------------------------------------------------------------------------
  // 10. Finance (5 Canvases)
  // ---------------------------------------------------------------------------
  {
    id: "finance_order_to_cash",
    name: "Financial Account & Order-to-Cash Canvas",
    description: "Order-to-cash lifecycle tracking quote execution, invoice generation, payment processing, and ledger reconciliation.",
    icon: DollarSign,
    domain: "finance",
    category: "domain",
    createBlocks: (_records, entityTitle) => [
      {
        id: makeTimestampId("blk-head"),
        type: "heading",
        content: `${entityTitle} · Order-to-Cash Ledger Workspace`,
        properties: {},
      },
      {
        id: makeTimestampId("blk-table"),
        type: "table",
        properties: { title: "Invoices & Receivables" },
        dataBinding: { resourceType: "finance.invoice", liveSync: true },
      },
    ],
  },
  {
    id: "finance_revenue_waterfall",
    name: "Revenue & RevRec Waterfall Canvas",
    description: "ASC 606 revenue recognition schedules, deferred revenue amortization, and MRR waterfalls.",
    icon: TrendingUp,
    domain: "finance",
    category: "domain",
    createBlocks: (_records, entityTitle) => [
      {
        id: makeTimestampId("blk-head"),
        type: "heading",
        content: `${entityTitle} · ASC 606 Revenue Recognition Waterfall`,
        properties: {},
      },
      {
        id: makeTimestampId("blk-twin"),
        type: "twin_assistant",
        properties: { entityTitle },
      },
    ],
  },
  {
    id: "finance_invoice_triage",
    name: "Invoice & Collections Triage Canvas",
    description: "Aging receivables, payment failure triage, and automated dunning follow-ups.",
    icon: Receipt,
    domain: "finance",
    category: "domain",
    createBlocks: (_records, entityTitle) => [
      {
        id: makeTimestampId("blk-head"),
        type: "heading",
        content: `${entityTitle} · AR Collections & Aging Triage`,
        properties: {},
      },
      {
        id: makeTimestampId("blk-kpi"),
        type: "kpi_strip",
        properties: {
          kpis: [
            { label: "Outstanding AR", value: "—", trend: "unbound", status: "unbound", metricKey: "finance.ar_outstanding" },
            { label: "DSO (Days)", value: "—", trend: "unbound", status: "unbound", metricKey: "finance.dso" },
            { label: "Disputed Invoices", value: "—", trend: "unbound", status: "unbound", metricKey: "finance.disputed" },
          ],
        },
      },
    ],
  },
  {
    id: "finance_runway_scenario",
    name: "FP&A Runway & Scenario Canvas",
    description: "Cash burn projections, runway scenario modeling (base vs bull vs bear), and capital expenditure budgets.",
    icon: PieChart,
    domain: "finance",
    category: "domain",
    createBlocks: (_records, entityTitle) => [
      {
        id: makeTimestampId("blk-head"),
        type: "heading",
        content: `${entityTitle} · FP&A Cash Runway & Scenarios`,
        properties: {},
      },
      {
        id: makeTimestampId("blk-twin"),
        type: "twin_assistant",
        properties: { entityTitle },
      },
    ],
  },
  {
    id: "finance_month_end_close",
    name: "Month-End Close Dependency Canvas",
    description: "Sequential accounting close checklist, bank reconciliation gates, and audit package exports.",
    icon: Calendar,
    domain: "finance",
    category: "domain",
    createBlocks: (_records, entityTitle) => [
      {
        id: makeTimestampId("blk-head"),
        type: "heading",
        content: `${entityTitle} · Month-End Close Checklist`,
        properties: {},
      },
      {
        id: makeTimestampId("blk-check-1"),
        type: "checklist",
        content: "Bank and Stripe settlement account reconciliation",
        properties: { completed: true },
      },
    ],
  },

  // ---------------------------------------------------------------------------
  // 11. Human Resources (5 Canvases)
  // ---------------------------------------------------------------------------
  {
    id: "hr_workforce_headcount",
    name: "Workforce & Headcount Canvas",
    description: "Approved hiring plan, headcount capacity, department budget burn, and attrition risk monitoring.",
    icon: Users,
    domain: "humanresources",
    category: "domain",
    createBlocks: (_records, entityTitle) => [
      {
        id: makeTimestampId("blk-head"),
        type: "heading",
        content: `${entityTitle} · Workforce & Headcount Plan`,
        properties: {},
      },
      {
        id: makeTimestampId("blk-kpi"),
        type: "kpi_strip",
        properties: {
          kpis: [
            { label: "Active Headcount", value: "—", trend: "unbound", status: "unbound", metricKey: "hr.headcount" },
            { label: "Open Requisitions", value: "—", trend: "unbound", status: "unbound", metricKey: "hr.open_reqs" },
            { label: "Attrition Risk", value: "—", trend: "unbound", status: "unbound", metricKey: "hr.attrition" },
          ],
        },
      },
    ],
  },
  {
    id: "hr_recruitment_funnel",
    name: "Recruitment Funnel & Rubric Canvas",
    description: "Applicant pipeline, interview stage progression, structured scorecards, and offer approval gates.",
    icon: Filter,
    domain: "humanresources",
    category: "domain",
    createBlocks: (_records, entityTitle) => [
      {
        id: makeTimestampId("blk-head"),
        type: "heading",
        content: `${entityTitle} · Recruitment Funnel & Rubrics`,
        properties: {},
      },
      {
        id: makeTimestampId("blk-twin"),
        type: "twin_assistant",
        properties: { entityTitle },
      },
    ],
  },
  {
    id: "hr_employee_lifecycle",
    name: "Employee 30/60/90 Lifecycle Canvas",
    description: "New hire onboarding milestones, equipment provisioning, orientation roadmaps, and probation reviews.",
    icon: CheckSquare,
    domain: "humanresources",
    category: "domain",
    createBlocks: (_records, entityTitle) => [
      {
        id: makeTimestampId("blk-head"),
        type: "heading",
        content: `${entityTitle} · Employee 30/60/90 Day Milestones`,
        properties: {},
      },
      {
        id: makeTimestampId("blk-check-1"),
        type: "checklist",
        content: "Day 1: Security keys, One Access identity, and workspace invite",
        properties: { completed: true },
      },
    ],
  },
  {
    id: "hr_performance_calibration",
    name: "Performance & Calibration Canvas",
    description: "Bi-annual review cycle calibration, 9-box talent matrix, and compensation band reviews.",
    icon: Sliders,
    domain: "humanresources",
    category: "domain",
    createBlocks: (_records, entityTitle) => [
      {
        id: makeTimestampId("blk-head"),
        type: "heading",
        content: `${entityTitle} · Performance Review & Calibration`,
        properties: {},
      },
      {
        id: makeTimestampId("blk-twin"),
        type: "twin_assistant",
        properties: { entityTitle },
      },
    ],
  },
  {
    id: "hr_org_design",
    name: "Organization Design Canvas",
    description: "Team organizational hierarchy, span of control modeling, and cross-functional pod structures.",
    icon: Network,
    domain: "humanresources",
    category: "domain",
    createBlocks: (_records, entityTitle) => [
      {
        id: makeTimestampId("blk-head"),
        type: "heading",
        content: `${entityTitle} · Organization Design & Pods`,
        properties: {},
      },
      {
        id: makeTimestampId("blk-twin"),
        type: "twin_assistant",
        properties: { entityTitle },
      },
    ],
  },

  // ---------------------------------------------------------------------------
  // 12. Legal & Compliance (5 Canvases)
  // ---------------------------------------------------------------------------
  {
    id: "legal_contract_redline",
    name: "Contract Redline & Fallback Canvas",
    description: "Standard terms vs customer redlines, pre-approved fallback clause library, and risk classifications.",
    icon: FileText,
    domain: "legal",
    category: "domain",
    createBlocks: (_records, entityTitle) => [
      {
        id: makeTimestampId("blk-head"),
        type: "heading",
        content: `${entityTitle} · Contract Redline & Negotiation`,
        properties: {},
      },
      {
        id: makeTimestampId("blk-callout"),
        type: "callout",
        content: "Clause 14 (Indemnity) and Clause 19 (Data Sovereignty) approved under standard fallback terms.",
        properties: { variant: "tip" },
      },
      {
        id: makeTimestampId("blk-doc"),
        type: "document_vault",
        properties: { title: "Draft Redline Contract PDF" },
      },
    ],
  },
  {
    id: "legal_compliance_framework",
    name: "Compliance Framework Mapping Canvas",
    description: "SOC2 Type II, ISO 27001, and GDPR security control matrices with automated evidence collection.",
    icon: ShieldCheck,
    domain: "legal",
    category: "domain",
    createBlocks: (_records, entityTitle) => [
      {
        id: makeTimestampId("blk-head"),
        type: "heading",
        content: `${entityTitle} · Security & Compliance Controls`,
        properties: {},
      },
      {
        id: makeTimestampId("blk-check-1"),
        type: "checklist",
        content: "CC6.1: Logical access controls enforced via One Access",
        properties: { completed: true },
      },
      {
        id: makeTimestampId("blk-check-2"),
        type: "checklist",
        content: "CC6.8: Zero unannotated direct SQL writes to edge projections",
        properties: { completed: true },
      },
    ],
  },
  {
    id: "legal_obligation_lineage",
    name: "Account Obligation & SLA Lineage Canvas",
    description: "Contractual commitments, SLA uptime guarantees, audit rights, and insurance obligations per account.",
    icon: Scale,
    domain: "legal",
    category: "domain",
    createBlocks: (_records, entityTitle) => [
      {
        id: makeTimestampId("blk-head"),
        type: "heading",
        content: `${entityTitle} · Contractual Obligation Lineage`,
        properties: {},
      },
      {
        id: makeTimestampId("blk-twin"),
        type: "twin_assistant",
        properties: { entityTitle },
      },
    ],
  },
  {
    id: "legal_matter_strategy",
    name: "Legal Matter Strategy Canvas",
    description: "Litigation, trademark, and corporate governance matter management.",
    icon: Briefcase,
    domain: "legal",
    category: "domain",
    createBlocks: (_records, entityTitle) => [
      {
        id: makeTimestampId("blk-head"),
        type: "heading",
        content: `${entityTitle} · Legal Matter Strategy`,
        properties: {},
      },
      {
        id: makeTimestampId("blk-twin"),
        type: "twin_assistant",
        properties: { entityTitle },
      },
    ],
  },
  {
    id: "legal_regulatory_privacy",
    name: "Regulatory & Privacy Risk Canvas",
    description: "Data privacy impact assessments (DPIA), cross-border transfer assessments, and vendor DPA tracking.",
    icon: Lock,
    domain: "legal",
    category: "domain",
    createBlocks: (_records, entityTitle) => [
      {
        id: makeTimestampId("blk-head"),
        type: "heading",
        content: `${entityTitle} · Privacy & Regulatory Risk`,
        properties: {},
      },
      {
        id: makeTimestampId("blk-twin"),
        type: "twin_assistant",
        properties: { entityTitle },
      },
    ],
  },

  // ---------------------------------------------------------------------------
  // 13. Founder & Business Ops (5 Canvases)
  // ---------------------------------------------------------------------------
  {
    id: "founder_executive_command",
    name: "Executive Command Canvas",
    description: "Company-wide operational truth synthesizing cross-department health, revenue runway, and critical blockers.",
    icon: Target,
    domain: "founderops",
    category: "domain",
    createBlocks: (_records, entityTitle) => [
      {
        id: makeTimestampId("blk-head"),
        type: "heading",
        content: `${entityTitle} · Executive Command Center`,
        properties: {},
      },
      {
        id: makeTimestampId("blk-kpi"),
        type: "kpi_strip",
        properties: {
          kpis: [
            { label: "Company ARR", value: "—", trend: "unbound", status: "unbound", metricKey: "founder.arr" },
            { label: "Cash Runway", value: "—", trend: "unbound", status: "unbound", metricKey: "founder.runway" },
            { label: "Customer Health", value: "—", trend: "unbound", status: "unbound", metricKey: "founder.health" },
          ],
        },
      },
      {
        id: makeTimestampId("blk-callout"),
        type: "callout",
        content: "Authoritative executive overview grounded in live Neon business department tables and edge projections.",
        properties: { variant: "tip" },
      },
      {
        id: makeTimestampId("blk-twin"),
        type: "twin_assistant",
        properties: { entityTitle },
      },
    ],
  },
  {
    id: "founder_strategy_okr",
    name: "Company Strategy & OKR Canvas",
    description: "Company OKR alignment matrix cascading executive priorities to department execution pods.",
    icon: Target,
    domain: "founderops",
    category: "domain",
    createBlocks: (_records, entityTitle) => [
      {
        id: makeTimestampId("blk-head"),
        type: "heading",
        content: `${entityTitle} · Company OKR Cascade`,
        properties: {},
      },
      {
        id: makeTimestampId("blk-twin"),
        type: "twin_assistant",
        properties: { entityTitle },
      },
    ],
  },
  {
    id: "founder_process_dependency",
    name: "Cross-Department Process & Dependency Canvas",
    description: "Mapping of cross-functional workflows and dependencies across Sales, Engineering, CS, and Finance.",
    icon: Workflow,
    domain: "founderops",
    category: "domain",
    createBlocks: (_records, entityTitle) => [
      {
        id: makeTimestampId("blk-head"),
        type: "heading",
        content: `${entityTitle} · Cross-Department Dependencies`,
        properties: {},
      },
      {
        id: makeTimestampId("blk-twin"),
        type: "twin_assistant",
        properties: { entityTitle },
      },
    ],
  },
  {
    id: "founder_board_narrative",
    name: "Board & Investor Narrative Canvas",
    description: "Board update assembly workspace synthesizing ARR trajectory, gross margin, customer proof, and risks.",
    icon: FileText,
    domain: "founderops",
    category: "domain",
    createBlocks: (_records, entityTitle) => [
      {
        id: makeTimestampId("blk-head"),
        type: "heading",
        content: `${entityTitle} · Board & Investor Narrative`,
        properties: {},
      },
      {
        id: makeTimestampId("blk-callout"),
        type: "callout",
        content: "Quarterly shareholder update backed by immutable Spine operational verification receipts.",
        properties: { variant: "info" },
      },
      {
        id: makeTimestampId("blk-twin"),
        type: "twin_assistant",
        properties: { entityTitle },
      },
    ],
  },
  {
    id: "founder_enterprise_risk",
    name: "Enterprise Risk & Scenario Canvas",
    description: "Comprehensive corporate risk register evaluating macro, competitive, and regulatory scenarios.",
    icon: ShieldAlert,
    domain: "founderops",
    category: "domain",
    createBlocks: (_records, entityTitle) => [
      {
        id: makeTimestampId("blk-head"),
        type: "heading",
        content: `${entityTitle} · Enterprise Risk Register`,
        properties: {},
      },
      {
        id: makeTimestampId("blk-twin"),
        type: "twin_assistant",
        properties: { entityTitle },
      },
    ],
  },
];

// Combine all 12 Shared + 65 Dedicated Domain Canvases = 77 Master Blueprints
export const ALL_WORKBENCH_TEMPLATES: WorkbenchTemplate[] = [
  ...SHARED_CROSS_DOMAIN_CANVASES,
  ...DOMAIN_DEDICATED_CANVASES,
];
