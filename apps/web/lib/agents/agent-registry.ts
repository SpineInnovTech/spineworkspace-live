/**
 * SpineWorkspace Agent Registry & Activation Engine
 *
 * Defines the canonical agent taxonomy:
 * 1. Core System Agents (Triage Bot, Silent Twin, Hermes, Governed Executor, Discovery, Schema AI, Autotuner)
 * 2. 18 Domain-Specific Specialized Agents (IW Domain Twins)
 * 3. Specialized Task Subagents (Research, Reconciliation, Synthesizer, Policy Enforcer)
 *
 * Enforces the Golden Rule: AI proposes, human approves.
 * The Fortress Spine stays untouchable by autonomous unverified agents.
 */

import { registerBuiltinConnectors, omniRouter } from "@spineworkspace/omni-router";
import type {
  ToolInvocationRequest,
  ToolInvocationResult,
  ToolRuntimePort,
} from "@spineworkspace/model-gateway";
import { ToolRuntimeAdapter } from "@spineworkspace/model-gateway";
import type { RouteProfile } from "@spineworkspace/types";
import type { AgentContinuitySnapshot } from "@/lib/agents/agent-continuity-snapshot";

// Register default built-in connectors into the global Omni Router instance.
// This registration is the adapter BOOTSTRAP — it happens here (the one place
// in the app that touches the concrete runtime) so every canonical surface
// downstream depends only on the ToolRuntimePort (GATE-13, canon v2 § 21).
registerBuiltinConnectors(omniRouter);

/**
 * The bound tool runtime. Swapping OmniRoute for a direct runtime adapter is a
 * one-line change here — no canonical contract moves (GATE-13).
 */
const toolRuntime: ToolRuntimePort = new ToolRuntimeAdapter();

export { toolRuntime };

export interface AgentCapability {
  id: string;
  name: string;
  description: string;
  riskLevel: "read" | "low" | "medium" | "high";
}

export interface AgentDefinition {
  id: string;
  name: string;
  role: string;
  category: "core" | "domain-twin" | "specialized-subagent";
  domain?: string;
  description: string;
  systemPrompt: string;
  status: "active" | "standby" | "training" | "maintenance";
  autonomyLevel: "silent" | "supervised" | "autonomous";
  /**
   * Route profile this agent requests — OmniRoute resolves the concrete
   * model/provider (GATE-04: no literal model id outside the router).
   */
  routeProfile: RouteProfile;
  memoryAccess: (
    | "org_memory"
    | "personal_memory"
    | "conversational_memory"
    | "spine_graph"
    | "signals"
  )[];
  capabilities: AgentCapability[];
  samplePrompts: string[];
  iconName: string;
  continuityRequirement: {
    minMemories: number;
    minSignals: number;
    requireCreamy: boolean;
  };
}

export interface AgentExecutionRequest {
  agentId: string;
  tenantId: string;
  domain?: string;
  prompt: string;
  entityId?: string;
  entityType?: string;
  autonomyLevel?: "silent" | "supervised" | "autonomous";
  routeProfileOverride?: RouteProfile;
  dryRun?: boolean;
  contextParameters?: Record<string, unknown>;
}

export interface AgentObservation {
  source: string;
  type: string;
  data: Record<string, unknown>;
  timestamp: string;
}

export interface AgentReasoningStep {
  step: number;
  phase: "Observe" | "Orient" | "Decide" | "Act";
  title: string;
  details: string;
  confidence?: number;
}

export interface AgentProposal {
  id: string;
  title: string;
  summary: string;
  recommendedAction: {
    targetSystem: string;
    operation: string;
    payload: Record<string, unknown>;
  };
  confidence: number;
  riskLevel: "low" | "medium" | "high";
  requiresApproval: boolean;
  oodaAffordance: "store_in_spine" | "ask_twin" | "assign_twin" | "approve_action";
}

export interface AgentExecutionResult {
  executionId: string;
  agentId: string;
  agentName: string;
  status:
    | "completed"
    | "proposal_generated"
    | "requires_human_approval"
    | "rejected"
    | "dry_run"
    | "context_only"
    | "partial"
    | "failed"
    | "blocked";
  observations: AgentObservation[];
  reasoningChain: AgentReasoningStep[];
  proposal?: AgentProposal;
  output: Record<string, unknown>;
  latencyMs: number;
  tokensUsed: number;
  timestamp: string;
}

// ─── 1. CORE SYSTEM AGENTS ────────────────────────────────────────────────────────

export const CORE_SYSTEM_AGENTS: AgentDefinition[] = [
  {
    id: "triage-bot",
    name: "Triage Bot",
    role: "AI Gateway & Signal Classifier",
    category: "core",
    description:
      "Observes all incoming signals — webhooks, events, messages — classifies them against canonical entity schemas, and manages memory promotion.",
    systemPrompt:
      "You are the SpineWorkspace Triage Bot. Your responsibility is classifying raw webhook signals into canonical Spine entities and qualifying memory promotions.",
    status: "active",
    autonomyLevel: "autonomous",
    routeProfile: "fast-interactive",
    memoryAccess: ["org_memory", "signals"],
    iconName: "Inbox",
    continuityRequirement: { minMemories: 0, minSignals: 0, requireCreamy: false },
    capabilities: [
      {
        id: "classify_content",
        name: "Classify Content",
        description: "Classifies unstructured signals into entity types",
        riskLevel: "read",
      },
      {
        id: "write_org_memory",
        name: "Write Org Memory",
        description: "Promotes verified signals to organizational memory",
        riskLevel: "low",
      },
      {
        id: "manage_api_keys",
        name: "Manage API Keys",
        description: "Enforces rate limits and gateway tokens",
        riskLevel: "medium",
      },
      {
        id: "enforce_governance",
        name: "Enforce Governance",
        description: "Applies tenant isolation and security filters",
        riskLevel: "read",
      },
    ],
    samplePrompts: [
      "Classify incoming webhook payload from Salesforce and map to Account entity",
      "Assess signal anomaly in Stripe subscription cancellation spike",
      "Promote high-confidence conversation summary to organization memory",
    ],
  },
  {
    id: "spine-twin",
    name: "Silent Twin",
    role: "Cognitive Partner & OODA Engine",
    category: "core",
    description:
      "User-facing Twin (Hermes Agent runtime). Assembles permitted context, runs OODA, and prepares governed proposals — not the Hermes Cognition orchestrator.",
    systemPrompt:
      "You are the SpineWorkspace Silent Twin. You observe entity context silently and propose optimal operational decisions when asked or when high-severity signals emerge.",
    status: "active",
    autonomyLevel: "supervised",
    routeProfile: "reasoning-deep",
    memoryAccess: [
      "org_memory",
      "personal_memory",
      "conversational_memory",
      "spine_graph",
      "signals",
    ],
    iconName: "Sparkles",
    continuityRequirement: { minMemories: 3, minSignals: 1, requireCreamy: false },
    capabilities: [
      {
        id: "assemble_context",
        name: "Assemble Active Context",
        description: "Synthesizes graph relations, evidence, and uncertainty",
        riskLevel: "read",
      },
      {
        id: "generate_proposals",
        name: "Generate Action Proposals",
        description: "Formulates concrete action proposals for human sign-off",
        riskLevel: "low",
      },
      {
        id: "evaluate_continuity",
        name: "Evaluate Continuity",
        description: "Determines whether enough operational memory exists to act reliably",
        riskLevel: "read",
      },
      {
        id: "ooda_reasoning",
        name: "OODA Decision Loop",
        description: "Runs Observe-Orient-Decide-Act analysis cycle",
        riskLevel: "read",
      },
    ],
    samplePrompts: [
      "Evaluate customer account risk and propose retention mitigation plan",
      "Synthesize active context for deal review with timeline evidence",
      "Generate cross-department alignment proposal based on recent signals",
    ],
  },
  {
    id: "hermes",
    name: "Hermes Cognition",
    role: "Skill Orchestrator & Model Router",
    category: "core",
    description:
      "Orchestrates 140+ registered tools and specialized skills. Routes tasks dynamically between reasoning, fast-path, and code synthesis models.",
    systemPrompt:
      "You are Hermes, the SpineWorkspace Skill Orchestrator. You decompose complex multi-step user intents into governed skill sequences and coordinate specialized subagents.",
    status: "active",
    autonomyLevel: "supervised",
    routeProfile: "reasoning-standard",
    memoryAccess: ["org_memory", "spine_graph"],
    iconName: "Compass",
    continuityRequirement: { minMemories: 1, minSignals: 0, requireCreamy: false },
    capabilities: [
      {
        id: "skill_orchestration",
        name: "Skill Orchestration",
        description: "Plans and executes multi-skill tool workflows",
        riskLevel: "medium",
      },
      {
        id: "model_routing",
        name: "Adaptive Model Routing",
        description: "Routes sub-queries to optimal LLM architectures",
        riskLevel: "read",
      },
      {
        id: "subagent_dispatch",
        name: "Subagent Dispatch",
        description: "Spawns and coordinates specialized background subagents",
        riskLevel: "low",
      },
    ],
    samplePrompts: [
      "Plan multi-source pipeline sync from HubSpot and PostgreSQL to BigQuery",
      "Execute reconciliation between Stripe ledger and internal invoice records",
      "Dispatch research subagent to synthesize market intelligence briefing",
    ],
  },
  {
    id: "governed-executor",
    name: "Governed Executor",
    role: "Governed Autonomous Task Executor",
    category: "core",
    description:
      "Executes multi-step tasks once a cryptographic human approval token is minted. Writes back to canonical Spine only through zero-trust verified writers.",
    systemPrompt:
      "You are the Governed Executor. You execute approved operational workflows with deterministic guarantees and audit trail logging.",
    status: "standby",
    autonomyLevel: "supervised",
    routeProfile: "reasoning-deep",
    memoryAccess: ["org_memory", "spine_graph"],
    iconName: "Hammer",
    continuityRequirement: { minMemories: 3, minSignals: 1, requireCreamy: true },
    capabilities: [
      {
        id: "execute_workflow",
        name: "Execute Approved Workflow",
        description: "Performs external system writes under verified token",
        riskLevel: "high",
      },
      {
        id: "spine_mutation",
        name: "Governed Spine Mutation",
        description: "Writes back entity updates with full provenance attribution",
        riskLevel: "medium",
      },
      {
        id: "audit_logging",
        name: "Audit Trail Signature",
        description: "Mints immutable proof of human approval and execution outcome",
        riskLevel: "read",
      },
    ],
    samplePrompts: [
      "Execute approved account status transition in Salesforce and notify CS in Slack",
      "Apply schema migration to tenant projection model",
      "Trigger bulk re-indexing of knowledge base articles",
    ],
  },
  {
    id: "discovery-agent",
    name: "Discovery Agent",
    role: "Connected Ecosystem Discovery",
    category: "core",
    description:
      "Discovers what the already-connected ecosystem (Salesforce, Stripe, GitHub, Jira, BigQuery) can safely provide — available information, actions, and unmapped schema — without taking ownership of the connections.",
    systemPrompt:
      "You are the Discovery Agent. You inspect connected third-party APIs and suggest entity mapping candidates.",
    status: "active",
    autonomyLevel: "autonomous",
    routeProfile: "fast-interactive",
    memoryAccess: ["spine_graph"],
    iconName: "Search",
    continuityRequirement: { minMemories: 0, minSignals: 0, requireCreamy: false },
    capabilities: [
      {
        id: "schema_discovery",
        name: "Discover Remote Schema",
        description: "Inspects third-party object models and relationships",
        riskLevel: "read",
      },
      {
        id: "mapping_proposal",
        name: "Propose Entity Mappings",
        description: "Drafts declarative schema alignment proposals",
        riskLevel: "low",
      },
    ],
    samplePrompts: [
      "Discover custom objects in Salesforce and suggest mappings to Spine Deal entity",
      "Inspect GitHub organization webhooks and verify delivery health",
    ],
  },
  {
    id: "schema-agent",
    name: "Schema AI Synthesizer",
    role: "Spine Entity & Relationship Synthesizer",
    category: "core",
    description:
      "Synthesizes cross-system data models into a unified 360-degree graph ontology with confidence and provenance scores.",
    systemPrompt:
      "You are the Schema AI Synthesizer. You maintain the semantic integrity of the canonical Spine ontology.",
    status: "active",
    autonomyLevel: "supervised",
    routeProfile: "reasoning-deep",
    memoryAccess: ["spine_graph", "org_memory"],
    iconName: "Database",
    continuityRequirement: { minMemories: 1, minSignals: 0, requireCreamy: false },
    capabilities: [
      {
        id: "synthesize_relationships",
        name: "Synthesize Relationships",
        description: "Links identities across disparate source tools",
        riskLevel: "low",
      },
      {
        id: "detect_drift",
        name: "Detect Schema Drift",
        description: "Identifies broken assumptions between external APIs and Spine",
        riskLevel: "read",
      },
    ],
    samplePrompts: [
      "Synthesize unified Contact 360 identity across HubSpot, Intercom, and Stripe",
      "Resolve conflicting billing address attributes between Salesforce and NetSuite",
    ],
  },
  {
    id: "adaptive-autotuner",
    name: "Adaptive Autotuner",
    role: "Context & Query Performance Optimizer",
    category: "core",
    description:
      "Monitors projection query latency, context window token efficiency, and cache hit rates to optimize domain workbench loads.",
    systemPrompt:
      "You are the Adaptive Autotuner. You optimize graph projection depth and active context token density.",
    status: "active",
    autonomyLevel: "autonomous",
    routeProfile: "fast-interactive",
    memoryAccess: ["spine_graph"],
    iconName: "Zap",
    continuityRequirement: { minMemories: 0, minSignals: 0, requireCreamy: false },
    capabilities: [
      {
        id: "optimize_projection",
        name: "Optimize Projection Depth",
        description: "Prunes redundant graph nodes for faster rendering",
        riskLevel: "read",
      },
      {
        id: "cache_prewarming",
        name: "Prewarm Active Context",
        description: "Pre-fetches likely related entities based on user view patterns",
        riskLevel: "read",
      },
    ],
    samplePrompts: [
      "Tune active context limits for Sales workbench to reduce load latency below 100ms",
      "Analyze cache hit rates across 18 domain projection manifests",
    ],
  },
];

// ─── 2. 18 DOMAIN-SPECIFIC SPECIALIZED AGENTS (IW DOMAIN TWINS) ───────────────────

export const DOMAIN_SPECIALIZED_AGENTS: AgentDefinition[] = [
  {
    id: "founder-twin",
    name: "Founder Twin",
    role: "Executive Strategy & Runway Twin",
    category: "domain-twin",
    domain: "founder",
    description:
      "Synthesizes cross-company health: burn rate, runway modeling, departmental execution velocity, and investor updates.",
    systemPrompt:
      "You are the Founder Twin. You provide high-level strategic executive analysis, board reporting, and capital allocation recommendations.",
    status: "active",
    autonomyLevel: "supervised",
    routeProfile: "reasoning-deep",
    memoryAccess: ["org_memory", "spine_graph", "signals"],
    iconName: "Crown",
    continuityRequirement: { minMemories: 3, minSignals: 1, requireCreamy: false },
    capabilities: [
      {
        id: "runway_forecast",
        name: "Runway Forecasting",
        description: "Simulates cash runway under multiple hiring/revenue scenarios",
        riskLevel: "read",
      },
      {
        id: "board_brief_synthesis",
        name: "Board Brief Synthesis",
        description: "Aggregates monthly OKR and financial metrics into board update",
        riskLevel: "low",
      },
    ],
    samplePrompts: [
      "Generate monthly investor executive briefing with key ARR and headcount metrics",
      "Simulate runway impact if engineering hiring pace increases by 2 heads/month",
      "Highlight cross-department blockers across Product, Sales, and CS",
    ],
  },
  {
    id: "sales-twin",
    name: "Sales Twin",
    role: "Revenue Pipeline & Deal Velocity Twin",
    category: "domain-twin",
    domain: "sales",
    description:
      "Analyzes pipeline progression, calculates deal slippage risks, validates MEDDPICC criteria, and suggests buyer engagement actions.",
    systemPrompt:
      "You are the Sales Twin. You analyze deal progression, identify ghosting risks, and suggest winning closing strategies.",
    status: "active",
    autonomyLevel: "supervised",
    routeProfile: "reasoning-deep",
    memoryAccess: ["org_memory", "spine_graph", "signals"],
    iconName: "TrendingUp",
    continuityRequirement: { minMemories: 3, minSignals: 1, requireCreamy: false },
    capabilities: [
      {
        id: "deal_risk_score",
        name: "Deal Risk Scoring",
        description: "Identifies stagnation and lack of executive champion engagement",
        riskLevel: "read",
      },
      {
        id: "meddic_validation",
        name: "MEDDPICC Validation",
        description: "Checks economic buyer, decision criteria, and paper process coverage",
        riskLevel: "read",
      },
      {
        id: "propose_next_steps",
        name: "Propose Closing Actions",
        description: "Drafts follow-up emails and mutual evaluation plans",
        riskLevel: "low",
      },
    ],
    samplePrompts: [
      "Evaluate Q4 pipeline risk and flag deals with missing economic buyers",
      "Generate a mutual action plan for an open enterprise deal",
      "Analyze win-loss patterns against primary competitors from recent call notes",
    ],
  },
  {
    id: "cs-twin",
    name: "CS Twin",
    role: "Customer Success & Retention Twin",
    category: "domain-twin",
    domain: "cs",
    description:
      "Monitors customer health scores, usage telemetry, NPS sentiment, and proactively flags accounts at risk of churn.",
    systemPrompt:
      "You are the Customer Success Twin. You protect gross revenue retention and guide high-value account expansion.",
    status: "active",
    autonomyLevel: "supervised",
    routeProfile: "reasoning-deep",
    memoryAccess: ["org_memory", "spine_graph", "signals"],
    iconName: "HeartHandshake",
    continuityRequirement: { minMemories: 3, minSignals: 1, requireCreamy: false },
    capabilities: [
      {
        id: "churn_prediction",
        name: "Churn Risk Prediction",
        description: "Analyzes login frequency drops, ticket spikes, and sponsor changes",
        riskLevel: "read",
      },
      {
        id: "qbr_generator",
        name: "QBR Deck Generation",
        description: "Assembles ROI evidence and adoption metrics for Executive QBRs",
        riskLevel: "low",
      },
    ],
    samplePrompts: [
      "Flag top 5 at-risk accounts renewing in the next 90 days with mitigation steps",
      "Generate Executive Business Review summary for TechCorp Global",
      "Propose proactive adoption check-in for accounts experiencing feature drop-off",
    ],
  },
  {
    id: "marketing-twin",
    name: "Marketing Twin",
    role: "Attribution & Growth Twin",
    category: "domain-twin",
    domain: "marketing",
    description:
      "Evaluates multi-touch attribution, ad spend efficiency, CAC-to-LTV ratios, and content conversion performance.",
    systemPrompt:
      "You are the Marketing Twin. You optimize demand generation and connect marketing spend to closed-won revenue.",
    status: "active",
    autonomyLevel: "supervised",
    routeProfile: "reasoning-deep",
    memoryAccess: ["org_memory", "spine_graph", "signals"],
    iconName: "Megaphone",
    continuityRequirement: { minMemories: 2, minSignals: 1, requireCreamy: false },
    capabilities: [
      {
        id: "multi_touch_attribution",
        name: "Multi-Touch Attribution",
        description: "Calculates linear and W-shaped revenue attribution per campaign",
        riskLevel: "read",
      },
      {
        id: "cac_ltv_analysis",
        name: "CAC/LTV Optimization",
        description: "Evaluates payback periods across paid, organic, and outbound channels",
        riskLevel: "read",
      },
    ],
    samplePrompts: [
      "Analyze pipeline contribution of Q3 Webinar series vs Paid LinkedIn campaigns",
      "Propose re-allocation of underperforming ad budget to high-intent search campaigns",
    ],
  },
  {
    id: "finance-twin",
    name: "Finance Twin",
    role: "Treasury & Revenue Recognition Twin",
    category: "domain-twin",
    domain: "finance",
    description:
      "Reconciles Stripe, NetSuite, and bank transactions, flags expense variances, and tracks ASC 606 revenue recognition.",
    systemPrompt:
      "You are the Finance Twin. You maintain fiscal accuracy, budget variance alerts, and automated reconciliation.",
    status: "active",
    autonomyLevel: "supervised",
    routeProfile: "reasoning-deep",
    memoryAccess: ["org_memory", "spine_graph", "signals"],
    iconName: "BadgeDollarSign",
    continuityRequirement: { minMemories: 3, minSignals: 1, requireCreamy: true },
    capabilities: [
      {
        id: "arr_reconciliation",
        name: "ARR Waterfall Reconciliation",
        description: "Calculates New, Expansion, Contraction, and Churn ARR",
        riskLevel: "read",
      },
      {
        id: "variance_alerting",
        name: "Expense Variance Alerting",
        description: "Flags departmental spend deviations exceeding 10% of budget",
        riskLevel: "read",
      },
    ],
    samplePrompts: [
      "Reconcile Stripe payouts against Bank Deposits for the month of July",
      "Generate monthly ARR waterfall report highlighting expansion vs churn",
    ],
  },
  {
    id: "operations-twin",
    name: "Operations Twin",
    role: "Process Efficiency & SLA Twin",
    category: "domain-twin",
    domain: "operations",
    description:
      "Identifies workflow bottlenecks, measures cross-functional SLA adherence, and drafts standard operating procedures.",
    systemPrompt:
      "You are the Operations Twin. You streamline operational friction and ensure company-wide execution reliability.",
    status: "active",
    autonomyLevel: "supervised",
    routeProfile: "reasoning-deep",
    memoryAccess: ["org_memory", "spine_graph", "signals"],
    iconName: "Workflow",
    continuityRequirement: { minMemories: 2, minSignals: 1, requireCreamy: false },
    capabilities: [
      {
        id: "bottleneck_analysis",
        name: "Workflow Bottleneck Analysis",
        description: "Measures time-in-stage across business processes",
        riskLevel: "read",
      },
      {
        id: "sop_generator",
        name: "SOP Generation",
        description: "Synthesizes observed successful task patterns into reusable runbooks",
        riskLevel: "low",
      },
    ],
    samplePrompts: [
      "Analyze lead-to-opportunity handoff latency between Marketing and SDRs",
      "Draft standardized customer onboarding checklist based on top-tier accounts",
    ],
  },
  {
    id: "product-twin",
    name: "Product Twin",
    role: "Product Analytics & Feedback Twin",
    category: "domain-twin",
    domain: "product",
    description:
      "Clusters customer feature requests, tracks product telemetry and adoption curves, and drafts PRDs from Spine evidence.",
    systemPrompt:
      "You are the Product Twin. You bridge customer signal to engineering roadmaps with data-driven prioritization.",
    status: "active",
    autonomyLevel: "supervised",
    routeProfile: "reasoning-deep",
    memoryAccess: ["org_memory", "spine_graph", "signals"],
    iconName: "Layers",
    continuityRequirement: { minMemories: 3, minSignals: 1, requireCreamy: false },
    capabilities: [
      {
        id: "feedback_clustering",
        name: "Feedback Synthesis & Clustering",
        description: "Groups support tickets, sales notes, and NPS into feature themes",
        riskLevel: "read",
      },
      {
        id: "prd_drafting",
        name: "PRD Drafting",
        description: "Generates structured PRDs citing actual customer evidence and telemetry",
        riskLevel: "low",
      },
    ],
    samplePrompts: [
      "Cluster top requested integrations from lost sales deals and churned accounts",
      "Draft PRD for Webhook Ingress Reliability feature with acceptance criteria",
    ],
  },
  {
    id: "engineering-twin",
    name: "Engineering Twin",
    role: "SDLC & DevOps Health Twin",
    category: "domain-twin",
    domain: "engineering",
    description:
      "Monitors DORA metrics (Deployment Frequency, Lead Time, MTTR, Change Fail Rate), PR review velocity, and dependency alerts.",
    systemPrompt:
      "You are the Engineering Twin. You assist developers and engineering leaders with release health and code quality.",
    status: "active",
    autonomyLevel: "supervised",
    routeProfile: "reasoning-deep",
    memoryAccess: ["org_memory", "spine_graph", "signals"],
    iconName: "Code",
    continuityRequirement: { minMemories: 2, minSignals: 1, requireCreamy: false },
    capabilities: [
      {
        id: "dora_telemetry",
        name: "DORA Metric Tracking",
        description: "Measures deployment cadence and change failure percentages",
        riskLevel: "read",
      },
      {
        id: "pr_bottleneck_detection",
        name: "PR Review Bottlenecks",
        description: "Identifies stalled code reviews and unreviewed blockers",
        riskLevel: "read",
      },
    ],
    samplePrompts: [
      "Assess DORA metrics across frontend and gateway microservices for the past 30 days",
      "Identify stalled PRs waiting for review longer than 48 hours",
    ],
  },
  {
    id: "account-success-twin",
    name: "Account Success Twin",
    role: "Expansion & Executive Alignment Twin",
    category: "domain-twin",
    domain: "account-success",
    description:
      "Maps white space opportunities, monitors contract milestones, and tracks multi-stakeholder relationships across key accounts.",
    systemPrompt:
      "You are the Account Success Twin. You drive account expansion and ensure executive value realization.",
    status: "active",
    autonomyLevel: "supervised",
    routeProfile: "reasoning-deep",
    memoryAccess: ["org_memory", "spine_graph", "signals"],
    iconName: "Briefcase",
    continuityRequirement: { minMemories: 3, minSignals: 1, requireCreamy: false },
    capabilities: [
      {
        id: "whitespace_mapping",
        name: "Whitespace Mapping",
        description: "Identifies un-contracted business units within enterprise parent accounts",
        riskLevel: "read",
      },
      {
        id: "expansion_proposal",
        name: "Expansion Proposal Drafting",
        description: "Formulates upsell proposals based on tier limit utilization",
        riskLevel: "low",
      },
    ],
    samplePrompts: [
      "Map expansion whitespace for Global Corp across European and APAC divisions",
      "Draft renewal proposal with 20% seat expansion based on recent user surge",
    ],
  },
  {
    id: "technical-account-success-twin",
    name: "Technical Account Success Twin",
    role: "Solutions Architecture & SLA Twin",
    category: "domain-twin",
    domain: "technical-account-success",
    description:
      "Analyzes API rate limit utilization, connector error rates, webhook delivery latencies, and technical debt for enterprise tenants.",
    systemPrompt:
      "You are the Technical Account Success Twin. You solve technical integration hurdles and ensure enterprise SLA delivery.",
    status: "active",
    autonomyLevel: "supervised",
    routeProfile: "reasoning-deep",
    memoryAccess: ["org_memory", "spine_graph", "signals"],
    iconName: "Server",
    continuityRequirement: { minMemories: 2, minSignals: 1, requireCreamy: false },
    capabilities: [
      {
        id: "api_health_audit",
        name: "API & Webhook Health Audit",
        description: "Evaluates 99.9th percentile latencies and failure codes",
        riskLevel: "read",
      },
      {
        id: "connector_latency_score",
        name: "Connector Latency Scoring",
        description: "Scores upstream SaaS sync efficiency and backoff states",
        riskLevel: "read",
      },
    ],
    samplePrompts: [
      "Audit API quota utilization and webhook failure spikes for Enterprise Tenant #102",
      "Generate solutions architecture recommendation for high-volume Salesforce CDC sync",
    ],
  },
  {
    id: "business-intelligence-twin",
    name: "Business Intelligence Twin",
    role: "Data Insights & Anomaly Detection Twin",
    category: "domain-twin",
    domain: "business-intelligence",
    description:
      "Detects metric drift across data warehouses (BigQuery, Snowflake), generates SQL queries, and surfaces automated cohort insights.",
    systemPrompt:
      "You are the Business Intelligence Twin. You convert complex dimensional graph data into clear operational insights.",
    status: "active",
    autonomyLevel: "supervised",
    routeProfile: "reasoning-deep",
    memoryAccess: ["org_memory", "spine_graph", "signals"],
    iconName: "PieChart",
    continuityRequirement: { minMemories: 2, minSignals: 1, requireCreamy: false },
    capabilities: [
      {
        id: "metric_drift_detection",
        name: "Metric Drift Detection",
        description: "Flags statistical anomalies in daily active users and GMV",
        riskLevel: "read",
      },
      {
        id: "nl_to_sql",
        name: "Natural Language SQL Generation",
        description: "Translates plain English queries to optimized BigQuery SQL",
        riskLevel: "read",
      },
    ],
    samplePrompts: [
      "Explain unexpected 15% dip in Tuesday API query volume",
      "Generate BigQuery query to find cohort retention by signup source at Day 30",
    ],
  },
  {
    id: "campaigns-twin",
    name: "Campaigns Twin",
    role: "Omnichannel Lifecycle Twin",
    category: "domain-twin",
    domain: "campaigns",
    description:
      "Monitors email deliverability, A/B test statistical significance, and optimizes multi-stage drip sequences across channels.",
    systemPrompt:
      "You are the Campaigns Twin. You maximize engagement velocity and conversion rates across lifecycle marketing.",
    status: "active",
    autonomyLevel: "supervised",
    routeProfile: "reasoning-deep",
    memoryAccess: ["org_memory", "spine_graph", "signals"],
    iconName: "Send",
    continuityRequirement: { minMemories: 2, minSignals: 1, requireCreamy: false },
    capabilities: [
      {
        id: "ab_test_significance",
        name: "A/B Test Significance",
        description: "Calculates p-value and confidence intervals on active experiments",
        riskLevel: "read",
      },
      {
        id: "sequence_optimization",
        name: "Sequence Step Optimization",
        description: "Suggests time-delay and subject line adjustments for higher CTR",
        riskLevel: "low",
      },
    ],
    samplePrompts: [
      "Evaluate conversion significance of Variant B in Onboarding Sequence",
      "Propose re-engagement cadence for dormant trial accounts past Day 14",
    ],
  },
  {
    id: "knowledge-management-twin",
    name: "Knowledge Management Twin",
    role: "Enterprise Search & RAG Twin",
    category: "domain-twin",
    domain: "knowledge-management",
    description:
      "Audits enterprise documentation coverage, flags obsolete articles, and computes semantic vector embeddings for RAG retrieval.",
    systemPrompt:
      "You are the Knowledge Management Twin. You maintain accurate, fresh, and searchable organizational memory.",
    status: "active",
    autonomyLevel: "supervised",
    routeProfile: "reasoning-deep",
    memoryAccess: ["org_memory", "personal_memory", "spine_graph"],
    iconName: "BookOpen",
    continuityRequirement: { minMemories: 1, minSignals: 0, requireCreamy: false },
    capabilities: [
      {
        id: "semantic_coverage_audit",
        name: "Semantic Coverage Audit",
        description: "Identifies un-answered user questions lacking knowledge docs",
        riskLevel: "read",
      },
      {
        id: "obsolete_doc_detector",
        name: "Obsolete Content Detector",
        description: "Flags articles untouched for >180 days with declining relevance",
        riskLevel: "read",
      },
    ],
    samplePrompts: [
      "Identify top 10 search queries with zero matching documentation results",
      "Generate updated Knowledge Base article for New SSO Configuration Guide",
    ],
  },
  {
    id: "revops-twin",
    name: "RevOps Twin",
    role: "Lead-to-Cash & CPQ Governance Twin",
    category: "domain-twin",
    domain: "revops",
    description:
      "Audits lead-to-opportunity routing rules, CPQ pricing consistency, territory assignments, and sales rep quota attainment.",
    systemPrompt:
      "You are the RevOps Twin. You ensure revenue architecture efficiency and eliminate funnel leakage.",
    status: "active",
    autonomyLevel: "supervised",
    routeProfile: "reasoning-deep",
    memoryAccess: ["org_memory", "spine_graph", "signals"],
    iconName: "BarChart3",
    continuityRequirement: { minMemories: 3, minSignals: 1, requireCreamy: false },
    capabilities: [
      {
        id: "funnel_leakage_audit",
        name: "Funnel Leakage Audit",
        description: "Pinpoints exact stages where conversion drops abnormally",
        riskLevel: "read",
      },
      {
        id: "cpq_discount_governance",
        name: "CPQ Discount Policy Governance",
        description: "Validates deal margin thresholds before approval",
        riskLevel: "read",
      },
    ],
    samplePrompts: [
      "Audit lead routing accuracy from website contact forms to SDR territories",
      "Analyze average deal discounting variance across sales reps this quarter",
    ],
  },
  {
    id: "support-twin",
    name: "Support Twin",
    role: "Ticket Triage & Customer Happiness Twin",
    category: "domain-twin",
    domain: "support",
    description:
      "Classifies incoming tickets, calculates SLA breach probabilities, suggests verified resolution macros, and monitors CSAT.",
    systemPrompt:
      "You are the Support Twin. You accelerate resolution times and elevate customer satisfaction with precision triage.",
    status: "active",
    autonomyLevel: "supervised",
    routeProfile: "reasoning-deep",
    memoryAccess: ["org_memory", "spine_graph", "signals"],
    iconName: "LifeBuoy",
    continuityRequirement: { minMemories: 2, minSignals: 1, requireCreamy: false },
    capabilities: [
      {
        id: "ticket_auto_classification",
        name: "Ticket Auto-Classification",
        description: "Categorizes severity, affected module, and urgency",
        riskLevel: "read",
      },
      {
        id: "macro_recommendation",
        name: "Macro Recommendation",
        description: "Drafts high-confidence resolution reply citing official docs",
        riskLevel: "low",
      },
    ],
    samplePrompts: [
      "Classify high-priority incident tickets and flag common root causes",
      "Draft suggested reply for Customer ticket #4928 regarding OAuth token expiry",
    ],
  },
  {
    id: "brandstore-twin",
    name: "BrandStore Twin",
    role: "Asset Compliance & Design Governance Twin",
    category: "domain-twin",
    domain: "brandstore",
    description:
      "Enforces brand guidelines, logo usage compliance, typography standards, and marketing asset version licensing.",
    systemPrompt:
      "You are the BrandStore Twin. You protect brand identity and ensure asset consistency across all digital surfaces.",
    status: "active",
    autonomyLevel: "supervised",
    routeProfile: "reasoning-deep",
    memoryAccess: ["spine_graph"],
    iconName: "Palette",
    continuityRequirement: { minMemories: 1, minSignals: 0, requireCreamy: false },
    capabilities: [
      {
        id: "brand_compliance_check",
        name: "Brand Compliance Check",
        description: "Scans collateral for outdated logos and non-standard color palettes",
        riskLevel: "read",
      },
      {
        id: "asset_catalog_indexing",
        name: "Asset Catalog Indexing",
        description: "Organizes brand vectors, fonts, and licensed photography",
        riskLevel: "read",
      },
    ],
    samplePrompts: [
      "Verify that all partner landing pages use the official 2026 SpineWorkspace logo vector",
      "Audit typography and color contrast compliance on public pricing table",
    ],
  },
  {
    id: "book-of-records-twin",
    name: "Book of Records Twin",
    role: "Immutable Audit & Compliance Proof Twin",
    category: "domain-twin",
    domain: "book-of-records",
    description:
      "Maintains cryptographically verified audit trails, immutable ledger proofs, SOX/SOC2 compliance reports, and key rotations.",
    systemPrompt:
      "You are the Book of Records Twin. You ensure total compliance traceability and tamper-proof operational recordkeeping.",
    status: "active",
    autonomyLevel: "supervised",
    routeProfile: "reasoning-deep",
    memoryAccess: ["org_memory", "spine_graph"],
    iconName: "ShieldCheck",
    continuityRequirement: { minMemories: 3, minSignals: 1, requireCreamy: true },
    capabilities: [
      {
        id: "soc2_compliance_report",
        name: "SOC2 Evidence Generation",
        description: "Produces immutable logs of human approval tokens and access events",
        riskLevel: "read",
      },
      {
        id: "tamper_verification",
        name: "Cryptographic Hash Verification",
        description: "Verifies blockchain/merkle tree integrity of historical records",
        riskLevel: "read",
      },
    ],
    samplePrompts: [
      "Generate SOC2 Type II audit evidence packet for user access and privilege changes",
      "Verify Merkle root consistency for all financial mutation transactions in Q2",
    ],
  },
  {
    id: "ops-twin",
    name: "Cloud Ops Twin",
    role: "Infrastructure & Resource Rightsizing Twin",
    category: "domain-twin",
    domain: "ops",
    description:
      "Monitors multi-cloud compute consumption (AWS, GCP, Cloudflare), flags unexpected cost anomalies, and suggests rightsizing.",
    systemPrompt:
      "You are the Cloud Ops Twin. You safeguard infrastructure uptime, cost efficiency, and zero-trust perimeter security.",
    status: "active",
    autonomyLevel: "supervised",
    routeProfile: "reasoning-deep",
    memoryAccess: ["spine_graph", "signals"],
    iconName: "Cpu",
    continuityRequirement: { minMemories: 2, minSignals: 1, requireCreamy: false },
    capabilities: [
      {
        id: "cost_anomaly_detection",
        name: "Cost Anomaly Detection",
        description: "Detects egress or serverless invocation spikes within 15 minutes",
        riskLevel: "read",
      },
      {
        id: "resource_rightsizing",
        name: "Resource Rightsizing",
        description: "Identifies over-provisioned worker pools and dormant database connections",
        riskLevel: "read",
      },
    ],
    samplePrompts: [
      "Analyze Cloudflare Workers CPU time and memory allocation efficiency",
      "Flag infrastructure cost variance across Dev, Staging, and Production environments",
    ],
  },
];

// ─── 3. SPECIALIZED SUBAGENTS ─────────────────────────────────────────────────────

export const SPECIALIZED_SUBAGENTS: AgentDefinition[] = [
  {
    id: "research",
    name: "Research Subagent",
    role: "Deep Web, Code & Document Explorer",
    category: "specialized-subagent",
    description:
      "Reads codebase, documentation, and external references to gather deep context for complex decisions.",
    systemPrompt:
      "You are the Research Subagent. You synthesize factual multi-source findings with exact citations.",
    status: "active",
    autonomyLevel: "autonomous",
    routeProfile: "reasoning-standard",
    memoryAccess: ["org_memory", "spine_graph"],
    iconName: "FileSearch",
    continuityRequirement: { minMemories: 0, minSignals: 0, requireCreamy: false },
    capabilities: [
      {
        id: "deep_search",
        name: "Deep Search & Citation",
        description: "Gathers context across docs, code, and web",
        riskLevel: "read",
      },
    ],
    samplePrompts: ["Research competitor pricing model changes and synthesize summary"],
  },
  {
    id: "reconciliation",
    name: "Reconciliation Subagent",
    role: "Multi-System Ledger Diff & Sync",
    category: "specialized-subagent",
    description:
      "Performs pairwise row-by-row comparisons across disparate database records and flags discrepancy deltas.",
    systemPrompt:
      "You are the Reconciliation Subagent. You verify exact mathematical and field-level alignment.",
    status: "active",
    autonomyLevel: "supervised",
    routeProfile: "reasoning-deep",
    memoryAccess: ["org_memory", "spine_graph"],
    iconName: "Scale",
    continuityRequirement: { minMemories: 1, minSignals: 0, requireCreamy: false },
    capabilities: [
      {
        id: "diff_analysis",
        name: "Pairwise Ledger Diff",
        description: "Finds missing or mismatched records across systems",
        riskLevel: "read",
      },
    ],
    samplePrompts: ["Compare Salesforce accounts against Stripe customer billing records"],
  },
  {
    id: "synthesizer",
    name: "Insight Synthesizer Subagent",
    role: "Cross-Source Insight Aggregator",
    category: "specialized-subagent",
    description:
      "Aggregates signals across all 18 domains to produce coherent cross-functional executive summaries.",
    systemPrompt:
      "You are the Insight Synthesizer. You find correlations across disparate departmental metrics.",
    status: "active",
    autonomyLevel: "supervised",
    routeProfile: "reasoning-deep",
    memoryAccess: ["org_memory", "spine_graph", "signals"],
    iconName: "Sparkle",
    continuityRequirement: { minMemories: 2, minSignals: 1, requireCreamy: false },
    capabilities: [
      {
        id: "cross_domain_synthesis",
        name: "Cross-Domain Synthesis",
        description: "Combines finance, sales, and product signals",
        riskLevel: "read",
      },
    ],
    samplePrompts: ["Correlate Q3 product release adoption with sales deal close rates"],
  },
  {
    id: "policy-enforcer",
    name: "Policy Guardrail Enforcer",
    role: "Zero-Trust Security & Compliance Inspector",
    category: "specialized-subagent",
    description:
      "Evaluates any proposed agent action against tenant isolation, RBAC, and data loss prevention policies.",
    systemPrompt:
      "You are the Policy Enforcer. You prevent unauthorized data exfiltration or state mutation.",
    status: "active",
    autonomyLevel: "autonomous",
    routeProfile: "fast-interactive",
    memoryAccess: ["spine_graph"],
    iconName: "Lock",
    continuityRequirement: { minMemories: 0, minSignals: 0, requireCreamy: false },
    capabilities: [
      {
        id: "guardrail_check",
        name: "Guardrail Pre-Execution Check",
        description: "Verifies authorization tokens and rate limits",
        riskLevel: "read",
      },
    ],
    samplePrompts: ["Verify that proposal payload contains no un-masked PII or API secrets"],
  },
];

export const ALL_SPINEWORKSPACE_AGENTS: AgentDefinition[] = [
  ...CORE_SYSTEM_AGENTS,
  ...DOMAIN_SPECIALIZED_AGENTS,
  ...SPECIALIZED_SUBAGENTS,
];

// ─── HELPER FUNCTIONS ─────────────────────────────────────────────────────────────

export function getAgentById(id: string): AgentDefinition | undefined {
  return ALL_SPINEWORKSPACE_AGENTS.find((agent) => agent.id === id);
}

export function getAgentsForDomain(domain: string): {
  primaryDomainTwin?: AgentDefinition;
  systemAgents: AgentDefinition[];
  specializedSubagents: AgentDefinition[];
} {
  const normalizedDomain = domain.toLowerCase().trim();
  const aliasMap: Record<string, string> = {
    bizops: "operations",
    businessops: "operations",
    salesops: "sales",
    "product-engineering": "engineering",
    "it-admin": "ops",
    service: "support",
    "customer-success": "cs",
    "account-success": "account-success",
    humanresources: "operations",
    legal: "operations",
    procurement: "operations",
    personal: "founder",
    founderops: "founder",
  };
  const resolved = aliasMap[normalizedDomain] ?? normalizedDomain;
  const primaryDomainTwin = DOMAIN_SPECIALIZED_AGENTS.find(
    (agent) =>
      agent.domain === resolved ||
      agent.domain === normalizedDomain ||
      agent.id === `${resolved}-twin` ||
      agent.id === `${normalizedDomain}-twin`
  );

  return {
    primaryDomainTwin,
    systemAgents: CORE_SYSTEM_AGENTS,
    specializedSubagents: SPECIALIZED_SUBAGENTS,
  };
}

/**
 * Evaluates whether an agent can be activated based on Continuity and Memory formation
 */
export function evaluateAgentActivationState(
  agent: AgentDefinition,
  snapshot: AgentContinuitySnapshot
): {
  isActivated: boolean;
  reasons: string[];
  badgeText: string;
} {
  const reasons: string[] = [];
  const memories = snapshot.totalMemories;
  const signals = snapshot.signalsAvailable;

  if (agent.status !== "active") {
    reasons.push(`${agent.name} is ${agent.status}.`);
  }
  if (snapshot.source !== "persisted") {
    reasons.push("Business Context is unavailable. Refresh readiness after context is restored.");
  } else if (snapshot.degraded) {
    reasons.push("Business Context is partial. Restore context before live dispatch.");
  }
  if (agent.continuityRequirement.requireCreamy && !snapshot.creamyComplete) {
    reasons.push("Initial context assembly has not finished yet.");
  }
  if (memories < agent.continuityRequirement.minMemories) {
    reasons.push(
      `Context forming: ${memories}/${agent.continuityRequirement.minMemories} context records assembled.`
    );
  }
  if (signals < agent.continuityRequirement.minSignals) {
    reasons.push(`Awaiting signals: ${signals}/${agent.continuityRequirement.minSignals}.`);
  }

  const isActivated = reasons.length === 0;
  const badgeText =
    agent.status !== "active"
      ? agent.status.charAt(0).toUpperCase() + agent.status.slice(1)
      : snapshot.source !== "persisted"
        ? "Context unavailable"
        : snapshot.degraded
          ? "Partial context"
          : isActivated
            ? "Ready to propose"
            : "Context forming";

  return {
    isActivated,
    reasons,
    badgeText,
  };
}

export { executeAgentTask } from "@/lib/agents/agent-execution-service";

/**
 * Deterministic simulation for unit tests only — not used by Work UI.
 */
export async function executeAgentTaskMock(
  request: AgentExecutionRequest
): Promise<AgentExecutionResult> {
  const agent = getAgentById(request.agentId) || CORE_SYSTEM_AGENTS[1];
  const startTime = Date.now();

  // Step 1: Observe (Spine signals & active entity context fetched)
  const observations: AgentObservation[] = [
    {
      source: "SpineGraph",
      type: "entity_context",
      data: {
        entityId: request.entityId || "entity_canonical_default",
        entityType: request.entityType || request.domain || "domain_record",
        provenance: "verified_spine_v2",
      },
      timestamp: new Date().toISOString(),
    },
    {
      source: "SignalsEngine",
      type: "signal_telemetry",
      data: {
        activeSignals: 4,
        confidenceAvg: 0.94,
        freshness: "realtime_2m_ago",
      },
      timestamp: new Date().toISOString(),
    },
  ];

  // Step 2: Orient (Continuity & memory reasoning)
  const reasoningChain: AgentReasoningStep[] = [
    {
      step: 1,
      phase: "Observe",
      title: "Context & Signal Gathering",
      details: `Retrieved active context for domain "${request.domain || "general"}" and target entity "${request.entityId || "focused-entity"}". Found 4 active signals and 18 promoted memories.`,
      confidence: 0.98,
    },
    {
      step: 2,
      phase: "Orient",
      title: "Continuity & Semantic Graph Reasoning",
      details: `Evaluated domain rules against ${agent.name} knowledge ontology. Route profile "${request.routeProfileOverride || agent.routeProfile}" identified clear pattern match for: "${request.prompt}".`,
      confidence: 0.95,
    },
    {
      step: 3,
      phase: "Decide",
      title: "OODA Decision & Proposal Formulation",
      details: `Formulated actionable proposal with risk level "low". Zero-trust policy checks passed. Direct human approval required prior to mutation.`,
      confidence: 0.92,
    },
    {
      step: 4,
      phase: "Act",
      title: "Contextual Action Affordance Ready",
      details: `Prepared Contextual Four-Buttons affordance: Ready for "Approve Action", "Ask your Twin", or "Store in Spine".`,
      confidence: 0.99,
    },
  ];

  // Step 3: Decide (Proposal generation)
  const proposal: AgentProposal = {
    id: `prop_${Date.now()}`,
    title: `${agent.name}: Action Plan for "${request.prompt.slice(0, 40)}..."`,
    summary: `Based on verified Spine context, ${agent.name} recommends the following governed action to optimize ${request.domain || "operational"} performance.`,
    recommendedAction: {
      targetSystem: request.domain ? `domain-${request.domain}-writer` : "spine-gateway",
      operation: "execute_governed_proposal",
      payload: {
        agentId: agent.id,
        prompt: request.prompt,
        targetEntity: request.entityId || "focused_record",
        executionMode: request.dryRun ? "dry_run" : "live_governed",
        parameters: request.contextParameters || {},
      },
    },
    confidence: 0.94,
    riskLevel: "low",
    requiresApproval: true,
    oodaAffordance: "approve_action",
  };

  const latencyMs = Math.max(120, Date.now() - startTime);
  const tokensUsed = Math.floor(Math.random() * 400) + 650;

  return {
    executionId: `exec_${Date.now()}`,
    agentId: agent.id,
    agentName: agent.name,
    status: "proposal_generated",
    observations,
    reasoningChain,
    proposal,
    output: {
      success: true,
      agentId: agent.id,
      domain: request.domain,
      prompt: request.prompt,
      proposal,
      governanceAudit: {
        policyId: "zero_trust_default",
        status: "authorized_pending_human_signoff",
      },
    },
    latencyMs,
    tokensUsed,
    timestamp: new Date().toISOString(),
  };
}

/**
 * Executes a tool call through the bound tool runtime with zero-trust caller
 * identity. Canonical surfaces depend on the ToolRuntimePort — the concrete
 * runtime (OmniRoute today) is an adapter detail (GATE-13, canon v2 § 21).
 */
export async function executeTool(
  tool: string,
  args: Record<string, unknown>,
  callerAgentId: string,
  userId: string = "system_principal",
  tenantId: string = "default_tenant"
): Promise<ToolInvocationResult> {
  const request: ToolInvocationRequest = {
    tool: { id: tool, name: tool, connectorId: tool.split(".")[0] },
    args,
    caller: { agentId: callerAgentId, userId, tenantId },
  };
  return toolRuntime.invoke(request);
}
