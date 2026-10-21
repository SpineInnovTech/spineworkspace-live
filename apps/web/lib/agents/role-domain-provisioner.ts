/**
 * SpineWorkspace Role × Domain Provisioning Engine
 *
 * Implements the canonical Role × Domain Provisioning Matrix linking the
 * authenticated human session (useDepartment, useAuthenticatedUser) to their
 * personal AI Twin, specialized domain fleet, skills, and pre-wired execution DAGs.
 *
 * Core Governance Invariants:
 * 1. Universally provisions all 7 Core System Agents (Triage Bot, Silent Twin, Hermes,
 *    Governed Executor, Discovery Agent, Schema Synthesizer, Adaptive Autotuner).
 * 2. Strict Zero Cross-Department Leakage: Domain specialists, skill subsets, and
 *    business workflow DAGs are strictly filtered by normalized domain.
 * 3. Golden Rule: AI proposes, human approves. Consequential workflow steps require
 *    an explicit human signoff gate (requiresApproval: true).
 * 4. Pair Continuity: Workflows carry durable work_id through execution.
 */

import type { AgentDefinition } from "./agent-registry";
import {
  CORE_SYSTEM_AGENTS,
  DOMAIN_SPECIALIZED_AGENTS,
} from "./agent-registry";

// ─── TYPES & INTERFACES ──────────────────────────────────────────────────────────

export interface WorkflowDagStep {
  id: string;
  name: string;
  description: string;
  role: string;
  tool?: string;
  tools?: string[];
  requiresApproval: boolean;
  approvalBoundary?: "human_signoff" | "peer_review" | "automated_governance" | "none";
  dependsOn?: string[];
  status?: "pending" | "running" | "completed" | "failed" | "waiting_approval";
}

export interface WorkflowDagDefinition {
  id: string;
  name: string;
  domain: string;
  description: string;
  trigger?: string;
  targetRole?: string | string[];
  steps: WorkflowDagStep[];
  estimatedDurationMs?: number;
}

export interface RoleDomainTriad {
  role: string;
  domain: string;
  agents: {
    core: AgentDefinition[];
    domainSpecialists: AgentDefinition[];
    primaryTwin?: AgentDefinition;
  };
  skills: {
    packs: string[];
    mcpTools: string[];
  };
  workflows: WorkflowDagDefinition[];
}

// ─── DEDICATED DOMAIN SPECIALISTS (PROMPT R4 SPECIFIERS) ──────────────────────────

/**
 * Specialized Subagent: Renewal Forecaster for CS / Account Success
 */
export const RENEWAL_FORECASTER_AGENT: AgentDefinition = {
  id: "renewal-forecaster",
  name: "Renewal Forecaster",
  role: "Churn Prevention & Renewal Forecasting Specialist",
  category: "specialized-subagent",
  domain: "account-success",
  description:
    "Forecasts renewal probability, identifies early churn risk indicators, and generates retention game plans.",
  systemPrompt:
    "You are the Renewal Forecaster. You evaluate customer health signals, usage telemetry, and contractual renewal timelines to forecast churn risk and propose retention interventions.",
  status: "active",
  autonomyLevel: "supervised",
  routeProfile: "reasoning-deep",
  memoryAccess: ["org_memory", "spine_graph", "signals"],
  iconName: "TrendingUp",
  continuityRequirement: { minMemories: 2, minSignals: 1, requireCreamy: false },
  capabilities: [
    {
      id: "forecast_churn_risk",
      name: "Churn Risk Forecasting",
      description: "Computes retention probability scores from activity counters and license usage",
      riskLevel: "read",
    },
    {
      id: "retention_playbook_proposal",
      name: "Retention Playbook Proposal",
      description: "Proposes targeted commercial intervention plans for at-risk enterprise accounts",
      riskLevel: "low",
    },
  ],
  samplePrompts: [
    "Forecast renewal risk for accounts up for renewal in next 90 days",
    "Identify leading churn indicators for accounts with declining weekly active users",
  ],
};

/**
 * Specialized Subagent: Deal Sentinel for Sales / SalesOps
 */
export const DEAL_SENTINEL_AGENT: AgentDefinition = {
  id: "deal-sentinel",
  name: "Deal Sentinel",
  role: "Pipeline Velocity & Deal Risk Specialist",
  category: "specialized-subagent",
  domain: "sales",
  description:
    "Monitors deal slippage, MEDDIC qualification gaps, and discount policy compliance in real time.",
  systemPrompt:
    "You are the Deal Sentinel. You audit pipeline opportunities against MEDDIC criteria, flag stage stalling, and ensure discount proposals conform to revops governance.",
  status: "active",
  autonomyLevel: "supervised",
  routeProfile: "reasoning-deep",
  memoryAccess: ["org_memory", "spine_graph", "signals"],
  iconName: "ShieldAlert",
  continuityRequirement: { minMemories: 2, minSignals: 1, requireCreamy: false },
  capabilities: [
    {
      id: "audit_deal_slippage",
      name: "Deal Slippage Audit",
      description: "Detects closing date push-outs and inactive buyer stakeholder risks",
      riskLevel: "read",
    },
    {
      id: "meddic_qualification_audit",
      name: "MEDDIC Qualification Audit",
      description: "Verifies Economic Buyer and Decision Criteria documentation before stage progression",
      riskLevel: "read",
    },
  ],
  samplePrompts: [
    "Audit all deals over $50k in Stage 3 lacking Economic Buyer identification",
    "Score pipeline slippage risk across closing opportunities for current quarter",
  ],
};

/**
 * Specialized Subagent: Bug Triage for Engineering / Product-Engineering
 */
export const BUG_TRIAGE_AGENT: AgentDefinition = {
  id: "bug-triage",
  name: "Bug Triage Specialist",
  role: "Defect Analysis & Flake Triage Specialist",
  category: "specialized-subagent",
  domain: "engineering",
  description:
    "Clusters incoming bug reports, isolates failing commits, checks DORA metrics, and verifies canary rollouts.",
  systemPrompt:
    "You are the Bug Triage Specialist. You analyze test flakes, error traces, and production telemetry to group related incidents, isolate root causes, and propose remediation tasks.",
  status: "active",
  autonomyLevel: "supervised",
  routeProfile: "reasoning-deep",
  memoryAccess: ["org_memory", "spine_graph", "signals"],
  iconName: "Bug",
  continuityRequirement: { minMemories: 1, minSignals: 1, requireCreamy: false },
  capabilities: [
    {
      id: "cluster_defect_reports",
      name: "Defect Report Clustering",
      description: "Groups stack traces and user issue reports by root cause signature",
      riskLevel: "read",
    },
    {
      id: "isolate_failing_commit",
      name: "Failing Commit Isolation",
      description: "Correlates deployment timestamps with error rate spikes to pinpoint regression commits",
      riskLevel: "read",
    },
  ],
  samplePrompts: [
    "Cluster crash reports from latest mobile app deployment by exception signature",
    "Identify commit introducing flaky test in e2e customer journey test suite",
  ],
};

// ─── CANONICAL 29 SEMANTIC MCP TOOLS REGISTRY ───────────────────────────────────

export const CANONICAL_29_MCP_TOOLS: readonly string[] = [
  "get_my_continuity",
  "get_active_context",
  "get_my_focus",
  "get_context",
  "get_changes",
  "get_related",
  "get_history",
  "get_commitments",
  "get_decisions",
  "get_permitted_memory",
  "get_relevant_knowledge",
  "ask_twin",
  "assign_twin",
  "get_prepared_work",
  "get_available_actions",
  "prepare_action",
  "get_action_plan",
  "approve_action",
  "store_in_spine",
  "get_goals",
  "get_kpis",
  "get_signals",
  "get_work",
  "get_evidence",
  "get_business_context",
  "get_context_continuity",
  "get_entity_detail",
  "get_change_impact",
  "get_impact_summary",
] as const;

// ─── DOMAIN NORMALIZATION MAPS ──────────────────────────────────────────────────

/**
 * Normalized internal domain identifiers.
 */
export type CanonicalDomain =
  | "founder"
  | "sales"
  | "cs"
  | "revops"
  | "engineering"
  | "support"
  | "marketing"
  | "finance"
  | "operations"
  | "humanresources"
  | "legal"
  | "personal"
  | "general";

/** Normalizes raw domain slugs and aliases into canonical domain keys */
const DOMAIN_ALIAS_MAP: Record<string, CanonicalDomain> = {
  // Sales
  sales: "sales",
  salesops: "sales",
  leads: "sales",
  "sales-rep": "sales",
  "sales-manager": "sales",
  sdr: "sales",
  bdr: "sales",

  // Customer Success
  cs: "cs",
  customersuccess: "cs",
  "customer-success": "cs",
  "account-success": "cs",
  "technical-account-success": "cs",
  "cs-manager": "cs",
  csm: "cs",

  // Product & Engineering
  engineering: "engineering",
  productengineering: "engineering",
  "product-engineering": "engineering",
  product: "engineering",
  devops: "engineering",
  engineer: "engineering",
  technology: "engineering",

  // Founder / Executive
  founder: "founder",
  founderops: "founder",
  executive: "founder",
  ceo: "founder",
  "business-intelligence": "founder",

  // RevOps
  revops: "revops",

  // Support & Service
  support: "support",
  service: "support",

  // Marketing & Content
  marketing: "marketing",
  content: "marketing",
  campaigns: "marketing",

  // Finance
  finance: "finance",
  "finance-revops": "finance",

  // Operations & BizOps
  operations: "operations",
  bizops: "operations",
  businessops: "operations",
  "business-operations": "operations",
  ops: "operations",
  "it-admin": "operations",
  it: "operations",
  procurement: "operations",

  // HR
  humanresources: "humanresources",
  hr: "humanresources",
  people: "humanresources",

  // Legal
  legal: "legal",
  compliance: "legal",

  // Personal
  personal: "personal",
};

/** Normalizes user roles into canonical domain keys */
const ROLE_TO_DOMAIN_MAP: Record<string, CanonicalDomain> = {
  "sales-rep": "sales",
  "sales-manager": "sales",
  sales: "sales",
  sdr: "sales",
  bdr: "sales",

  "cs-manager": "cs",
  "account-success": "cs",
  "technical-account-success": "cs",
  csm: "cs",

  engineering: "engineering",
  productengineering: "engineering",
  devops: "engineering",
  product: "engineering",

  founder: "founder",
  executive: "founder",
  ceo: "founder",

  revops: "revops",
  finance: "finance",
  support: "support",
  marketing: "marketing",
  operations: "operations",
  bizops: "operations",
  hr: "humanresources",
  humanresources: "humanresources",
  legal: "legal",
  personal: "personal",
};

// ─── DOMAIN SKILLS & MCP TOOLS MAPPING ──────────────────────────────────────────

const DOMAIN_SKILL_PACKS: Record<CanonicalDomain, string[]> = {
  founder: [
    "@spineworkspace/skill-pack-core",
    "@spineworkspace/skill-pack-auth",
    "@spineworkspace/skill-pack-full",
  ],
  sales: [
    "@spineworkspace/skill-pack-core",
    "@spineworkspace/skill-pack-auth",
    "@spineworkspace/skill-pack-canvas",
  ],
  cs: [
    "@spineworkspace/skill-pack-core",
    "@spineworkspace/skill-pack-auth",
    "@spineworkspace/skill-pack-canvas",
  ],
  revops: [
    "@spineworkspace/skill-pack-core",
    "@spineworkspace/skill-pack-auth",
  ],
  engineering: [
    "@spineworkspace/skill-pack-core",
    "@spineworkspace/skill-pack-mcp",
  ],
  support: [
    "@spineworkspace/skill-pack-core",
    "@spineworkspace/skill-pack-canvas",
  ],
  marketing: [
    "@spineworkspace/skill-pack-core",
    "@spineworkspace/skill-pack-canvas",
  ],
  finance: [
    "@spineworkspace/skill-pack-core",
    "@spineworkspace/skill-pack-auth",
  ],
  operations: [
    "@spineworkspace/skill-pack-core",
    "@spineworkspace/skill-pack-mcp",
  ],
  humanresources: [
    "@spineworkspace/skill-pack-core",
  ],
  legal: [
    "@spineworkspace/skill-pack-core",
    "@spineworkspace/skill-pack-auth",
  ],
  personal: [
    "@spineworkspace/skill-pack-core",
  ],
  general: [
    "@spineworkspace/skill-pack-core",
  ],
};

const DOMAIN_MCP_TOOLS: Record<CanonicalDomain, string[]> = {
  founder: [
    "get_my_continuity",
    "get_active_context",
    "get_my_focus",
    "get_goals",
    "get_kpis",
    "get_signals",
    "get_work",
    "get_evidence",
    "get_business_context",
    "get_impact_summary",
    "ask_twin",
    "assign_twin",
    "prepare_action",
    "approve_action",
  ],
  sales: [
    "get_my_continuity",
    "get_active_context",
    "get_business_context",
    "get_kpis",
    "get_signals",
    "get_entity_detail",
    "get_change_impact",
    "prepare_action",
    "approve_action",
    "get_action_plan",
    "store_in_spine",
    "ask_twin",
    "assign_twin",
    "get_work",
  ],
  cs: [
    "get_my_continuity",
    "get_active_context",
    "get_business_context",
    "get_kpis",
    "get_signals",
    "get_evidence",
    "get_entity_detail",
    "get_impact_summary",
    "get_change_impact",
    "prepare_action",
    "approve_action",
    "get_action_plan",
    "store_in_spine",
    "ask_twin",
    "assign_twin",
    "get_work",
  ],
  revops: [
    "get_my_continuity",
    "get_active_context",
    "get_business_context",
    "get_kpis",
    "get_signals",
    "get_entity_detail",
    "get_change_impact",
    "prepare_action",
    "approve_action",
    "get_action_plan",
    "ask_twin",
  ],
  engineering: [
    "get_my_continuity",
    "get_active_context",
    "get_changes",
    "get_signals",
    "get_evidence",
    "get_kpis",
    "get_change_impact",
    "prepare_action",
    "approve_action",
    "get_action_plan",
    "store_in_spine",
    "ask_twin",
    "assign_twin",
    "get_work",
  ],
  support: [
    "get_my_continuity",
    "get_active_context",
    "get_signals",
    "get_relevant_knowledge",
    "get_related",
    "get_entity_detail",
    "prepare_action",
    "approve_action",
    "ask_twin",
  ],
  marketing: [
    "get_my_continuity",
    "get_active_context",
    "get_signals",
    "get_kpis",
    "get_business_context",
    "prepare_action",
    "approve_action",
    "store_in_spine",
    "ask_twin",
  ],
  finance: [
    "get_my_continuity",
    "get_active_context",
    "get_business_context",
    "get_evidence",
    "get_kpis",
    "get_commitments",
    "prepare_action",
    "approve_action",
    "ask_twin",
  ],
  operations: [
    "get_my_continuity",
    "get_active_context",
    "get_signals",
    "get_changes",
    "get_evidence",
    "prepare_action",
    "approve_action",
    "store_in_spine",
    "ask_twin",
  ],
  humanresources: [
    "get_my_continuity",
    "get_active_context",
    "get_entity_detail",
    "get_goals",
    "get_commitments",
    "prepare_action",
    "approve_action",
    "ask_twin",
  ],
  legal: [
    "get_my_continuity",
    "get_active_context",
    "get_commitments",
    "get_decisions",
    "get_evidence",
    "get_relevant_knowledge",
    "prepare_action",
    "approve_action",
    "ask_twin",
  ],
  personal: [
    "get_my_continuity",
    "get_my_focus",
    "get_commitments",
    "get_decisions",
    "ask_twin",
    "assign_twin",
  ],
  general: [
    "get_my_continuity",
    "get_active_context",
    "get_my_focus",
    "ask_twin",
  ],
};

// ─── COMPREHENSIVE BUSINESS WORKFLOW DAG DEFINITIONS ────────────────────────────

export const BUSINESS_WORKFLOW_DAGS: Record<string, WorkflowDagDefinition> = {
  // ── 1. CUSTOMER SUCCESS (CS / ACCOUNT SUCCESS) ──────────────────────────────
  "qbr-generation": {
    id: "qbr-generation",
    name: "Quarterly Business Review (QBR) Generation",
    domain: "cs",
    description:
      "Automated aggregation of usage telemetry, KPI ROI calculation, executive deck drafting, human approval gate, and customer distribution.",
    trigger: "quarterly_scheduled_or_manual",
    targetRole: "cs-manager",
    estimatedDurationMs: 300000,
    steps: [
      {
        id: "data_aggregation",
        name: "Data Aggregation",
        description: "Aggregates customer usage telemetry, tickets, and engagement history from Spine",
        role: "account-success-twin",
        tool: "get_business_context",
        requiresApproval: false,
        dependsOn: [],
      },
      {
        id: "kpi_roi_calculation",
        name: "KPI ROI Calculation",
        description: "Computes realized business value, ROI metrics, and goal progression",
        role: "cs-twin",
        tool: "get_kpis",
        requiresApproval: false,
        dependsOn: ["data_aggregation"],
      },
      {
        id: "executive_deck_draft",
        name: "Executive Deck Draft",
        description: "Generates quarterly executive review presentation draft",
        role: "account-success-twin",
        tool: "prepare_action",
        requiresApproval: false,
        dependsOn: ["kpi_roi_calculation"],
      },
      {
        id: "review_and_approval",
        name: "Review & Approval",
        description: "Human account executive review and approval gate for executive presentation",
        role: "cs-manager",
        tool: "get_action_plan",
        requiresApproval: true,
        approvalBoundary: "human_signoff",
        dependsOn: ["executive_deck_draft"],
      },
      {
        id: "distribution",
        name: "Distribution",
        description: "Dispatches approved QBR deck to customer stakeholders and archives in Spine",
        role: "governed-executor",
        tool: "approve_action",
        requiresApproval: false,
        dependsOn: ["review_and_approval"],
      },
    ],
  },

  "red-account-triage": {
    id: "red-account-triage",
    name: "Red Account Churn Recovery & Triage",
    domain: "cs",
    description:
      "Rapid intervention for at-risk accounts: telemetry anomaly ingestion, churn risk scoring, root cause isolation, mitigation proposal, and human signoff.",
    trigger: "signal.anomaly.churn_risk",
    targetRole: "cs-manager",
    estimatedDurationMs: 180000,
    steps: [
      {
        id: "telemetry_signal_ingestion",
        name: "Telemetry Signal Ingestion",
        description: "Ingests anomalous drop in weekly active usage and support ticket escalation signals",
        role: "triage-bot",
        tool: "get_signals",
        requiresApproval: false,
        dependsOn: [],
      },
      {
        id: "churn_risk_scoring",
        name: "Churn Risk Scoring",
        description: "Calculates updated churn probability and revenue at risk using renewal forecasting model",
        role: "renewal-forecaster",
        tool: "get_active_context",
        requiresApproval: false,
        dependsOn: ["telemetry_signal_ingestion"],
      },
      {
        id: "root_cause_identification",
        name: "Root Cause Identification",
        description: "Performs OODA reasoning across recent release changes and open defects to isolate dissatisfaction causes",
        role: "cs-twin",
        tool: "get_change_impact",
        requiresApproval: false,
        dependsOn: ["churn_risk_scoring"],
      },
      {
        id: "mitigation_proposal",
        name: "Mitigation Proposal",
        description: "Drafts executive escalation plan and engineer-on-call intervention proposals",
        role: "account-success-twin",
        tool: "prepare_action",
        requiresApproval: false,
        dependsOn: ["root_cause_identification"],
      },
      {
        id: "human_signoff",
        name: "Human Signoff",
        description: "Customer Success Director approval of recovery commitments and SLA adjustments",
        role: "cs-manager",
        tool: "approve_action",
        requiresApproval: true,
        approvalBoundary: "human_signoff",
        dependsOn: ["mitigation_proposal"],
      },
    ],
  },

  "contract-renewal": {
    id: "contract-renewal",
    name: "Contract Renewal Intervention & Expansion",
    domain: "cs",
    description:
      "Telemetry audit of contract tier consumption, discount policy governance, renewal terms drafting, CPQ quote generation, and executive approval gate.",
    trigger: "contract.renewal_window_90d",
    targetRole: "cs-manager",
    estimatedDurationMs: 240000,
    steps: [
      {
        id: "usage_telemetry_audit",
        name: "Usage Telemetry Audit",
        description: "Audits contract tier consumption, seat allocation, and overage metrics across past 12 months",
        role: "renewal-forecaster",
        tool: "get_business_context",
        requiresApproval: false,
        dependsOn: [],
      },
      {
        id: "margin_discount_governance",
        name: "Margin & Discount Governance",
        description: "Validates proposal discounting against RevOps guardrails and minimum gross margin thresholds",
        role: "revops-twin",
        tool: "get_kpis",
        requiresApproval: false,
        dependsOn: ["usage_telemetry_audit"],
      },
      {
        id: "renewal_terms_drafting",
        name: "Renewal Terms Drafting",
        description: "Drafts multi-year contract schedule with tier adjustments and price indexation",
        role: "account-success-twin",
        tool: "prepare_action",
        requiresApproval: false,
        dependsOn: ["margin_discount_governance"],
      },
      {
        id: "cpq_plan_generation",
        name: "CPQ Plan Generation",
        description: "Generates executable order form and quote line items in canonical Spine store",
        role: "governed-executor",
        tool: "store_in_spine",
        requiresApproval: false,
        dependsOn: ["renewal_terms_drafting"],
      },
      {
        id: "approval_gate",
        name: "Approval Gate",
        description: "Executive finance and sales director signature gate before sending contract to customer",
        role: "sales-manager",
        tool: "approve_action",
        requiresApproval: true,
        approvalBoundary: "human_signoff",
        dependsOn: ["cpq_plan_generation"],
      },
    ],
  },

  "tech-architecture-review": {
    id: "tech-architecture-review",
    name: "Implementation & Technical Architecture Review",
    domain: "cs",
    description:
      "Technical account health audit: connector sync throughput, API rate limit headroom, and webhook delivery SLA analysis.",
    trigger: "technical_account_milestone",
    targetRole: "cs-manager",
    estimatedDurationMs: 150000,
    steps: [
      {
        id: "ingest_api_telemetry",
        name: "API & Webhook Telemetry Ingestion",
        description: "Audits enterprise tenant API failure codes and p99 webhook latencies",
        role: "technical-account-success-twin",
        tool: "get_signals",
        requiresApproval: false,
        dependsOn: [],
      },
      {
        id: "connector_health_audit",
        name: "Connector Throughput Audit",
        description: "Verifies upstream SaaS connector backoff states and throughput bottlenecks",
        role: "technical-account-success-twin",
        tool: "get_evidence",
        requiresApproval: false,
        dependsOn: ["ingest_api_telemetry"],
      },
      {
        id: "solutions_proposal",
        name: "Solutions Architecture Proposal",
        description: "Drafts webhook retry optimization and high-volume CDC sync recommendations",
        role: "technical-account-success-twin",
        tool: "prepare_action",
        requiresApproval: true,
        approvalBoundary: "human_signoff",
        dependsOn: ["connector_health_audit"],
      },
    ],
  },

  // ── 2. SALES & LEAD OPERATIONS ──────────────────────────────────────────────
  "inbound-lead-qualification": {
    id: "inbound-lead-qualification",
    name: "Inbound Lead Qualification & ICP Scoring",
    domain: "sales",
    description:
      "Automated lead enrichment, ICP scoring, intent telemetry correlation, and intelligent routing to SDR territories.",
    trigger: "lead.created",
    targetRole: "sales-rep",
    estimatedDurationMs: 60000,
    steps: [
      {
        id: "ingest_lead_signals",
        name: "Lead Signal Ingestion",
        description: "Ingests form submission and intent enrichment data from clearbit/zoominfo",
        role: "triage-bot",
        tool: "get_signals",
        requiresApproval: false,
        dependsOn: [],
      },
      {
        id: "score_icp_fit",
        name: "ICP Fit & Technographic Scoring",
        description: "Scores employee count, cloud infrastructure stack, and intent velocity",
        role: "deal-sentinel",
        tool: "get_business_context",
        requiresApproval: false,
        dependsOn: ["ingest_lead_signals"],
      },
      {
        id: "route_to_sdr",
        name: "Territory Routing & Opportunity Creation",
        description: "Dispatches qualified lead to designated SDR queue with personalized context pill",
        role: "governed-executor",
        tool: "store_in_spine",
        requiresApproval: false,
        dependsOn: ["score_icp_fit"],
      },
    ],
  },

  "deal-stage-advancement": {
    id: "deal-stage-advancement",
    name: "Enterprise Deal Stage Advancement & Risk Assessment",
    domain: "sales",
    description:
      "Audits opportunity stage exit criteria against MEDDIC, flags slippage risk, and validates discounting boundaries.",
    trigger: "deal.stage_change_requested",
    targetRole: "sales-rep",
    estimatedDurationMs: 120000,
    steps: [
      {
        id: "meddic_verification",
        name: "MEDDIC Criteria Verification",
        description: "Audits economic buyer engagement, decision criteria, and identified pain documentation",
        role: "deal-sentinel",
        tool: "get_entity_detail",
        requiresApproval: false,
        dependsOn: [],
      },
      {
        id: "deal_risk_analysis",
        name: "Pipeline Risk & Competitor Analysis",
        description: "Scores deal velocity, competitor presence, and buyer stakeholder activity",
        role: "sales-twin",
        tool: "get_signals",
        requiresApproval: false,
        dependsOn: ["meddic_verification"],
      },
      {
        id: "proposal_discount_approval",
        name: "Discount Policy & Governance Approval",
        description: "Human sales director signoff gate for non-standard discounting and payment terms",
        role: "sales-manager",
        tool: "approve_action",
        requiresApproval: true,
        approvalBoundary: "human_signoff",
        dependsOn: ["deal_risk_analysis"],
      },
    ],
  },

  "pipeline-velocity-forecast": {
    id: "pipeline-velocity-forecast",
    name: "Pipeline Velocity & Quota Attainment Forecasting",
    domain: "sales",
    description:
      "Quarterly pipeline progression simulation, slip risk scoring, and sales rep quota pacing analysis.",
    trigger: "weekly_sales_cadence",
    targetRole: "sales-manager",
    estimatedDurationMs: 90000,
    steps: [
      {
        id: "aggregate_pipeline_metrics",
        name: "Pipeline Metrics Aggregation",
        description: "Pulls active opportunity stages, win rates, and stage age distribution",
        role: "sales-twin",
        tool: "get_kpis",
        requiresApproval: false,
        dependsOn: [],
      },
      {
        id: "velocity_monte_carlo",
        name: "Velocity & Win Probability Modeling",
        description: "Simulates quarter-end landing ARR with weighted deal stage probabilities",
        role: "deal-sentinel",
        tool: "get_signals",
        requiresApproval: false,
        dependsOn: ["aggregate_pipeline_metrics"],
      },
      {
        id: "generate_forecast_brief",
        name: "Quota Attainment Brief Synthesis",
        description: "Drafts executive pipeline forecast report and highlight rep pacing gaps",
        role: "sales-twin",
        tool: "prepare_action",
        requiresApproval: false,
        dependsOn: ["velocity_monte_carlo"],
      },
    ],
  },

  "win-loss-synthesis": {
    id: "win-loss-synthesis",
    name: "Win/Loss Review & Battlecard Synthesis",
    domain: "sales",
    description:
      "Synthesizes closed-won and closed-lost deal signals to extract recurring buyer feedback and update competitor battlecards.",
    trigger: "monthly_sales_enablement",
    targetRole: "sales-rep",
    estimatedDurationMs: 120000,
    steps: [
      {
        id: "extract_deal_outcomes",
        name: "Extract Deal Outcome History",
        description: "Aggregates CRM notes, meeting recordings, and lost reason codes",
        role: "sales-twin",
        tool: "get_history",
        requiresApproval: false,
        dependsOn: [],
      },
      {
        id: "cluster_loss_reasons",
        name: "Cluster Loss Reasons & Competitor Trends",
        description: "Groups pricing resistance, feature gaps, and competitor win tactics",
        role: "deal-sentinel",
        tool: "get_change_impact",
        requiresApproval: false,
        dependsOn: ["extract_deal_outcomes"],
      },
      {
        id: "update_battlecards",
        name: "Publish Updated Competitor Battlecards",
        description: "Commits actionable counter-positioning tactics into organizational knowledge store",
        role: "governed-executor",
        tool: "store_in_spine",
        requiresApproval: true,
        approvalBoundary: "peer_review",
        dependsOn: ["cluster_loss_reasons"],
      },
    ],
  },

  // ── 3. PRODUCT & ENGINEERING ────────────────────────────────────────────────
  "deployment-verification": {
    id: "deployment-verification",
    name: "CI/CD Deployment Verification & Release Health",
    domain: "engineering",
    description:
      "Release artifact inspection, DORA metric check, synthetic canary probe execution, and cryptographic Hermes receipt verification.",
    trigger: "deploy.completed",
    targetRole: "engineering",
    estimatedDurationMs: 180000,
    steps: [
      {
        id: "release_artifact_inspection",
        name: "Release Artifact Inspection",
        description: "Inspects built deployment bundle, git commit hash, and dependency lockfiles for drift",
        role: "bug-triage",
        tool: "get_changes",
        requiresApproval: false,
        dependsOn: [],
      },
      {
        id: "dora_metric_check",
        name: "DORA Metric Check",
        description: "Evaluates change fail rate, mean lead time for changes, and deployment frequency against target thresholds",
        role: "engineering-twin",
        tool: "get_kpis",
        requiresApproval: false,
        dependsOn: ["release_artifact_inspection"],
      },
      {
        id: "synthetic_canary_probe",
        name: "Synthetic Canary Probe",
        description: "Dispatches automated end-to-end synthetic canary transactions across staging edge routes",
        role: "bug-triage",
        tool: "get_signals",
        requiresApproval: false,
        dependsOn: ["dora_metric_check"],
      },
      {
        id: "hermes_receipt_verification",
        name: "Hermes Execution Receipt Verification",
        description: "Verifies cryptographic execution receipt and policy compliance before promoting traffic to 100%",
        role: "governed-executor",
        tool: "get_evidence",
        requiresApproval: true,
        approvalBoundary: "human_signoff",
        dependsOn: ["synthetic_canary_probe"],
      },
    ],
  },

  "incident-postmortem-rca": {
    id: "incident-postmortem-rca",
    name: "Incident Postmortem & Root Cause Analysis",
    domain: "engineering",
    description:
      "Automated timeline construction from telemetry, 5-whys root cause analysis across git commits, and prevention action drafting.",
    trigger: "incident.resolved",
    targetRole: "engineering",
    estimatedDurationMs: 240000,
    steps: [
      {
        id: "reconstruct_timeline",
        name: "Incident Timeline Reconstruction",
        description: "Collects pagerduty alerts, slack incident channel logs, and canary breach events",
        role: "engineering-twin",
        tool: "get_history",
        requiresApproval: false,
        dependsOn: [],
      },
      {
        id: "git_blame_rca",
        name: "Git Commit & Config Drift RCA",
        description: "Correlates failure start with merged pull requests and feature flag changes",
        role: "bug-triage",
        tool: "get_changes",
        requiresApproval: false,
        dependsOn: ["reconstruct_timeline"],
      },
      {
        id: "postmortem_signoff",
        name: "Postmortem Action Item Signoff",
        description: "Engineering manager signoff for corrective engineering tasks and backlog tickets",
        role: "engineering-twin",
        tool: "store_in_spine",
        requiresApproval: true,
        approvalBoundary: "human_signoff",
        dependsOn: ["git_blame_rca"],
      },
    ],
  },

  "feature-prd-synthesis": {
    id: "feature-prd-synthesis",
    name: "Feature Spec & PRD Synthesis from Signals",
    domain: "engineering",
    description:
      "Synthesizes customer feature requests, lost sales deal criteria, and telemetry into a technical PRD with user stories.",
    trigger: "product_backlog_grooming",
    targetRole: "product",
    estimatedDurationMs: 150000,
    steps: [
      {
        id: "cluster_feature_requests",
        name: "Cluster Customer Demand Signals",
        description: "Clusters feedback from Gong, Zendesk, and sales deal requirements",
        role: "product-twin",
        tool: "get_signals",
        requiresApproval: false,
        dependsOn: [],
      },
      {
        id: "draft_prd_spec",
        name: "Draft PRD & User Stories",
        description: "Generates functional requirements, edge cases, and non-functional scalability specs",
        role: "product-twin",
        tool: "prepare_action",
        requiresApproval: false,
        dependsOn: ["cluster_feature_requests"],
      },
      {
        id: "engineering_review",
        name: "Engineering Architecture Review",
        description: "Tech lead feasibility review and schema migration impact assessment",
        role: "engineering-twin",
        tool: "approve_action",
        requiresApproval: true,
        approvalBoundary: "peer_review",
        dependsOn: ["draft_prd_spec"],
      },
    ],
  },

  "sprint-backlog-triage": {
    id: "sprint-backlog-triage",
    name: "Sprint Velocity & Backlog Debt Triage",
    domain: "engineering",
    description:
      "Reviews PR review latencies, open high-severity bugs, and rebalances sprint workload across engineers.",
    trigger: "sprint_planning_cadence",
    targetRole: "engineering",
    estimatedDurationMs: 120000,
    steps: [
      {
        id: "audit_pr_velocity",
        name: "Audit PR Velocity & Stalled Reviews",
        description: "Identifies pull requests awaiting review >48h and unaddressed feedback comments",
        role: "engineering-twin",
        tool: "get_work",
        requiresApproval: false,
        dependsOn: [],
      },
      {
        id: "triage_unresolved_bugs",
        name: "Triage High-Severity Bugs",
        description: "Ranks open bugs by user impact and DORA change failure rate contribution",
        role: "bug-triage",
        tool: "get_signals",
        requiresApproval: false,
        dependsOn: ["audit_pr_velocity"],
      },
      {
        id: "rebalance_sprint",
        name: "Sprint Commitment Rebalance",
        description: "Proposes sprint point adjustments to preserve engineering focus",
        role: "engineering-twin",
        tool: "prepare_action",
        requiresApproval: true,
        approvalBoundary: "peer_review",
        dependsOn: ["triage_unresolved_bugs"],
      },
    ],
  },

  // ── 4. FOUNDER & EXECUTIVE ──────────────────────────────────────────────────
  "strategic-okr-alignment": {
    id: "strategic-okr-alignment",
    name: "Strategic OKR Alignment & Objective Tracking",
    domain: "founder",
    description:
      "Cross-department objective tracking, initiative progress evaluation, and executive capital allocation proposals.",
    trigger: "quarterly_planning",
    targetRole: "founder",
    estimatedDurationMs: 180000,
    steps: [
      {
        id: "aggregate_company_kpis",
        name: "Aggregate Company OKR Telemetry",
        description: "Pulls ARR growth, gross retention, burn multiple, and hiring progress",
        role: "founder-twin",
        tool: "get_kpis",
        requiresApproval: false,
        dependsOn: [],
      },
      {
        id: "detect_lagging_initiatives",
        name: "Identify Lagging Strategic Initiatives",
        description: "Highlights key results trailing pace by >15% at mid-quarter",
        role: "business-intelligence-twin",
        tool: "get_goals",
        requiresApproval: false,
        dependsOn: ["aggregate_company_kpis"],
      },
      {
        id: "executive_okr_signoff",
        name: "Executive OKR Adjustment Signoff",
        description: "CEO and executive leadership approval of quarterly reallocations",
        role: "founder-twin",
        tool: "approve_action",
        requiresApproval: true,
        approvalBoundary: "human_signoff",
        dependsOn: ["detect_lagging_initiatives"],
      },
    ],
  },

  "investor-update-assembly": {
    id: "investor-update-assembly",
    name: "Investor Update & Board Deck Assembly",
    domain: "founder",
    description:
      "Automated extraction of financial performance, ARR waterfall, milestone highlights, and shareholder memo drafting.",
    trigger: "monthly_board_cadence",
    targetRole: "founder",
    estimatedDurationMs: 240000,
    steps: [
      {
        id: "financial_waterfall_extract",
        name: "Financial & ARR Waterfall Extraction",
        description: "Extracts net new ARR, churn, gross margin, and ending cash balance",
        role: "founder-twin",
        tool: "get_kpis",
        requiresApproval: false,
        dependsOn: [],
      },
      {
        id: "milestone_synthesis",
        name: "Product & Commercial Milestone Synthesis",
        description: "Extracts key enterprise customer logos and top engineering releases",
        role: "business-intelligence-twin",
        tool: "get_evidence",
        requiresApproval: false,
        dependsOn: ["financial_waterfall_extract"],
      },
      {
        id: "ceo_board_signoff",
        name: "CEO Board Deck Signoff",
        description: "Final founder review and verification before sending update to shareholders",
        role: "founder-twin",
        tool: "approve_action",
        requiresApproval: true,
        approvalBoundary: "human_signoff",
        dependsOn: ["milestone_synthesis"],
      },
    ],
  },

  "runway-burn-forecaster": {
    id: "runway-burn-forecaster",
    name: "Company Runway & Burn Forecaster",
    domain: "founder",
    description:
      "Ingests cash flow data, models head-count hiring scenarios and AWS/Cloudflare infrastructure costs to forecast runway in months.",
    trigger: "monthly_financial_close",
    targetRole: "founder",
    estimatedDurationMs: 120000,
    steps: [
      {
        id: "ingest_cash_telemetry",
        name: "Cash Flow & Bank Balance Ingestion",
        description: "Pulls bank balances, payroll schedules, and recurring AP commitments",
        role: "founder-twin",
        tool: "get_business_context",
        requiresApproval: false,
        dependsOn: [],
      },
      {
        id: "runway_sensitivity_model",
        name: "Runway Sensitivity Simulation",
        description: "Runs Monte Carlo scenarios on sales hiring pace and variable cloud compute spend",
        role: "founder-twin",
        tool: "get_kpis",
        requiresApproval: false,
        dependsOn: ["ingest_cash_telemetry"],
      },
      {
        id: "publish_runway_brief",
        name: "Publish Executive Runway Brief",
        description: "Generates board-grade runway sensitivity matrix with trigger thresholds",
        role: "founder-twin",
        tool: "prepare_action",
        requiresApproval: false,
        dependsOn: ["runway_sensitivity_model"],
      },
    ],
  },

  "cross-dept-health-audit": {
    id: "cross-dept-health-audit",
    name: "Cross-Department Health Audit",
    domain: "founder",
    description:
      "Pulls health scores across all 13 canonical operational domains to surface inter-departmental blockers and bottleneck handoffs.",
    trigger: "weekly_exec_meeting",
    targetRole: "founder",
    estimatedDurationMs: 120000,
    steps: [
      {
        id: "pull_dept_health_scores",
        name: "Pull 13 Domain Health Scores",
        description: "Aggregates leading and lagging KPIs across Sales, CS, Eng, Support, Finance, and Ops",
        role: "business-intelligence-twin",
        tool: "get_signals",
        requiresApproval: false,
        dependsOn: [],
      },
      {
        id: "surface_cross_blockers",
        name: "Surface Inter-Departmental Blockers",
        description: "Correlates slow sales cycles with pending technical features or customer ticket backlogs",
        role: "founder-twin",
        tool: "get_change_impact",
        requiresApproval: false,
        dependsOn: ["pull_dept_health_scores"],
      },
      {
        id: "executive_remediation_memo",
        name: "Executive Remediation Memo Signoff",
        description: "Founder signoff for executive 1-on-1 focus areas and cross-functional task reassignments",
        role: "founder-twin",
        tool: "prepare_action",
        requiresApproval: true,
        approvalBoundary: "human_signoff",
        dependsOn: ["surface_cross_blockers"],
      },
    ],
  },

  // ── 5. REVOPS ───────────────────────────────────────────────────────────────
  "funnel-leakage-analysis": {
    id: "funnel-leakage-analysis",
    name: "Sales Funnel Leakage Analysis",
    domain: "revops",
    description:
      "Stage-by-stage conversion rate audit to isolate deal drop-offs, lead stagnation, and routing latency bottlenecks.",
    trigger: "weekly_revops_audit",
    targetRole: "revops",
    estimatedDurationMs: 90000,
    steps: [
      {
        id: "audit_stage_conversions",
        name: "Audit Stage-by-Stage Conversions",
        description: "Calculates MQL to SQL, SQL to Opportunity, and Opportunity to Closed-Won rates",
        role: "revops-twin",
        tool: "get_kpis",
        requiresApproval: false,
        dependsOn: [],
      },
      {
        id: "isolate_funnel_bottlenecks",
        name: "Isolate Funnel Drop-off Hotspots",
        description: "Identifies specific rep territories or lead sources suffering >20% abnormal drop-off",
        role: "business-intelligence-twin",
        tool: "get_change_impact",
        requiresApproval: false,
        dependsOn: ["audit_stage_conversions"],
      },
      {
        id: "routing_rule_adjustment",
        name: "Propose Lead Routing Rule Adjustments",
        description: "Rebalances lead distribution algorithms to maximize pipeline conversion velocity",
        role: "revops-twin",
        tool: "prepare_action",
        requiresApproval: true,
        approvalBoundary: "human_signoff",
        dependsOn: ["isolate_funnel_bottlenecks"],
      },
    ],
  },

  "commission-quota-simulation": {
    id: "commission-quota-simulation",
    name: "Commission & Quota Allocation Simulation",
    domain: "revops",
    description:
      "Calculates variable sales compensation, accelerator tiers, and generates payroll-ready payout schedules.",
    trigger: "monthly_commission_close",
    targetRole: "revops",
    estimatedDurationMs: 120000,
    steps: [
      {
        id: "extract_closed_attainment",
        name: "Extract Closed Deal Attainment",
        description: "Pulls verified closed-won ARR and contract duration by sales rep",
        role: "revops-twin",
        tool: "get_kpis",
        requiresApproval: false,
        dependsOn: [],
      },
      {
        id: "simulate_accelerator_payouts",
        name: "Simulate Plan Accelerators & Splits",
        description: "Applies quota tiers, multi-year accelerators, and team split percentages",
        role: "revops-twin",
        tool: "get_business_context",
        requiresApproval: false,
        dependsOn: ["extract_closed_attainment"],
      },
      {
        id: "finance_payroll_signoff",
        name: "Finance Payroll Reconciliation Signoff",
        description: "Head of RevOps and Finance signoff on commission disbursements",
        role: "revops-twin",
        tool: "prepare_action",
        requiresApproval: true,
        approvalBoundary: "human_signoff",
        dependsOn: ["simulate_accelerator_payouts"],
      },
    ],
  },

  "crm-data-quality-audit": {
    id: "crm-data-quality-audit",
    name: "CRM Data Quality & Deduplication Audit",
    domain: "revops",
    description:
      "Scans account and contact records for duplicates, missing industry classifications, and stale deal milestones.",
    trigger: "weekly_crm_hygiene",
    targetRole: "revops",
    estimatedDurationMs: 150000,
    steps: [
      {
        id: "scan_duplicate_entities",
        name: "Scan Duplicate Accounts & Contacts",
        description: "Identifies overlapping domain names, matching email prefixes, and parent company trees",
        role: "revops-twin",
        tool: "get_related",
        requiresApproval: false,
        dependsOn: [],
      },
      {
        id: "detect_stale_milestones",
        name: "Detect Stale Deals Lacking Next Steps",
        description: "Flags opportunities with closing dates in the past or zero logged activity >30d",
        role: "deal-sentinel",
        tool: "get_signals",
        requiresApproval: false,
        dependsOn: ["scan_duplicate_entities"],
      },
      {
        id: "execute_hygiene_merge",
        name: "Execute CRM Hygiene Merge Job",
        description: "Merges duplicate accounts while preserving historical touchpoints in canonical Spine",
        role: "governed-executor",
        tool: "store_in_spine",
        requiresApproval: true,
        approvalBoundary: "human_signoff",
        dependsOn: ["detect_stale_milestones"],
      },
    ],
  },

  // ── 6. CUSTOMER SUPPORT ─────────────────────────────────────────────────────
  "ticket-escalation-triage": {
    id: "ticket-escalation-triage",
    name: "Support Ticket Escalation & Priority Triage",
    domain: "support",
    description:
      "Real-time ticket classification, SLA breach probability scoring, and automated suggested resolution macro drafting.",
    trigger: "ticket.created",
    targetRole: "support",
    estimatedDurationMs: 45000,
    steps: [
      {
        id: "classify_ticket_urgency",
        name: "Classify Ticket Urgency & Module",
        description: "Categorizes severity, impacted system component, and customer tier",
        role: "support-twin",
        tool: "get_signals",
        requiresApproval: false,
        dependsOn: [],
      },
      {
        id: "recommend_resolution_macro",
        name: "Recommend Verified Resolution Macro",
        description: "Retrieves documentation articles and past successful resolution solutions",
        role: "support-twin",
        tool: "get_relevant_knowledge",
        requiresApproval: false,
        dependsOn: ["classify_ticket_urgency"],
      },
      {
        id: "human_agent_dispatch",
        name: "Human Support Agent Review & Dispatch",
        description: "Human agent approves tailored macro response to customer",
        role: "support-twin",
        tool: "approve_action",
        requiresApproval: true,
        approvalBoundary: "human_signoff",
        dependsOn: ["recommend_resolution_macro"],
      },
    ],
  },

  "csat-sentiment-drift": {
    id: "csat-sentiment-drift",
    name: "CSAT & Sentiment Drift Detection",
    domain: "support",
    description:
      "Monitors post-resolution customer sentiment ratings and flags systemic product friction patterns.",
    trigger: "csat.submitted",
    targetRole: "support",
    estimatedDurationMs: 60000,
    steps: [
      {
        id: "ingest_csat_feedback",
        name: "Ingest CSAT Ratings & Verbatim Text",
        description: "Extracts customer happiness score and freeform qualitative feedback",
        role: "support-twin",
        tool: "get_signals",
        requiresApproval: false,
        dependsOn: [],
      },
      {
        id: "cluster_sentiment_patterns",
        name: "Cluster Sentiment Trends by Module",
        description: "Identifies declining customer sentiment correlated with specific recent feature releases",
        role: "support-twin",
        tool: "get_change_impact",
        requiresApproval: false,
        dependsOn: ["ingest_csat_feedback"],
      },
      {
        id: "escalate_to_product",
        name: "Escalate Defect Pattern to Engineering",
        description: "Opens high-priority defect investigation in canonical product engineering backlog",
        role: "governed-executor",
        tool: "store_in_spine",
        requiresApproval: false,
        dependsOn: ["cluster_sentiment_patterns"],
      },
    ],
  },

  "incident-kb-synthesis": {
    id: "incident-kb-synthesis",
    name: "Incident Remediation Knowledge Base Synthesis",
    domain: "support",
    description:
      "Converts resolved high-frequency support tickets into public and internal Knowledge Base documentation.",
    trigger: "monthly_kb_refresh",
    targetRole: "support",
    estimatedDurationMs: 120000,
    steps: [
      {
        id: "extract_ticket_solutions",
        name: "Extract Recurring Ticket Resolutions",
        description: "Aggregates top 20 recurring issue topics resolved successfully by senior agents",
        role: "support-twin",
        tool: "get_history",
        requiresApproval: false,
        dependsOn: [],
      },
      {
        id: "draft_kb_article",
        name: "Synthesize Knowledge Base Article Draft",
        description: "Formats problem description, root cause explanation, and step-by-step resolution guide",
        role: "support-twin",
        tool: "prepare_action",
        requiresApproval: false,
        dependsOn: ["extract_ticket_solutions"],
      },
      {
        id: "editorial_lead_signoff",
        name: "Support Editorial Lead Signoff",
        description: "Human lead review before publishing article to public help center",
        role: "support-twin",
        tool: "approve_action",
        requiresApproval: true,
        approvalBoundary: "human_signoff",
        dependsOn: ["draft_kb_article"],
      },
    ],
  },

  // ── 7. MARKETING & CONTENT ──────────────────────────────────────────────────
  "campaign-optimization-attribution": {
    id: "campaign-optimization-attribution",
    name: "Multi-Channel Campaign Optimization & Attribution",
    domain: "marketing",
    description:
      "Multi-touch campaign attribution modeling, CAC:LTV efficiency analysis, and paid acquisition rebalance proposals.",
    trigger: "weekly_marketing_reporting",
    targetRole: "marketing",
    estimatedDurationMs: 90000,
    steps: [
      {
        id: "pull_attribution_telemetry",
        name: "Pull Multi-Touch Attribution Events",
        description: "Aggregates first-touch, last-touch, and W-shaped conversion data across paid channels",
        role: "marketing-twin",
        tool: "get_signals",
        requiresApproval: false,
        dependsOn: [],
      },
      {
        id: "calculate_cac_ltv",
        name: "Calculate CAC:LTV & Payback Period",
        description: "Computes efficiency benchmarks per acquisition channel and campaign cohort",
        role: "marketing-twin",
        tool: "get_kpis",
        requiresApproval: false,
        dependsOn: ["pull_attribution_telemetry"],
      },
      {
        id: "budget_reallocation_approval",
        name: "Paid Budget Reallocation Signoff",
        description: "Marketing VP approval gate before modifying Google and LinkedIn monthly ad spend limits",
        role: "marketing-twin",
        tool: "prepare_action",
        requiresApproval: true,
        approvalBoundary: "human_signoff",
        dependsOn: ["calculate_cac_ltv"],
      },
    ],
  },

  "content-calendar-seo": {
    id: "content-calendar-seo",
    name: "Content Editorial Calendar & SEO Planning",
    domain: "marketing",
    description:
      "High-intent keyword discovery, search volume gap analysis, and monthly content calendar production scheduling.",
    trigger: "monthly_editorial_cadence",
    targetRole: "marketing",
    estimatedDurationMs: 120000,
    steps: [
      {
        id: "analyze_search_gaps",
        name: "Analyze High-Intent Keyword Opportunities",
        description: "Pulls organic ranking gaps and competitor keyword conquest opportunities",
        role: "marketing-twin",
        tool: "get_relevant_knowledge",
        requiresApproval: false,
        dependsOn: [],
      },
      {
        id: "draft_content_calendar",
        name: "Draft Editorial Calendar & Outlines",
        description: "Formulates article briefs, target search keywords, and publishing cadence",
        role: "campaigns-twin",
        tool: "prepare_action",
        requiresApproval: false,
        dependsOn: ["analyze_search_gaps"],
      },
      {
        id: "editor_in_chief_approval",
        name: "Editor-in-Chief Calendar Approval",
        description: "Human content lead signoff on editorial themes and distribution channels",
        role: "marketing-twin",
        tool: "approve_action",
        requiresApproval: true,
        approvalBoundary: "human_signoff",
        dependsOn: ["draft_content_calendar"],
      },
    ],
  },

  "lead-magnet-nurture": {
    id: "lead-magnet-nurture",
    name: "Lead Magnet Nurture Workflow",
    domain: "marketing",
    description:
      "Automated enrollment into multi-stage drip sequence, behavioral engagement tracking, and conversion trigger scoring.",
    trigger: "content.downloaded",
    targetRole: "marketing",
    estimatedDurationMs: 60000,
    steps: [
      {
        id: "ingest_download_event",
        name: "Ingest Content Download Event",
        description: "Captures lead details and specific whitepaper downloaded",
        role: "triage-bot",
        tool: "get_signals",
        requiresApproval: false,
        dependsOn: [],
      },
      {
        id: "tailor_nurture_sequence",
        name: "Tailor Multi-Stage Nurture Sequence",
        description: "Selects personalized email cadence based on company size and indicated use case",
        role: "campaigns-twin",
        tool: "get_business_context",
        requiresApproval: false,
        dependsOn: ["ingest_download_event"],
      },
      {
        id: "publish_nurture_enrollment",
        name: "Publish Lifecycle Enrollment in Spine",
        description: "Enrolls contact into lifecycle automation with verified suppression checks",
        role: "governed-executor",
        tool: "store_in_spine",
        requiresApproval: false,
        dependsOn: ["tailor_nurture_sequence"],
      },
    ],
  },

  // ── 8. FINANCE ──────────────────────────────────────────────────────────────
  "ar-collections-followup": {
    id: "ar-collections-followup",
    name: "Accounts Receivable Collections Follow-up",
    domain: "finance",
    description:
      "Overdue invoice audit, customer relationship health verification, and polite dunning escalation sequence formulation.",
    trigger: "invoice.overdue_30d",
    targetRole: "finance",
    estimatedDurationMs: 90000,
    steps: [
      {
        id: "scan_overdue_invoices",
        name: "Scan Overdue Accounts Receivable",
        description: "Identifies unpaid enterprise invoices past 30, 60, and 90-day payment terms",
        role: "finance-twin",
        tool: "get_kpis",
        requiresApproval: false,
        dependsOn: [],
      },
      {
        id: "check_account_sentiment",
        name: "Verify Account Relationship & CS Status",
        description: "Ensures no active high-severity support escalations before sending dunning notice",
        role: "finance-twin",
        tool: "get_signals",
        requiresApproval: false,
        dependsOn: ["scan_overdue_invoices"],
      },
      {
        id: "finance_controller_approval",
        name: "Controller Dunning Escalation Approval",
        description: "Human controller approval gate before dispatching formal collection notices",
        role: "finance-twin",
        tool: "approve_action",
        requiresApproval: true,
        approvalBoundary: "human_signoff",
        dependsOn: ["check_account_sentiment"],
      },
    ],
  },

  "rev-rec-audit-asc606": {
    id: "rev-rec-audit-asc606",
    name: "Monthly Revenue Recognition Audit (ASC 606)",
    domain: "finance",
    description:
      "Reconciles delivered software milestones against contractual performance obligations for GAAP-compliant revenue recognition.",
    trigger: "monthly_financial_close",
    targetRole: "finance",
    estimatedDurationMs: 150000,
    steps: [
      {
        id: "ingest_delivery_milestones",
        name: "Ingest Contract Performance Obligations",
        description: "Pulls multi-year contracts and delivery completion timestamps from Spine",
        role: "finance-twin",
        tool: "get_business_context",
        requiresApproval: false,
        dependsOn: [],
      },
      {
        id: "reconcile_asc606_schedules",
        name: "Reconcile Amortization & Deferred Revenue",
        description: "Calculates recognized ARR and deferred revenue balances per ASC 606 rules",
        role: "finance-twin",
        tool: "get_evidence",
        requiresApproval: false,
        dependsOn: ["ingest_delivery_milestones"],
      },
      {
        id: "cfo_rev_rec_signoff",
        name: "CFO Revenue Recognition Signoff",
        description: "Executive finance review and signoff on final monthly revenue journal entries",
        role: "finance-twin",
        tool: "prepare_action",
        requiresApproval: true,
        approvalBoundary: "human_signoff",
        dependsOn: ["reconcile_asc606_schedules"],
      },
    ],
  },

  "invoice-threeway-matching": {
    id: "invoice-threeway-matching",
    name: "Invoice Three-Way Matching & Discrepancy Reconciliation",
    domain: "finance",
    description:
      "Automated verification of vendor invoice line items against purchase orders and documented proof of receipt.",
    trigger: "vendor_invoice.received",
    targetRole: "finance",
    estimatedDurationMs: 60000,
    steps: [
      {
        id: "match_invoice_to_po",
        name: "Match Vendor Invoice to Purchase Order",
        description: "Compares billing amount, quantities, and line item SKU pricing against approved PO",
        role: "finance-twin",
        tool: "get_related",
        requiresApproval: false,
        dependsOn: [],
      },
      {
        id: "verify_contractual_terms",
        name: "Verify Negotiated Master Services Terms",
        description: "Checks payment terms, discount terms, and tax calculation validity",
        role: "finance-twin",
        tool: "get_commitments",
        requiresApproval: false,
        dependsOn: ["match_invoice_to_po"],
      },
      {
        id: "disbursement_authorization",
        name: "Disbursement Authorization Gate",
        description: "Finance director authorization before queuing wire or ACH transfer",
        role: "finance-twin",
        tool: "approve_action",
        requiresApproval: true,
        approvalBoundary: "human_signoff",
        dependsOn: ["verify_contractual_terms"],
      },
    ],
  },

  // ── 9. OPERATIONS & BIZOPS ──────────────────────────────────────────────────
  "vendor-spend-optimization": {
    id: "vendor-spend-optimization",
    name: "Vendor Contract Evaluation & Spend Optimization",
    domain: "operations",
    description:
      "Audits SaaS seat utilization across company workspaces and generates vendor license rightsizing recommendations.",
    trigger: "quarterly_vendor_review",
    targetRole: "operations",
    estimatedDurationMs: 120000,
    steps: [
      {
        id: "aggregate_seat_utilization",
        name: "Aggregate SaaS Tool Seat Utilization",
        description: "Scans active logins across Google Workspace, Slack, Figma, and Zoom",
        role: "operations-twin",
        tool: "get_business_context",
        requiresApproval: false,
        dependsOn: [],
      },
      {
        id: "identify_dormant_licenses",
        name: "Identify Dormant & Duplicate Licenses",
        description: "Flags accounts inactive for >60 days across contracted software packages",
        role: "operations-twin",
        tool: "get_kpis",
        requiresApproval: false,
        dependsOn: ["aggregate_seat_utilization"],
      },
      {
        id: "procurement_rightsizing_signoff",
        name: "Procurement Rightsizing Plan Signoff",
        description: "Operations VP approval to downgrade tiers or unassign redundant seats",
        role: "operations-twin",
        tool: "prepare_action",
        requiresApproval: true,
        approvalBoundary: "human_signoff",
        dependsOn: ["identify_dormant_licenses"],
      },
    ],
  },

  "data-pipeline-freshness-audit": {
    id: "data-pipeline-freshness-audit",
    name: "Data Pipeline Freshness & Ingestion Sync Audit",
    domain: "operations",
    description:
      "Monitors sync latency, CDC drift, and webhook backpressure across all active SaaS connectors.",
    trigger: "hourly_dataops_monitor",
    targetRole: "operations",
    estimatedDurationMs: 60000,
    steps: [
      {
        id: "check_connector_freshness",
        name: "Check Connector Ingestion Latencies",
        description: "Verifies sync jobs across Salesforce, HubSpot, GitHub, and Stripe connectors",
        role: "ops-twin",
        tool: "get_signals",
        requiresApproval: false,
        dependsOn: [],
      },
      {
        id: "detect_schema_drift",
        name: "Detect Upstream Schema Changes",
        description: "Identifies newly added or renamed upstream columns requiring transformation mapping",
        role: "schema-agent",
        tool: "get_changes",
        requiresApproval: false,
        dependsOn: ["check_connector_freshness"],
      },
      {
        id: "reconciliation_repair_job",
        name: "Trigger Pipeline Reconciliation Job",
        description: "Dispatches automated backfill job to restore zero sync lag",
        role: "governed-executor",
        tool: "store_in_spine",
        requiresApproval: true,
        approvalBoundary: "automated_governance",
        dependsOn: ["detect_schema_drift"],
      },
    ],
  },

  "soc2-compliance-drift-audit": {
    id: "soc2-compliance-drift-audit",
    name: "SOC2 / Compliance Drift Audit",
    domain: "operations",
    description:
      "Continuous verification of access control lists, MFA enforcement, and cryptographic audit log immutability.",
    trigger: "weekly_security_audit",
    targetRole: "operations",
    estimatedDurationMs: 90000,
    steps: [
      {
        id: "audit_access_controls",
        name: "Audit User Roles & Privilege Escalations",
        description: "Scans for administrator accounts lacking mandatory MFA or quarterly re-certification",
        role: "book-of-records-twin",
        tool: "get_evidence",
        requiresApproval: false,
        dependsOn: [],
      },
      {
        id: "verify_audit_log_merkle",
        name: "Verify Cryptographic Audit Hash Chain",
        description: "Validates immutable hash ledger of all financial and data mutations",
        role: "book-of-records-twin",
        tool: "get_signals",
        requiresApproval: false,
        dependsOn: ["audit_access_controls"],
      },
      {
        id: "security_officer_signoff",
        name: "Security Officer Audit Certification",
        description: "CISO signoff on weekly compliance packet for external auditor inspection",
        role: "book-of-records-twin",
        tool: "prepare_action",
        requiresApproval: true,
        approvalBoundary: "human_signoff",
        dependsOn: ["verify_audit_log_merkle"],
      },
    ],
  },

  // ── 10. HUMAN RESOURCES ─────────────────────────────────────────────────────
  "employee-onboarding-provisioning": {
    id: "employee-onboarding-provisioning",
    name: "Employee Onboarding & Equipment Provisioning",
    domain: "humanresources",
    description:
      "Coordinates new hire account provisioning, equipment delivery, role-based tool access, and first-week buddy assignments.",
    trigger: "employee.hired",
    targetRole: "hr",
    estimatedDurationMs: 120000,
    steps: [
      {
        id: "ingest_hire_profile",
        name: "Ingest New Hire Details & Department Role",
        description: "Pulls candidate start date, manager assignment, and equipment preferences",
        role: "operations-twin",
        tool: "get_entity_detail",
        requiresApproval: false,
        dependsOn: [],
      },
      {
        id: "stage_role_based_access",
        name: "Stage Role-Based Workspace Access",
        description: "Prepares Google Workspace, Slack channel, and GitHub repo access requests",
        role: "operations-twin",
        tool: "prepare_action",
        requiresApproval: false,
        dependsOn: ["ingest_hire_profile"],
      },
      {
        id: "hr_director_authorization",
        name: "HR Operations Authorization Gate",
        description: "Human People Ops lead signs off on account credentials and provisioning dispatch",
        role: "operations-twin",
        tool: "approve_action",
        requiresApproval: true,
        approvalBoundary: "human_signoff",
        dependsOn: ["stage_role_based_access"],
      },
    ],
  },

  "performance-review-coordination": {
    id: "performance-review-coordination",
    name: "Performance Review Cycle Coordination",
    domain: "humanresources",
    description:
      "Automates 360 review distribution, self-evaluation tracking, talent calibration matrix generation, and compensation review.",
    trigger: "bi_annual_review_cycle",
    targetRole: "hr",
    estimatedDurationMs: 180000,
    steps: [
      {
        id: "collect_review_inputs",
        name: "Collect 360 Reviews & Objective Scores",
        description: "Aggregates peer feedback and goal achievement records from Spine",
        role: "operations-twin",
        tool: "get_goals",
        requiresApproval: false,
        dependsOn: [],
      },
      {
        id: "draft_calibration_matrix",
        name: "Synthesize Department Calibration Matrix",
        description: "Formulates talent distribution curve and flags rating anomalies",
        role: "operations-twin",
        tool: "prepare_action",
        requiresApproval: false,
        dependsOn: ["collect_review_inputs"],
      },
      {
        id: "calibration_committee_approval",
        name: "Executive Calibration Committee Approval",
        description: "HR VP and department head signoff on final performance ratings and merit increases",
        role: "operations-twin",
        tool: "approve_action",
        requiresApproval: true,
        approvalBoundary: "human_signoff",
        dependsOn: ["draft_calibration_matrix"],
      },
    ],
  },

  "team-engagement-attrition-pulse": {
    id: "team-engagement-attrition-pulse",
    name: "Team Engagement & Attrition Risk Pulse",
    domain: "humanresources",
    description:
      "Analyzes anonymized engagement survey telemetry, PTO utilization, and team turnover risk indicators to propose retention initiatives.",
    trigger: "monthly_people_pulse",
    targetRole: "hr",
    estimatedDurationMs: 90000,
    steps: [
      {
        id: "pull_pulse_telemetry",
        name: "Pull Anonymized Engagement Telemetry",
        description: "Aggregates department eNPS ratings, tenure trends, and overtime activity patterns",
        role: "operations-twin",
        tool: "get_signals",
        requiresApproval: false,
        dependsOn: [],
      },
      {
        id: "evaluate_attrition_risk",
        name: "Evaluate Team Burnout & Attrition Signals",
        description: "Flags departments with abnormal PTO forfeiture or sustained after-hours work",
        role: "operations-twin",
        tool: "get_change_impact",
        requiresApproval: false,
        dependsOn: ["pull_pulse_telemetry"],
      },
      {
        id: "propose_culture_action",
        name: "Propose Team Retention Playbook",
        description: "Drafts tailored wellness recommendations and manager coaching action plans",
        role: "operations-twin",
        tool: "prepare_action",
        requiresApproval: true,
        approvalBoundary: "human_signoff",
        dependsOn: ["evaluate_attrition_risk"],
      },
    ],
  },

  // ── 11. LEGAL ───────────────────────────────────────────────────────────────
  "contract-clause-risk-analysis": {
    id: "contract-clause-risk-analysis",
    name: "Contract Clause Risk Analysis & Redlining",
    domain: "legal",
    description:
      "Scans redlined commercial contracts for non-standard indemnification, liability caps, IP ownership, and data privacy exceptions.",
    trigger: "contract.review_requested",
    targetRole: "legal",
    estimatedDurationMs: 90000,
    steps: [
      {
        id: "extract_contract_clauses",
        name: "Extract Redlined Agreement Clauses",
        description: "Parses customer counter-party contract markup into semantic clause units",
        role: "operations-twin",
        tool: "get_relevant_knowledge",
        requiresApproval: false,
        dependsOn: [],
      },
      {
        id: "audit_liability_terms",
        name: "Audit Liability Caps & Governing Law",
        description: "Compares proposed clauses against corporate legal playbook guidelines",
        role: "operations-twin",
        tool: "get_commitments",
        requiresApproval: false,
        dependsOn: ["extract_contract_clauses"],
      },
      {
        id: "general_counsel_approval",
        name: "General Counsel Redline Signoff",
        description: "Human legal counsel approval of proposed compromise language before sending to buyer",
        role: "operations-twin",
        tool: "approve_action",
        requiresApproval: true,
        approvalBoundary: "human_signoff",
        dependsOn: ["audit_liability_terms"],
      },
    ],
  },

  "nda-msa-compliance-review": {
    id: "nda-msa-compliance-review",
    name: "NDA / MSA Compliance Review",
    domain: "legal",
    description:
      "Fast-track review of standard NDAs and Master Services Agreements against established fallback templates.",
    trigger: "nda.submission",
    targetRole: "legal",
    estimatedDurationMs: 60000,
    steps: [
      {
        id: "verify_confidentiality_terms",
        name: "Verify Mutual Confidentiality Duration",
        description: "Validates 3-year or 5-year confidentiality period and definition of confidential information",
        role: "operations-twin",
        tool: "get_commitments",
        requiresApproval: false,
        dependsOn: [],
      },
      {
        id: "check_standard_guardrails",
        name: "Check Corporate Template Conformance",
        description: "Ensures no hidden non-compete clauses or unilateral IP assignment provisions",
        role: "operations-twin",
        tool: "get_evidence",
        requiresApproval: false,
        dependsOn: ["verify_confidentiality_terms"],
      },
      {
        id: "legal_execution_authorization",
        name: "Authorize Electronic Execution",
        description: "Legal team authorization to release contract for DocuSign execution",
        role: "operations-twin",
        tool: "approve_action",
        requiresApproval: true,
        approvalBoundary: "human_signoff",
        dependsOn: ["check_standard_guardrails"],
      },
    ],
  },

  "regulatory-obligation-tracking": {
    id: "regulatory-obligation-tracking",
    name: "Regulatory Obligation & Renewal Expiration Tracking",
    domain: "legal",
    description:
      "Tracks GDPR/CCPA data processing agreements, privacy policy renewal windows, and corporate filing deadlines.",
    trigger: "monthly_compliance_calendar",
    targetRole: "legal",
    estimatedDurationMs: 90000,
    steps: [
      {
        id: "index_statutory_deadlines",
        name: "Index Statutory Compliance Deadlines",
        description: "Tracks state tax filing, corporate franchise renewals, and privacy audit deadlines",
        role: "operations-twin",
        tool: "get_commitments",
        requiresApproval: false,
        dependsOn: [],
      },
      {
        id: "audit_subprocessor_agreements",
        name: "Audit Subprocessor DPA Agreements",
        description: "Verifies that all third-party vendors have countersigned Data Processing Agreements",
        role: "operations-twin",
        tool: "get_signals",
        requiresApproval: false,
        dependsOn: ["index_statutory_deadlines"],
      },
      {
        id: "certify_regulatory_posture",
        name: "Certify Annual Compliance Posture",
        description: "Chief Legal Officer formal signoff of statutory compliance records",
        role: "operations-twin",
        tool: "prepare_action",
        requiresApproval: true,
        approvalBoundary: "human_signoff",
        dependsOn: ["audit_subprocessor_agreements"],
      },
    ],
  },

  // ── 12. PERSONAL PRODUCTIVITY ───────────────────────────────────────────────
  "daily-morning-briefing": {
    id: "daily-morning-briefing",
    name: "Daily Morning Executive Briefing",
    domain: "personal",
    description:
      "Assembles the day's priority meetings, high-severity operational signals, and prepares a tailored focus roadmap.",
    trigger: "daily_morning_0800",
    targetRole: "personal",
    estimatedDurationMs: 30000,
    steps: [
      {
        id: "ingest_daily_commitments",
        name: "Ingest Calendar Schedule & Focus Tasks",
        description: "Extracts upcoming meetings, attendee profiles, and user open commitments",
        role: "spine-twin",
        tool: "get_my_focus",
        requiresApproval: false,
        dependsOn: [],
      },
      {
        id: "correlate_continuity_history",
        name: "Correlate Session Continuity & Priorities",
        description: "Pulls yesterday's unresolved focus items and active thread context",
        role: "spine-twin",
        tool: "get_my_continuity",
        requiresApproval: false,
        dependsOn: ["ingest_daily_commitments"],
      },
      {
        id: "render_briefing_card",
        name: "Render Interactive Daily Briefing Card",
        description: "Presents top 3 prioritized decisions and context summaries in Twin Workbench",
        role: "spine-twin",
        tool: "ask_twin",
        requiresApproval: false,
        dependsOn: ["correlate_continuity_history"],
      },
    ],
  },

  "calendar-focus-optimization": {
    id: "calendar-focus-optimization",
    name: "Calendar Focus Buffer Optimization",
    domain: "personal",
    description:
      "Analyzes meeting distribution, eliminates 30-minute fragmented windows, and protects 2-hour deep work focus blocks.",
    trigger: "weekly_calendar_audit",
    targetRole: "personal",
    estimatedDurationMs: 45000,
    steps: [
      {
        id: "scan_schedule_fragmentation",
        name: "Scan Calendar Schedule Fragmentation",
        description: "Measures context switching costs and clusters scattered 15-minute meetings",
        role: "spine-twin",
        tool: "get_commitments",
        requiresApproval: false,
        dependsOn: [],
      },
      {
        id: "propose_focus_buffers",
        name: "Propose Deep Work Focus Blocks",
        description: "Recommends moving flexible 1-on-1s to protect uninterrupted morning work hours",
        role: "spine-twin",
        tool: "prepare_action",
        requiresApproval: false,
        dependsOn: ["scan_schedule_fragmentation"],
      },
      {
        id: "user_calendar_confirmation",
        name: "User Confirmation of Schedule Adjustments",
        description: "User approval gate before applying calendar move invites to attendees",
        role: "spine-twin",
        tool: "approve_action",
        requiresApproval: true,
        approvalBoundary: "human_signoff",
        dependsOn: ["propose_focus_buffers"],
      },
    ],
  },

  "action-item-delegation": {
    id: "action-item-delegation",
    name: "Personal Action Item Delegation",
    domain: "personal",
    description:
      "Scans conversation notes, extracts assigned action items, and prepares reviewable delegation proposals to domain twins.",
    trigger: "post_meeting_notes",
    targetRole: "personal",
    estimatedDurationMs: 60000,
    steps: [
      {
        id: "extract_action_items",
        name: "Extract Action Items from Notes",
        description: "Identifies explicit task assignments and commitments made in meetings",
        role: "spine-twin",
        tool: "get_decisions",
        requiresApproval: false,
        dependsOn: [],
      },
      {
        id: "route_delegation_proposals",
        name: "Formulate Task Delegation Proposals",
        description: "Pairs each action item with the appropriate domain twin or team member",
        role: "spine-twin",
        tool: "assign_twin",
        requiresApproval: false,
        dependsOn: ["extract_action_items"],
      },
      {
        id: "user_delegation_signoff",
        name: "User Delegation Signoff",
        description: "Human user confirms delegation targets and due dates",
        role: "spine-twin",
        tool: "approve_action",
        requiresApproval: true,
        approvalBoundary: "human_signoff",
        dependsOn: ["route_delegation_proposals"],
      },
    ],
  },
};

// ─── DOMAIN WORKFLOWS MAPPING ───────────────────────────────────────────────────

const DOMAIN_WORKFLOWS_MAP: Record<CanonicalDomain, WorkflowDagDefinition[]> = {
  cs: [
    BUSINESS_WORKFLOW_DAGS["qbr-generation"],
    BUSINESS_WORKFLOW_DAGS["red-account-triage"],
    BUSINESS_WORKFLOW_DAGS["contract-renewal"],
    BUSINESS_WORKFLOW_DAGS["tech-architecture-review"],
  ],
  sales: [
    BUSINESS_WORKFLOW_DAGS["inbound-lead-qualification"],
    BUSINESS_WORKFLOW_DAGS["deal-stage-advancement"],
    BUSINESS_WORKFLOW_DAGS["pipeline-velocity-forecast"],
    BUSINESS_WORKFLOW_DAGS["win-loss-synthesis"],
  ],
  engineering: [
    BUSINESS_WORKFLOW_DAGS["deployment-verification"],
    BUSINESS_WORKFLOW_DAGS["incident-postmortem-rca"],
    BUSINESS_WORKFLOW_DAGS["feature-prd-synthesis"],
    BUSINESS_WORKFLOW_DAGS["sprint-backlog-triage"],
  ],
  founder: [
    BUSINESS_WORKFLOW_DAGS["strategic-okr-alignment"],
    BUSINESS_WORKFLOW_DAGS["investor-update-assembly"],
    BUSINESS_WORKFLOW_DAGS["runway-burn-forecaster"],
    BUSINESS_WORKFLOW_DAGS["cross-dept-health-audit"],
  ],
  revops: [
    BUSINESS_WORKFLOW_DAGS["funnel-leakage-analysis"],
    BUSINESS_WORKFLOW_DAGS["commission-quota-simulation"],
    BUSINESS_WORKFLOW_DAGS["crm-data-quality-audit"],
  ],
  support: [
    BUSINESS_WORKFLOW_DAGS["ticket-escalation-triage"],
    BUSINESS_WORKFLOW_DAGS["csat-sentiment-drift"],
    BUSINESS_WORKFLOW_DAGS["incident-kb-synthesis"],
  ],
  marketing: [
    BUSINESS_WORKFLOW_DAGS["campaign-optimization-attribution"],
    BUSINESS_WORKFLOW_DAGS["content-calendar-seo"],
    BUSINESS_WORKFLOW_DAGS["lead-magnet-nurture"],
  ],
  finance: [
    BUSINESS_WORKFLOW_DAGS["ar-collections-followup"],
    BUSINESS_WORKFLOW_DAGS["rev-rec-audit-asc606"],
    BUSINESS_WORKFLOW_DAGS["invoice-threeway-matching"],
  ],
  operations: [
    BUSINESS_WORKFLOW_DAGS["vendor-spend-optimization"],
    BUSINESS_WORKFLOW_DAGS["data-pipeline-freshness-audit"],
    BUSINESS_WORKFLOW_DAGS["soc2-compliance-drift-audit"],
  ],
  humanresources: [
    BUSINESS_WORKFLOW_DAGS["employee-onboarding-provisioning"],
    BUSINESS_WORKFLOW_DAGS["performance-review-coordination"],
    BUSINESS_WORKFLOW_DAGS["team-engagement-attrition-pulse"],
  ],
  legal: [
    BUSINESS_WORKFLOW_DAGS["contract-clause-risk-analysis"],
    BUSINESS_WORKFLOW_DAGS["nda-msa-compliance-review"],
    BUSINESS_WORKFLOW_DAGS["regulatory-obligation-tracking"],
  ],
  personal: [
    BUSINESS_WORKFLOW_DAGS["daily-morning-briefing"],
    BUSINESS_WORKFLOW_DAGS["calendar-focus-optimization"],
    BUSINESS_WORKFLOW_DAGS["action-item-delegation"],
  ],
  general: [],
};

// ─── DOMAIN SPECIALIST AGENTS RESOLUTION ─────────────────────────────────────────

/**
 * Resolves the authorized domain specialist agents for a canonical domain with
 * strict zero cross-department leakage.
 */
function resolveSpecialistAgentsForDomain(domain: CanonicalDomain): AgentDefinition[] {
  switch (domain) {
    case "sales": {
      const salesTwin = DOMAIN_SPECIALIZED_AGENTS.find((a) => a.id === "sales-twin");
      return [
        ...(salesTwin ? [salesTwin] : []),
        DEAL_SENTINEL_AGENT,
      ];
    }
    case "cs": {
      const csTwin = DOMAIN_SPECIALIZED_AGENTS.find((a) => a.id === "cs-twin");
      const accountSuccessTwin = DOMAIN_SPECIALIZED_AGENTS.find(
        (a) => a.id === "account-success-twin"
      );
      const techAccountSuccessTwin = DOMAIN_SPECIALIZED_AGENTS.find(
        (a) => a.id === "technical-account-success-twin"
      );
      return [
        ...(csTwin ? [csTwin] : []),
        ...(accountSuccessTwin ? [accountSuccessTwin] : []),
        ...(techAccountSuccessTwin ? [techAccountSuccessTwin] : []),
        RENEWAL_FORECASTER_AGENT,
      ];
    }
    case "engineering": {
      const engineeringTwin = DOMAIN_SPECIALIZED_AGENTS.find(
        (a) => a.id === "engineering-twin"
      );
      const productTwin = DOMAIN_SPECIALIZED_AGENTS.find((a) => a.id === "product-twin");
      return [
        ...(engineeringTwin ? [engineeringTwin] : []),
        ...(productTwin ? [productTwin] : []),
        BUG_TRIAGE_AGENT,
      ];
    }
    case "founder": {
      const founderTwin = DOMAIN_SPECIALIZED_AGENTS.find((a) => a.id === "founder-twin");
      const biTwin = DOMAIN_SPECIALIZED_AGENTS.find(
        (a) => a.id === "business-intelligence-twin"
      );
      return [
        ...(founderTwin ? [founderTwin] : []),
        ...(biTwin ? [biTwin] : []),
      ];
    }
    case "revops": {
      const revopsTwin = DOMAIN_SPECIALIZED_AGENTS.find((a) => a.id === "revops-twin");
      const biTwin = DOMAIN_SPECIALIZED_AGENTS.find(
        (a) => a.id === "business-intelligence-twin"
      );
      return [
        ...(revopsTwin ? [revopsTwin] : []),
        ...(biTwin ? [biTwin] : []),
      ];
    }
    case "support": {
      const supportTwin = DOMAIN_SPECIALIZED_AGENTS.find((a) => a.id === "support-twin");
      return supportTwin ? [supportTwin] : [];
    }
    case "marketing": {
      const marketingTwin = DOMAIN_SPECIALIZED_AGENTS.find(
        (a) => a.id === "marketing-twin"
      );
      const campaignsTwin = DOMAIN_SPECIALIZED_AGENTS.find(
        (a) => a.id === "campaigns-twin"
      );
      return [
        ...(marketingTwin ? [marketingTwin] : []),
        ...(campaignsTwin ? [campaignsTwin] : []),
      ];
    }
    case "finance": {
      const financeTwin = DOMAIN_SPECIALIZED_AGENTS.find((a) => a.id === "finance-twin");
      return financeTwin ? [financeTwin] : [];
    }
    case "operations": {
      const operationsTwin = DOMAIN_SPECIALIZED_AGENTS.find(
        (a) => a.id === "operations-twin"
      );
      const opsTwin = DOMAIN_SPECIALIZED_AGENTS.find((a) => a.id === "ops-twin");
      return [
        ...(operationsTwin ? [operationsTwin] : []),
        ...(opsTwin ? [opsTwin] : []),
      ];
    }
    case "humanresources": {
      const operationsTwin = DOMAIN_SPECIALIZED_AGENTS.find(
        (a) => a.id === "operations-twin"
      );
      return operationsTwin ? [operationsTwin] : [];
    }
    case "legal": {
      const operationsTwin = DOMAIN_SPECIALIZED_AGENTS.find(
        (a) => a.id === "operations-twin"
      );
      return operationsTwin ? [operationsTwin] : [];
    }
    case "personal":
    case "general":
    default:
      return [];
  }
}

/**
 * Resolves the primary twin for a canonical domain.
 */
function resolvePrimaryTwinForDomain(
  domain: CanonicalDomain,
  specialists: AgentDefinition[]
): AgentDefinition | undefined {
  if (domain === "sales") return specialists.find((a) => a.id === "sales-twin");
  if (domain === "cs") return specialists.find((a) => a.id === "cs-twin" || a.id === "account-success-twin");
  if (domain === "engineering") return specialists.find((a) => a.id === "engineering-twin");
  if (domain === "founder") return specialists.find((a) => a.id === "founder-twin");
  if (domain === "revops") return specialists.find((a) => a.id === "revops-twin");
  if (domain === "support") return specialists.find((a) => a.id === "support-twin");
  if (domain === "marketing") return specialists.find((a) => a.id === "marketing-twin");
  if (domain === "finance") return specialists.find((a) => a.id === "finance-twin");
  if (domain === "operations") return specialists.find((a) => a.id === "operations-twin");
  if (domain === "humanresources") return specialists.find((a) => a.id === "operations-twin");
  if (domain === "legal") return specialists.find((a) => a.id === "operations-twin");
  return undefined;
}

// ─── MAIN PROVISIONER FUNCTION ──────────────────────────────────────────────────

/**
 * Executive, founder, and platform ownership roles authorized for multi-domain oversight.
 */
const MULTI_DOMAIN_ROLES = new Set([
  "founder",
  "executive",
  "ceo",
  "platform-owner",
  "owner",
  "admin",
  "superadmin",
]);

/**
 * Safely looks up a key in a dictionary avoiding prototype collision and prototype pollution.
 */
function getSafeDomain(
  map: Record<string, CanonicalDomain>,
  key: string
): CanonicalDomain | undefined {
  if (key && Object.prototype.hasOwnProperty.call(map, key)) {
    const val = map[key];
    if (typeof val === "string") {
      return val;
    }
  }
  return undefined;
}

/**
 * Normalizes input role and domain into canonical domain representation.
 * Enforces:
 * - Safe type handling for non-string inputs (Defect C)
 * - Prototype pollution / collision protection on dictionary lookups (Defect B)
 * - Zero cross-department authority leakage by binding specific roles to their
 *   authorized canonical domain, falling back to role domain on conflict (Defect A)
 */
export function normalizeDomainAndRole(
  role?: string | null,
  domain?: string | null
): { normalizedRole: string; canonicalDomain: CanonicalDomain; rawDomain: string } {
  // 1. Defect C: Safely handle non-string inputs (numbers, booleans, objects)
  const cleanRole = (typeof role === "string" ? role : "").toLowerCase().trim();
  const cleanDomain = (typeof domain === "string" ? domain : "").toLowerCase().trim();

  // 2. Defect B: Safely guard dictionary lookups preventing prototype pollution
  const requestedDomain =
    getSafeDomain(DOMAIN_ALIAS_MAP, cleanDomain) ||
    getSafeDomain(ROLE_TO_DOMAIN_MAP, cleanDomain);

  const roleCanonicalDomain =
    getSafeDomain(ROLE_TO_DOMAIN_MAP, cleanRole) ||
    getSafeDomain(DOMAIN_ALIAS_MAP, cleanRole);

  // 3. Defect A: Authority validation & cross-department leakage prevention
  let canonicalDomain: CanonicalDomain = "general";

  if (cleanRole && roleCanonicalDomain) {
    const isMultiDomain =
      MULTI_DOMAIN_ROLES.has(cleanRole) || roleCanonicalDomain === "founder";

    if (isMultiDomain) {
      // Executive / founder / platform owner roles have broad multi-domain access
      canonicalDomain = requestedDomain || roleCanonicalDomain;
    } else {
      // Department-specific roles (sales-rep, cs-manager, engineering, etc.)
      // If requested domain aligns with authorized role domain, allow it.
      // Otherwise, fallback strictly to role's canonical domain.
      if (requestedDomain && requestedDomain === roleCanonicalDomain) {
        canonicalDomain = requestedDomain;
      } else {
        canonicalDomain = roleCanonicalDomain;
      }
    }
  } else if (requestedDomain) {
    canonicalDomain = requestedDomain;
  } else if (roleCanonicalDomain) {
    canonicalDomain = roleCanonicalDomain;
  }

  const normalizedRole = cleanRole || (canonicalDomain !== "general" ? canonicalDomain : "member");

  // Prevent cross-department authority leakage in rawDomain as well
  const isUnauthorizedCrossAccess =
    cleanRole &&
    roleCanonicalDomain &&
    !MULTI_DOMAIN_ROLES.has(cleanRole) &&
    roleCanonicalDomain !== "founder" &&
    requestedDomain &&
    requestedDomain !== roleCanonicalDomain;

  const rawDomain = isUnauthorizedCrossAccess
    ? canonicalDomain
    : cleanDomain || (canonicalDomain !== "general" ? canonicalDomain : "general");

  return { normalizedRole, canonicalDomain, rawDomain };
}

/**
 * Resolves the complete Role × Domain Triad for an authenticated session.
 *
 * Symmetrically consumed by:
 * - Human Workbench (apps/web/components/l1/shared/editable-domain-view.tsx):
 *   Hydrates domain workflow quick actions & slash commands.
 * - AI Twin Workbench (apps/web/components/workbench/surfaces/twin-work-surface.tsx):
 *   Hydrates autonomous goals and specialist agent mesh.
 *
 * Invariant: Returns all 7 Core System Agents universally, and filters domain
 * specialists, skills, and business DAGs with ZERO cross-department leakage.
 */
export function resolveRoleDomainTriad(
  role?: string | null,
  domain?: string | null
): RoleDomainTriad {
  const { normalizedRole, canonicalDomain, rawDomain } = normalizeDomainAndRole(role, domain);

  // 1. Core System Agents: always universally included
  const core = CORE_SYSTEM_AGENTS;

  // 2. Domain Specialists: strictly filtered by normalized domain
  const domainSpecialists = resolveSpecialistAgentsForDomain(canonicalDomain);

  // 3. Primary Twin: role's principal counterpart
  const primaryTwin = resolvePrimaryTwinForDomain(canonicalDomain, domainSpecialists);

  // 4. Skills & Semantic MCP Tools
  const skillPacks = DOMAIN_SKILL_PACKS[canonicalDomain] || DOMAIN_SKILL_PACKS.general;
  const mcpTools = DOMAIN_MCP_TOOLS[canonicalDomain] || DOMAIN_MCP_TOOLS.general;

  // 5. Pre-wired Business Workflow DAGs
  const workflows = DOMAIN_WORKFLOWS_MAP[canonicalDomain] || [];

  return {
    role: normalizedRole,
    domain: rawDomain,
    agents: {
      core,
      domainSpecialists,
      primaryTwin,
    },
    skills: {
      packs: skillPacks,
      mcpTools,
    },
    workflows,
  };
}
