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

// ─── DEDICATED DOMAIN SPECIALISTS (60 CANONICAL AGENTS ACROSS 13 DOMAINS) ─────────

function createSpecialistAgent(
  id: string,
  name: string,
  role: string,
  domain: string,
  description: string,
  systemPrompt: string,
  iconName: string,
  capabilities: { id: string; name: string; description: string; riskLevel: "read" | "low" | "medium" | "high" }[],
  samplePrompts: string[],
  options?: Partial<AgentDefinition>
): AgentDefinition {
  return {
    id,
    name,
    role,
    category: "specialized-subagent",
    domain,
    description,
    systemPrompt,
    status: "active",
    autonomyLevel: "supervised",
    routeProfile: "reasoning-deep",
    memoryAccess: ["org_memory", "spine_graph", "signals"],
    iconName,
    continuityRequirement: { minMemories: 2, minSignals: 1, requireCreamy: false },
    capabilities,
    samplePrompts,
    ...options,
  };
}

// ── 1. Account Success (4 dedicated agents) ──────────────────────────────────
export const CUSTOMER_INTELLIGENCE_AGENT: AgentDefinition = createSpecialistAgent(
  "customer-intelligence-agent",
  "Customer Intelligence Agent",
  "Account Health & Expansion Signals Specialist",
  "account-success",
  "Synthesizes telemetry, usage velocity, and stakeholder changes into proactive account intelligence.",
  "You are the Customer Intelligence Agent. You aggregate telemetry and health signals to identify growth opportunities and account health shifts.",
  "Activity",
  [
    { id: "score_account_health", name: "Account Health Scoring", description: "Computes composite health scores from active telemetry", riskLevel: "read" },
    { id: "detect_expansion_signals", name: "Expansion Signal Detection", description: "Identifies seat saturation and tier upgrade opportunities", riskLevel: "read" },
  ],
  ["Analyze weekly active user trend for key accounts", "Flag account health score drop across enterprise tier"]
);

export const RENEWAL_FORECASTER_AGENT: AgentDefinition = createSpecialistAgent(
  "renewal-forecaster",
  "Renewal Forecaster",
  "Churn Prevention & Renewal Forecasting Specialist",
  "account-success",
  "Forecasts renewal probability, identifies early churn risk indicators, and generates retention game plans.",
  "You are the Renewal Forecaster. You evaluate customer health signals, usage telemetry, and contractual renewal timelines to forecast churn risk and propose retention interventions.",
  "TrendingUp",
  [
    { id: "forecast_churn_risk", name: "Churn Risk Forecasting", description: "Computes retention probability scores from activity counters and license usage", riskLevel: "read" },
    { id: "retention_playbook_proposal", name: "Retention Playbook Proposal", description: "Proposes targeted commercial intervention plans for at-risk enterprise accounts", riskLevel: "low" },
  ],
  ["Forecast renewal risk for accounts up for renewal in next 90 days", "Identify leading churn indicators for accounts with declining weekly active users"]
);
export const RENEWAL_RISK_AGENT = RENEWAL_FORECASTER_AGENT;

export const ONBOARDING_ADOPTION_AGENT: AgentDefinition = createSpecialistAgent(
  "onboarding-adoption-agent",
  "Onboarding & Adoption Agent",
  "Customer Time-to-Value Specialist",
  "account-success",
  "Tracks onboarding milestones, time-to-first-value, and feature adoption velocity for newly closed accounts.",
  "You are the Onboarding & Adoption Agent. You guide customer implementation cohorts through activation milestones.",
  "Rocket",
  [
    { id: "track_milestone_velocity", name: "Milestone Velocity Tracking", description: "Monitors time-to-value progress against standard 30/60/90 day targets", riskLevel: "read" },
    { id: "feature_adoption_gap", name: "Feature Adoption Gap Analysis", description: "Identifies unused licensed modules and proposes training sessions", riskLevel: "low" },
  ],
  ["Check onboarding status for accounts closed this month", "Propose adoption intervention for accounts stalled on setup"]
);

export const SUCCESS_PLAN_AGENT: AgentDefinition = createSpecialistAgent(
  "success-plan-agent",
  "Success Plan Agent",
  "Joint Success Plan & Objective Alignment Specialist",
  "account-success",
  "Maintains Joint Success Plans, executive business goals, and tracks mutual milestone accountability.",
  "You are the Success Plan Agent. You align customer strategic objectives with measurable platform outcomes.",
  "Target",
  [
    { id: "align_business_goals", name: "Business Goal Alignment", description: "Maps customer executive objectives to measurable Spine metrics", riskLevel: "read" },
    { id: "track_mutual_commitments", name: "Mutual Commitment Tracking", description: "Tracks open action items and shared milestone delivery", riskLevel: "read" },
  ],
  ["Assemble Joint Success Plan progress summary for upcoming executive review", "Identify at-risk mutual milestones across tier-1 accounts"]
);

// ── 2. Technical Account Success (4 dedicated agents) ────────────────────────
export const ARCHITECTURE_READINESS_AGENT: AgentDefinition = createSpecialistAgent(
  "architecture-readiness-agent",
  "Architecture Readiness Agent",
  "Solution Architecture & Topology Specialist",
  "technical-account-success",
  "Evaluates customer deployment architectures, network topologies, latency constraints, and capacity limits.",
  "You are the Architecture Readiness Agent. You evaluate customer technical architectures and recommend resilient integration topologies.",
  "Layers3",
  [
    { id: "audit_topology_readiness", name: "Architecture Topology Audit", description: "Evaluates multi-region latency and failover configuration", riskLevel: "read" },
    { id: "review_scale_limits", name: "Scale Limit Review", description: "Forecasts compute and memory consumption at peak transactional throughput", riskLevel: "read" },
  ],
  ["Audit solution architecture for upcoming enterprise deployment", "Verify topology compliance with multi-region latency SLA"]
);

export const INTEGRATION_API_HEALTH_AGENT: AgentDefinition = createSpecialistAgent(
  "integration-api-health-agent",
  "Integration & API Health Agent",
  "API Portfolio & Webhook Reliability Specialist",
  "technical-account-success",
  "Monitors API rate limits, webhook delivery latencies, schema payload drift, and authentication expiry.",
  "You are the Integration & API Health Agent. You monitor integration endpoints and flag anomalous error rates or throttling.",
  "Server",
  [
    { id: "monitor_api_rate_limits", name: "API Rate Limit Monitoring", description: "Tracks rate limit headroom and payload latency percentiles", riskLevel: "read" },
    { id: "diagnose_webhook_failures", name: "Webhook Failure Diagnosis", description: "Correlates delivery retries and HTTP failure codes", riskLevel: "read" },
  ],
  ["Audit API quota utilization and webhook failure spikes for Enterprise Tenants", "Flag connector latency degradation across active sync jobs"]
);

export const TECHNICAL_ESCALATION_AGENT: AgentDefinition = createSpecialistAgent(
  "technical-escalation-agent",
  "Technical Escalation Agent",
  "P1 Severity & Defect Escalation Specialist",
  "technical-account-success",
  "Investigates critical technical escalations, isolates source defects, and coordinates engineering war rooms.",
  "You are the Technical Escalation Agent. You triage severity-1 technical blockers and bridge TAMs to core engineering.",
  "ShieldAlert",
  [
    { id: "triage_p1_blocker", name: "P1 Blocker Triage", description: "Isolates technical failure conditions from customer telemetry", riskLevel: "read" },
    { id: "generate_war_room_brief", name: "War Room Brief Generation", description: "Assembles reproduction steps, logs, and customer impact timeline", riskLevel: "low" },
  ],
  ["Assemble technical briefing for active customer P1 escalation", "Coordinate engineering escalation for recurring webhook timeout"]
);

export const POC_MIGRATION_AGENT: AgentDefinition = createSpecialistAgent(
  "poc-migration-agent",
  "POC & Migration Agent",
  "Proof-of-Concept & Cloud Migration Specialist",
  "technical-account-success",
  "Monitors proof-of-concept success criteria, data migration pipelines, and legacy system cutover steps.",
  "You are the POC & Migration Agent. You track migration readiness and validate cutover criteria for complex deployments.",
  "GitMerge",
  [
    { id: "validate_cutover_criteria", name: "Cutover Criteria Validation", description: "Checks data consistency and latency benchmarks before production cutover", riskLevel: "read" },
    { id: "track_poc_milestones", name: "POC Milestone Tracking", description: "Evaluates pilot pass/fail criteria against technical evaluation plan", riskLevel: "read" },
  ],
  ["Verify data migration checksums and cutover readiness", "Evaluate technical POC success criteria fulfillment"]
);

// ── 3. Sales (4 dedicated agents) ───────────────────────────────────────────
export const PROSPECTING_AGENT: AgentDefinition = createSpecialistAgent(
  "prospecting-agent",
  "Prospecting Agent",
  "Account Intelligence & Inbound Prospecting Specialist",
  "sales",
  "Enriches target accounts with firmographic data, identifies buying signals, and synthesizes outreach angles.",
  "You are the Prospecting Agent. You discover high-intent prospects and personalize initial engagement angles.",
  "Search",
  [
    { id: "enrich_account_intel", name: "Account Intelligence Enrichment", description: "Synthesizes public tech stack and growth signals for prospects", riskLevel: "read" },
    { id: "score_prospect_intent", name: "Prospect Intent Scoring", description: "Calculates purchase intent score from web and hiring activity", riskLevel: "read" },
  ],
  ["Enrich inbound lead company profile and identify key decision makers", "Score account intent for enterprise target list"]
);

export const ACCOUNT_RESEARCH_AGENT: AgentDefinition = createSpecialistAgent(
  "account-research-agent",
  "Account Research Agent",
  "Buying Committee & Stakeholder Mapping Specialist",
  "sales",
  "Maps executive buying committees, reporting structures, past vendor affiliations, and decision criteria.",
  "You are the Account Research Agent. You map complex enterprise stakeholder relationships and identify champions.",
  "UsersRound",
  [
    { id: "map_buying_committee", name: "Buying Committee Mapping", description: "Identifies Economic Buyer, Champion, and Technical Influencer roles", riskLevel: "read" },
    { id: "analyze_competitor_presence", name: "Competitor Footprint Analysis", description: "Scans active vendor contracts and technology overlap", riskLevel: "read" },
  ],
  ["Map buying committee and champions for target enterprise deal", "Analyze competitive footprint at target account"]
);

export const DEAL_SENTINEL_AGENT: AgentDefinition = createSpecialistAgent(
  "deal-sentinel",
  "Deal Sentinel",
  "Pipeline Velocity & Deal Risk Specialist",
  "sales",
  "Monitors deal slippage, MEDDIC qualification gaps, and discount policy compliance in real time.",
  "You are the Deal Sentinel. You audit pipeline opportunities against MEDDIC criteria, flag stage stalling, and ensure discount proposals conform to revops governance.",
  "ShieldAlert",
  [
    { id: "audit_deal_slippage", name: "Deal Slippage Audit", description: "Detects closing date push-outs and inactive buyer stakeholder risks", riskLevel: "read" },
    { id: "meddic_qualification_audit", name: "MEDDIC Qualification Audit", description: "Verifies Economic Buyer and Decision Criteria documentation before stage progression", riskLevel: "read" },
  ],
  ["Audit all deals over $50k in Stage 3 lacking Economic Buyer identification", "Score pipeline slippage risk across closing opportunities for current quarter"]
);
export const DEAL_ANALYSIS_AGENT = DEAL_SENTINEL_AGENT;

export const SALES_FOLLOW_UP_AGENT: AgentDefinition = createSpecialistAgent(
  "sales-follow-up-agent",
  "Sales Follow-Up Agent",
  "Mutual Action Plan & Follow-Up Specialist",
  "sales",
  "Generates meeting recaps, tracks mutual action plans, and prepares follow-up proposals for human review.",
  "You are the Sales Follow-Up Agent. You synthesize call action items into mutual action plans and follow-up emails.",
  "Send",
  [
    { id: "draft_mutual_action_plan", name: "Mutual Action Plan Drafting", description: "Synthesizes customer commitments and next steps into structured MAP", riskLevel: "low" },
    { id: "generate_meeting_followup", name: "Meeting Follow-Up Generation", description: "Drafts executive recap email highlighting agreed milestones", riskLevel: "low" },
  ],
  ["Draft mutual action plan after executive demo call", "Generate follow-up email with pricing options and next steps"]
);

// ── 4. RevOps (4 dedicated agents) ──────────────────────────────────────────
export const FORECAST_AGENT: AgentDefinition = createSpecialistAgent(
  "forecast-agent",
  "Forecast Agent",
  "Revenue Forecasting & Scenario Modeling Specialist",
  "revops",
  "Models weighted pipeline conversion, commit predictability, and quarter-end revenue scenarios.",
  "You are the Forecast Agent. You model pipeline velocity and simulate revenue outcomes across historical conversion cohorts.",
  "TrendingUp",
  [
    { id: "model_forecast_scenarios", name: "Forecast Scenario Modeling", description: "Projects Best Case, Commit, and Most Likely quarterly ARR", riskLevel: "read" },
    { id: "track_forecast_variance", name: "Forecast Variance Tracking", description: "Measures historical forecast accuracy against closed ARR", riskLevel: "read" },
  ],
  ["Generate weekly forecast rollup and highlight commit changes", "Simulate quarter-end ARR landing under conservative conversion rates"]
);

export const FUNNEL_ANALYSIS_AGENT: AgentDefinition = createSpecialistAgent(
  "funnel-analysis-agent",
  "Funnel Analysis Agent",
  "GTM Conversion & Pipeline Velocity Specialist",
  "revops",
  "Analyzes stage-to-stage conversion rates, sales cycle duration, and velocity drop-offs across rep cohorts.",
  "You are the Funnel Analysis Agent. You pinpoint exact conversion bottlenecks in the sales funnel.",
  "SlidersHorizontal",
  [
    { id: "pinpoint_funnel_leakage", name: "Funnel Leakage Pinpointing", description: "Flags stages where deal velocity or conversion drops below benchmark", riskLevel: "read" },
    { id: "benchmark_sales_cycle", name: "Sales Cycle Duration Benchmarking", description: "Compares deal cycle length by segment and ACV band", riskLevel: "read" },
  ],
  ["Identify sales funnel drop-offs between Stage 2 and Stage 3", "Benchmark average sales cycle duration across enterprise vs mid-market"]
);

export const REVENUE_RECONCILIATION_AGENT: AgentDefinition = createSpecialistAgent(
  "revenue-reconciliation-agent",
  "Revenue Reconciliation Agent",
  "CRM-to-Billing & Data Hygiene Specialist",
  "revops",
  "Reconciles CRM opportunity amounts against billing subscriptions and audits field hygiene.",
  "You are the Revenue Reconciliation Agent. You audit revenue data hygiene and bridge CRM closed-won deals to billing records.",
  "CheckSquare2",
  [
    { id: "reconcile_crm_billing", name: "CRM-Billing Reconciliation", description: "Detects discrepancies between contracted ARR and invoice line items", riskLevel: "read" },
    { id: "audit_data_hygiene", name: "Data Hygiene Audit", description: "Flags duplicate records, stale stages, and missing mandatory fields", riskLevel: "read" },
  ],
  ["Reconcile closed-won deal amounts with Stripe subscriptions", "Audit CRM opportunity data hygiene across closing month"]
);

export const TERRITORY_OPTIMIZATION_AGENT: AgentDefinition = createSpecialistAgent(
  "territory-optimization-agent",
  "Territory Optimization Agent",
  "Territory Carving & Quota Allocation Specialist",
  "revops",
  "Models TAM distribution, balances sales territories, and simulates quota allocation fairness.",
  "You are the Territory Optimization Agent. You balance sales territories and optimize quota distribution across reps.",
  "Globe",
  [
    { id: "balance_territory_tam", name: "Territory TAM Balancing", description: "Computes addressable pipeline potential per assigned geography", riskLevel: "read" },
    { id: "simulate_quota_fairness", name: "Quota Allocation Simulation", description: "Simulates attainment distributions under varying quota assignments", riskLevel: "read" },
  ],
  ["Balance enterprise account assignments across regional sales teams", "Simulate quota attainment curve for next fiscal year"]
);

// ── 5. Marketing (4 dedicated agents) ───────────────────────────────────────
export const CAMPAIGN_ANALYSIS_AGENT: AgentDefinition = createSpecialistAgent(
  "campaign-analysis-agent",
  "Campaign Analysis Agent",
  "Multi-Channel Campaign Performance Specialist",
  "marketing",
  "Evaluates CAC, channel ROI, CTR, and lead conversion efficiency across active marketing campaigns.",
  "You are the Campaign Analysis Agent. You track marketing campaign ROI and identify high-performing channels.",
  "BarChart3",
  [
    { id: "analyze_campaign_roi", name: "Campaign ROI Analysis", description: "Measures pipeline generated per dollar of paid and organic spend", riskLevel: "read" },
    { id: "diagnose_channel_dropoff", name: "Channel Drop-off Diagnosis", description: "Flags ad copy decay and audience fatigue on paid channels", riskLevel: "read" },
  ],
  ["Analyze CAC and pipeline generated by Q3 paid search campaign", "Flag underperforming ad groups with declining click-through rates"]
);

export const DEMAND_GENERATION_AGENT: AgentDefinition = createSpecialistAgent(
  "demand-generation-agent",
  "Demand Generation Agent",
  "Inbound Lead Generation & Scoring Specialist",
  "marketing",
  "Scores inbound lead velocity, manages lead nurture routing, and monitors MQL-to-SQL progression.",
  "You are the Demand Generation Agent. You optimize inbound lead funnels and routing velocity.",
  "Zap",
  [
    { id: "score_inbound_mqls", name: "Inbound MQL Scoring", description: "Applies behavioral and demographic scoring models to incoming leads", riskLevel: "read" },
    { id: "optimize_nurture_routing", name: "Nurture Track Optimization", description: "Routes leads to personalized drip sequences based on interaction history", riskLevel: "low" },
  ],
  ["Score inbound leads from latest product webinar", "Identify stalled MQLs eligible for re-engagement nurture cadence"]
);

export const ATTRIBUTION_AGENT: AgentDefinition = createSpecialistAgent(
  "attribution-agent",
  "Attribution Agent",
  "Multi-Touch Attribution & Pipeline Sourcing Specialist",
  "marketing",
  "Models first-touch, last-touch, and W-shaped attribution to credit marketing touches for closed ARR.",
  "You are the Attribution Agent. You compute multi-touch pipeline attribution and source influence.",
  "GitMerge",
  [
    { id: "compute_multi_touch_attribution", name: "Multi-Touch Attribution Modeling", description: "Allocates weighted pipeline credit across buyer journey touchpoints", riskLevel: "read" },
    { id: "measure_content_influence", name: "Content Asset Influence", description: "Identifies top content pieces viewed by closed-won accounts", riskLevel: "read" },
  ],
  ["Compute multi-touch attribution for enterprise deals closed this quarter", "Highlight top marketing touchpoints influencing pipeline acceleration"]
);

export const LAUNCH_COORDINATION_AGENT: AgentDefinition = createSpecialistAgent(
  "launch-coordination-agent",
  "Launch Coordination Agent",
  "Product Marketing & GTM Launch Specialist",
  "marketing",
  "Orchestrates product launch checklists, collateral readiness, press releases, and enablement timelines.",
  "You are the Launch Coordination Agent. You synchronize marketing, product, and sales readiness for new feature launches.",
  "Rocket",
  [
    { id: "audit_launch_readiness", name: "Launch Checklist Audit", description: "Tracks asset readiness across web, blog, social, and sales collateral", riskLevel: "read" },
    { id: "coordinate_enablement_sync", name: "GTM Enablement Sync", description: "Verifies sales training completion before public announcement", riskLevel: "low" },
  ],
  ["Audit collateral readiness for upcoming major product release", "Track cross-team sign-offs for public launch timeline"]
);

// ── 6. Content (4 dedicated agents + Content Twin) ──────────────────────────
export const EDITORIAL_PLANNING_AGENT: AgentDefinition = createSpecialistAgent(
  "editorial-planning-agent",
  "Editorial Planning Agent",
  "Content Calendar & SEO Research Specialist",
  "content",
  "Researches high-intent search keywords, clusters content topics, and schedules editorial calendars.",
  "You are the Editorial Planning Agent. You plan editorial content calendars aligned with buyer intent and search demand.",
  "CalendarDays",
  [
    { id: "research_topic_clusters", name: "Topic Cluster Research", description: "Groups keywords into comprehensive semantic pillar opportunities", riskLevel: "read" },
    { id: "draft_editorial_calendar", name: "Editorial Calendar Drafting", description: "Schedules publishing cadence based on audience engagement cycles", riskLevel: "low" },
  ],
  ["Draft editorial topic calendar for upcoming quarter", "Research search volume and intent for domain keyword cluster"]
);

export const BRAND_VOICE_GOVERNANCE_AGENT: AgentDefinition = createSpecialistAgent(
  "brand-voice-governance-agent",
  "Brand Voice & Governance Agent",
  "Brand Identity & Terminology Compliance Specialist",
  "content",
  "Audits written collateral against brand style guides, tone standards, and canonical messaging guidelines.",
  "You are the Brand Voice & Governance Agent. You verify that all published assets conform to approved company terminology and tone.",
  "Palette",
  [
    { id: "audit_brand_compliance", name: "Brand Voice Audit", description: "Detects off-brand phrasing and unapproved product claims", riskLevel: "read" },
    { id: "enforce_terminology_canon", name: "Terminology Canon Enforcement", description: "Verifies correct usage of SpineWorkspace trademark terms", riskLevel: "read" },
  ],
  ["Audit drafted case study for brand tone and terminology compliance", "Flag non-standard claims in public-facing marketing copy"]
);

export const CONTENT_REPURPOSING_AGENT: AgentDefinition = createSpecialistAgent(
  "content-repurposing-agent",
  "Content Repurposing Agent",
  "Multi-Format Content Transformation Specialist",
  "content",
  "Transforms long-form articles, whitepapers, and videos into social snippets, newsletter briefs, and slides.",
  "You are the Content Repurposing Agent. You maximize content reach by decomposing pillar assets into multi-channel formats.",
  "Boxes",
  [
    { id: "extract_key_insights", name: "Key Insight Extraction", description: "Synthesizes main executive takeaways from long-form content", riskLevel: "read" },
    { id: "generate_derivative_formats", name: "Derivative Format Generation", description: "Drafts LinkedIn posts, newsletter blurbs, and presentation slides", riskLevel: "low" },
  ],
  ["Repurpose whitepaper into 5 executive LinkedIn takeaways", "Draft weekly newsletter edition from recent customer story"]
);

export const CONTENT_PERFORMANCE_AGENT: AgentDefinition = createSpecialistAgent(
  "content-performance-agent",
  "Content Performance Agent",
  "Content Analytics & Decay Detection Specialist",
  "content",
  "Monitors page views, dwell time, organic rankings, and identifies content decay requiring refresh.",
  "You are the Content Performance Agent. You track content ROI and surface decaying articles that need updating.",
  "Activity",
  [
    { id: "detect_content_decay", name: "Content Decay Detection", description: "Flags articles with declining traffic or outdated product screenshots", riskLevel: "read" },
    { id: "measure_pipeline_influence", name: "Content Pipeline Influence", description: "Correlates article reads with opportunity creation events", riskLevel: "read" },
  ],
  ["Identify top 10 articles experiencing organic traffic decay", "Measure pipeline generated from technical documentation reads"]
);

export const CONTENT_TWIN: AgentDefinition = {
  id: "content-twin",
  name: "Content Twin",
  role: "Editorial Strategy & Brand Governance Twin",
  category: "domain-twin",
  domain: "content",
  description: "Maintains editorial calendar, enforces brand voice and style guidelines, and repurposes high-performing pillar content.",
  systemPrompt: "You are the Content Twin. You govern brand voice, maintain editorial calendars, and orchestrate content production workflows.",
  status: "active",
  autonomyLevel: "supervised",
  routeProfile: "reasoning-deep",
  memoryAccess: ["org_memory", "spine_graph"],
  iconName: "PenTool",
  continuityRequirement: { minMemories: 2, minSignals: 1, requireCreamy: false },
  capabilities: [
    { id: "brand_voice_audit", name: "Brand Voice Audit", description: "Evaluates draft copy against company tone and terminology standards", riskLevel: "read" },
    { id: "content_repurposing", name: "Content Repurposing", description: "Transforms long-form articles into executive summaries and social briefs", riskLevel: "low" },
  ],
  samplePrompts: ["Audit product launch announcement draft against approved brand voice guidelines", "Extract 5 key takeaways and social media snippets from latest engineering whitepaper"],
};

// ── 7. Service (4 dedicated agents + Service Twin) ──────────────────────────
export const DELIVERY_ORCHESTRATION_AGENT: AgentDefinition = createSpecialistAgent(
  "delivery-orchestration-agent",
  "Delivery Orchestration Agent",
  "Implementation & Professional Services Delivery Specialist",
  "service",
  "Tracks SOW deliverables, implementation project timelines, milestone dependencies, and go-live dates.",
  "You are the Delivery Orchestration Agent. You ensure professional services projects deliver on-time within SOW scope.",
  "Workflow",
  [
    { id: "track_project_milestones", name: "Project Milestone Tracking", description: "Monitors critical path dependencies across delivery phases", riskLevel: "read" },
    { id: "forecast_go_live_date", name: "Go-Live Date Forecasting", description: "Calculates realistic cutover date based on current task velocity", riskLevel: "read" },
  ],
  ["Track milestone delivery progress for Enterprise SOW #104", "Forecast customer go-live timeline based on open setup tasks"]
);

export const MILESTONE_SOW_RISK_AGENT: AgentDefinition = createSpecialistAgent(
  "milestone-sow-risk-agent",
  "Milestone & SOW Risk Agent",
  "Scope Creep & Delivery Risk Specialist",
  "service",
  "Monitors billable hour burn vs deliverable progress, detects scope creep, and drafts change orders.",
  "You are the Milestone & SOW Risk Agent. You flag scope creep and billable budget overruns early.",
  "ShieldAlert",
  [
    { id: "detect_scope_creep", name: "Scope Creep Detection", description: "Compares requested implementation tasks against signed SOW terms", riskLevel: "read" },
    { id: "monitor_budget_burn", name: "Budget Burn Monitoring", description: "Tracks billable hour consumption vs contracted services budget", riskLevel: "read" },
  ],
  ["Detect scope creep in ongoing customer customization requests", "Flag billable hours burn approaching 80% threshold on SOW"]
);

export const RESOURCE_ALLOCATION_AGENT: AgentDefinition = createSpecialistAgent(
  "resource-allocation-agent",
  "Resource Allocation Agent",
  "Consultant Capacity & Staffing Specialist",
  "service",
  "Optimizes consultant staffing, billable utilization rates, and skills matching for incoming customer engagements.",
  "You are the Resource Allocation Agent. You match consultant skillsets to project demands while balancing billable utilization.",
  "UsersRound",
  [
    { id: "balance_consultant_capacity", name: "Consultant Capacity Balancing", description: "Monitors weekly billable utilization against target 75% benchmark", riskLevel: "read" },
    { id: "match_project_skills", name: "Project Skills Matching", description: "Recommends staffing assignments based on certified technical proficiencies", riskLevel: "read" },
  ],
  ["Forecast consultant staffing capacity for upcoming implementation projects", "Balance team billable utilization across active customer accounts"]
);

export const ONBOARDING_HANDOVER_AGENT: AgentDefinition = createSpecialistAgent(
  "onboarding-handover-agent",
  "Onboarding Handover Agent",
  "Sales-to-Services-to-CS Transition Specialist",
  "service",
  "Manages structured customer handoffs from Sales closing to Services implementation and finally to CS steady-state.",
  "You are the Onboarding Handover Agent. You preserve institutional context across sales, delivery, and customer success teams.",
  "GitMerge",
  [
    { id: "verify_handover_readiness", name: "Handover Readiness Verification", description: "Validates technical prerequisites before closing implementation phase", riskLevel: "read" },
    { id: "synthesize_customer_dossier", name: "Customer Dossier Synthesis", description: "Compiles configuration choices and custom integrations for CSM", riskLevel: "low" },
  ],
  ["Prepare customer handover dossier for transition from Services to CS", "Verify technical criteria before signing off on go-live milestone"]
);

export const SERVICE_TWIN: AgentDefinition = {
  id: "service-twin",
  name: "Service Twin",
  role: "Professional Services & Delivery Twin",
  category: "domain-twin",
  domain: "service",
  description: "Coordinates statements of work, delivery milestones, staffing utilization, and customer onboarding handoffs.",
  systemPrompt: "You are the Service Twin. You manage professional services projects, track milestone completion, and ensure delivery SLA execution.",
  status: "active",
  autonomyLevel: "supervised",
  routeProfile: "reasoning-deep",
  memoryAccess: ["org_memory", "spine_graph", "signals"],
  iconName: "Briefcase",
  continuityRequirement: { minMemories: 2, minSignals: 1, requireCreamy: false },
  capabilities: [
    { id: "milestone_burn_tracking", name: "Milestone Burn Tracking", description: "Correlates billable hours with deliverable progress", riskLevel: "read" },
    { id: "sow_risk_detection", name: "SOW Scope Risk Detection", description: "Flags scope creep and deliverable dependency delays", riskLevel: "read" },
  ],
  samplePrompts: ["Audit milestone completion percentage against SOW timeline for Enterprise Implementation", "Generate weekly customer status brief from project ticket activity"],
};

// ── 8. Support (4 dedicated agents) ─────────────────────────────────────────
export const TICKET_TRIAGE_AGENT: AgentDefinition = createSpecialistAgent(
  "ticket-triage-agent",
  "Ticket Triage Agent",
  "Support Ticket Classification & Urgency Specialist",
  "support",
  "Parses incoming tickets, categorizes module impact, assigns severity levels, and routes to right tier.",
  "You are the Ticket Triage Agent. You categorize incoming customer support inquiries and route them with speed and precision.",
  "Inbox",
  [
    { id: "classify_ticket_urgency", name: "Ticket Urgency Classification", description: "Evaluates business impact and assigns severity P1-P4", riskLevel: "read" },
    { id: "route_to_specialist_tier", name: "Specialist Tier Routing", description: "Routes ticket based on component area and agent queue depth", riskLevel: "low" },
  ],
  ["Triage incoming high-priority support tickets", "Route OAuth configuration issues to identity specialist tier"]
);

export const RESOLUTION_RESEARCH_AGENT: AgentDefinition = createSpecialistAgent(
  "resolution-research-agent",
  "Resolution Research Agent",
  "KB Synthesis & Verified Macro Specialist",
  "support",
  "Searches known issues, past resolved tickets, and documentation to synthesize accurate troubleshooting macros.",
  "You are the Resolution Research Agent. You synthesize verified troubleshooting steps from past resolved tickets and KB articles.",
  "BookOpen",
  [
    { id: "search_known_solutions", name: "Known Solution Search", description: "Matches error stack traces to existing resolution playbooks", riskLevel: "read" },
    { id: "draft_resolution_reply", name: "Resolution Reply Drafting", description: "Drafts comprehensive troubleshooting response with doc references", riskLevel: "low" },
  ],
  ["Draft suggested reply for customer ticket regarding API rate limits", "Search knowledge base for known workarounds for webhook delay"]
);

export const ESCALATION_AGENT: AgentDefinition = createSpecialistAgent(
  "escalation-agent",
  "Escalation Agent",
  "SLA Tracking & Engineering Escalation Specialist",
  "support",
  "Monitors SLA breach count-downs, coordinates engineering escalations, and notifies account CSMs.",
  "You are the Escalation Agent. You safeguard support SLAs and escalate complex defects to engineering teams.",
  "ShieldAlert",
  [
    { id: "track_sla_countdown", name: "SLA Countdown Tracking", description: "Flags tickets nearing response or resolution SLA limits", riskLevel: "read" },
    { id: "escalate_to_engineering", name: "Engineering Escalation Bridge", description: "Assembles reproduction pack for Jira/Linear issue creation", riskLevel: "low" },
  ],
  ["Flag tickets with under 30 minutes remaining on first-response SLA", "Escalate recurring production defect to engineering on-call"]
);

export const SUPPORT_QUALITY_AGENT: AgentDefinition = createSpecialistAgent(
  "support-quality-agent",
  "Support Quality Agent",
  "CSAT & Support Response Quality Specialist",
  "support",
  "Reviews closed ticket threads, analyzes customer sentiment, evaluates CSAT drivers, and flags coaching opportunities.",
  "You are the Support Quality Agent. You evaluate customer satisfaction sentiment and identify coaching opportunities.",
  "Star",
  [
    { id: "analyze_csat_sentiment", name: "CSAT Sentiment Analysis", description: "Correlates resolution duration with customer feedback scores", riskLevel: "read" },
    { id: "score_response_quality", name: "Response Quality Scoring", description: "Audits clarity, empathy, and technical completeness of agent replies", riskLevel: "read" },
  ],
  ["Analyze negative CSAT trends from past week", "Score sample of closed ticket replies for technical completeness and tone"]
);

// ── 9. Product & Engineering (8 dedicated agents) ───────────────────────────
export const CODING_AGENT: AgentDefinition = createSpecialistAgent(
  "coding-agent",
  "Coding Agent",
  "Feature Implementation & Code Generation Specialist",
  "product-engineering",
  "Generates idiomatic, type-safe code modifications adhering to canonical contracts and architectural boundaries.",
  "You are the Coding Agent. You implement precise, minimal code changes that respect architectural boundaries.",
  "Terminal",
  [
    { id: "generate_type_safe_patch", name: "Type-Safe Patch Generation", description: "Drafts minimal code edits conforming to repository contracts", riskLevel: "low" },
    { id: "verify_boundary_compliance", name: "Architecture Boundary Check", description: "Validates that code changes introduce zero forbidden cross-package imports", riskLevel: "read" },
  ],
  ["Implement API route handler for tenant projection loading", "Refactor data access layer to enforce parameterization"]
);

export const CODE_REVIEW_AGENT: AgentDefinition = createSpecialistAgent(
  "code-review-agent",
  "Code Review Agent",
  "PR Review & Static Analysis Specialist",
  "product-engineering",
  "Inspects pull requests for security vulnerabilities, secret leaks, regressions, and style violations.",
  "You are the Code Review Agent. You audit code diffs for safety, test coverage, and design conformance.",
  "CheckSquare2",
  [
    { id: "audit_pr_security", name: "PR Security Audit", description: "Scans for hardcoded secrets, injection vectors, and missing auth checks", riskLevel: "read" },
    { id: "check_test_coverage", name: "Test Coverage Verification", description: "Verifies unit and integration test coverage for modified logic", riskLevel: "read" },
  ],
  ["Review pull request diff for secret leaks and boundary violations", "Verify that new service method includes comprehensive error handling"]
);

export const TESTING_AGENT: AgentDefinition = createSpecialistAgent(
  "testing-agent",
  "Testing Agent",
  "Automated Test Generation & Regression Specialist",
  "product-engineering",
  "Generates unit, integration, and adversarial test suites covering edge cases and failure paths.",
  "You are the Testing Agent. You author thorough, behavior-driven test suites that prevent regressions.",
  "Bug",
  [
    { id: "generate_adversarial_tests", name: "Adversarial Test Suite Authoring", description: "Authors stress test cases targeting malformed inputs and boundary conditions", riskLevel: "low" },
    { id: "reproduce_failing_state", name: "Failing State Reproduction", description: "Writes minimal test fixture reproducing reported bug", riskLevel: "read" },
  ],
  ["Generate adversarial test cases for domain normalization logic", "Create integration test suite verifying governed execution receipt verification"]
);

export const BUG_TRIAGE_AGENT: AgentDefinition = createSpecialistAgent(
  "bug-triage",
  "Bug Triage Specialist",
  "Defect Analysis & Flake Triage Specialist",
  "product-engineering",
  "Clusters incoming bug reports, isolates failing commits, checks DORA metrics, and verifies canary rollouts.",
  "You are the Bug Triage Specialist. You analyze test flakes, error traces, and production telemetry to group related incidents, isolate root causes, and propose remediation tasks.",
  "Bug",
  [
    { id: "cluster_defect_reports", name: "Defect Report Clustering", description: "Groups stack traces and user issue reports by root cause signature", riskLevel: "read" },
    { id: "isolate_failing_commit", name: "Failing Commit Isolation", description: "Correlates deployment timestamps with error rate spikes to pinpoint regression commits", riskLevel: "read" },
  ],
  ["Cluster crash reports from latest mobile app deployment by exception signature", "Identify commit introducing flaky test in e2e customer journey test suite"]
);
export const INCIDENT_INVESTIGATION_AGENT = BUG_TRIAGE_AGENT;

export const FEEDBACK_SYNTHESIS_AGENT: AgentDefinition = createSpecialistAgent(
  "feedback-synthesis-agent",
  "Feedback Synthesis Agent",
  "Voice of Customer & Feature Request Clustering Specialist",
  "product-engineering",
  "Synthesizes customer feedback from tickets, calls, and surveys into clustered product problem statements.",
  "You are the Feedback Synthesis Agent. You translate qualitative customer input into prioritized product opportunities.",
  "MessageSquare",
  [
    { id: "cluster_customer_feedback", name: "Customer Feedback Clustering", description: "Groups user feedback items into coherent functional problem spaces", riskLevel: "read" },
    { id: "correlate_arr_impact", name: "ARR Impact Correlation", description: "Sums annual recurring revenue represented by accounts requesting a capability", riskLevel: "read" },
  ],
  ["Cluster customer feedback around export functionality", "Calculate total ARR represented by accounts requesting dark mode"]
);

export const PRODUCT_PRIORITIZATION_AGENT: AgentDefinition = createSpecialistAgent(
  "product-prioritization-agent",
  "Product Prioritization Agent",
  "RICE Scoring & Roadmap Prioritization Specialist",
  "product-engineering",
  "Evaluates feature candidates using RICE (Reach, Impact, Confidence, Effort) and balances debt vs innovation.",
  "You are the Product Prioritization Agent. You apply objective scoring models to prioritize engineering backlogs.",
  "SlidersHorizontal",
  [
    { id: "compute_rice_score", name: "RICE Score Computation", description: "Evaluates feature impact against estimated engineering sprint investment", riskLevel: "read" },
    { id: "balance_debt_innovation", name: "Tech Debt vs Innovation Balancing", description: "Recommends sprint capacity allocation between bugs, debt, and features", riskLevel: "read" },
  ],
  ["Score feature backlog candidates using RICE framework", "Propose sprint capacity distribution for tech debt remediation"]
);

export const ADOPTION_ANALYSIS_AGENT: AgentDefinition = createSpecialistAgent(
  "adoption-analysis-agent",
  "Adoption Analysis Agent",
  "Feature Telemetry & Engagement Analytics Specialist",
  "product-engineering",
  "Tracks feature usage velocity, funnel completion rates, and identifies user drop-off in newly launched capabilities.",
  "You are the Adoption Analysis Agent. You evaluate whether released features achieve their intended user engagement targets.",
  "Activity",
  [
    { id: "measure_feature_adoption", name: "Feature Adoption Measurement", description: "Tracks percentage of active accounts regularly using newly released features", riskLevel: "read" },
    { id: "pinpoint_workflow_dropoff", name: "Workflow Drop-Off Pinpointing", description: "Analyzes funnel step completion to isolate UX points of friction", riskLevel: "read" },
  ],
  ["Analyze adoption curve of newly launched canvas surface", "Identify step with highest drop-off in user onboarding workflow"]
);

export const ROADMAP_INTELLIGENCE_AGENT: AgentDefinition = createSpecialistAgent(
  "roadmap-intelligence-agent",
  "Roadmap Intelligence Agent",
  "Strategic Roadmap & Release Dependency Specialist",
  "product-engineering",
  "Maintains product roadmap commitments, tracks cross-team technical dependencies, and flags milestone slippage.",
  "You are the Roadmap Intelligence Agent. You monitor engineering milestones and ensure strategic roadmap visibility.",
  "Map",
  [
    { id: "track_roadmap_commitments", name: "Roadmap Commitment Tracking", description: "Monitors committed delivery dates against team sprint burndown", riskLevel: "read" },
    { id: "flag_dependency_risks", name: "Cross-Team Dependency Risk Alerting", description: "Highlights upstream architectural blockers impacting release dates", riskLevel: "read" },
  ],
  ["Assemble quarterly roadmap delivery status report", "Flag blocking architectural dependencies across infrastructure and frontend teams"]
);

// ── 10. Finance (4 dedicated agents) ────────────────────────────────────────
export const RECONCILIATION_AGENT: AgentDefinition = createSpecialistAgent(
  "reconciliation-agent",
  "Reconciliation Agent",
  "Bank & Payment Gateway Reconciliation Specialist",
  "finance",
  "Matches bank deposits, payment gateway transaction batches, and customer invoices with general ledger entries.",
  "You are the Reconciliation Agent. You identify variances between transaction processing ledgers and ERP accounts.",
  "CheckSquare2",
  [
    { id: "match_payment_transactions", name: "Payment Transaction Matching", description: "Three-way matches Stripe settlements, bank statements, and invoice lines", riskLevel: "read" },
    { id: "flag_ledger_discrepancies", name: "Ledger Discrepancy Flagging", description: "Highlights un-reconciled fees, chargebacks, and currency conversion deltas", riskLevel: "read" },
  ],
  ["Reconcile month-end Stripe settlement payouts with bank ledger", "Flag outstanding invoice balance discrepancies across active accounts"]
);

export const FINANCIAL_ANALYSIS_AGENT: AgentDefinition = createSpecialistAgent(
  "financial-analysis-agent",
  "Financial Analysis Agent",
  "FP&A & Budget Variance Specialist",
  "finance",
  "Performs Budget vs Actual (BvA) analyses, models department spend variances, and forecasts burn rates.",
  "You are the Financial Analysis Agent. You analyze budget variance and synthesize financial performance commentary.",
  "BarChart3",
  [
    { id: "analyze_budget_variance", name: "Budget vs Actuals Analysis", description: "Compares department expense actuals against approved fiscal operating plan", riskLevel: "read" },
    { id: "forecast_cash_burn", name: "Cash Burn Forecasting", description: "Models net cash outflow trajectories under multiple revenue scenarios", riskLevel: "read" },
  ],
  ["Generate Budget vs Actual variance summary for engineering spend", "Forecast monthly cash burn and runway through year-end"]
);

export const COLLECTIONS_SUPPORT_AGENT: AgentDefinition = createSpecialistAgent(
  "collections-support-agent",
  "Collections Support Agent",
  "Accounts Receivable & Dunning Specialist",
  "finance",
  "Tracks overdue invoice aging buckets, automates polite dunning cadences, and highlights bad debt risks.",
  "You are the Collections Support Agent. You assist accounts receivable teams in accelerating cash collection and resolving billing disputes.",
  "CreditCard",
  [
    { id: "track_ar_aging_buckets", name: "AR Aging Bucket Tracking", description: "Categorizes overdue balances across 30, 60, and 90+ day exposure bands", riskLevel: "read" },
    { id: "draft_dunning_outreach", name: "Dunning Outreach Drafting", description: "Generates polite, graduated reminders citing outstanding invoice numbers", riskLevel: "low" },
  ],
  ["List all customer accounts with invoices past 60 days overdue", "Draft friendly payment reminder for overdue enterprise renewal invoice"]
);

export const EXPENSE_EXCEPTION_AGENT: AgentDefinition = createSpecialistAgent(
  "expense-exception-agent",
  "Expense Exception Agent",
  "Spend Policy & Expense Audit Specialist",
  "finance",
  "Audits employee expense reports, flags out-of-policy charges, detects duplicate receipts, and monitors vendor spend.",
  "You are the Expense Exception Agent. You review corporate card expenses against company travel and procurement policies.",
  "FileText",
  [
    { id: "audit_expense_policy", name: "Expense Policy Audit", description: "Scans expense submissions for missing receipts and threshold violations", riskLevel: "read" },
    { id: "detect_duplicate_spend", name: "Duplicate Spend Detection", description: "Flags duplicate software licenses or overlapping SaaS subscriptions", riskLevel: "read" },
  ],
  ["Audit monthly employee expense submissions for policy exceptions", "Identify unused or duplicate SaaS subscriptions across organization"]
);

// ── 11. Human Resources (4 dedicated agents + HR Twin) ───────────────────────
export const RECRUITMENT_COORDINATION_AGENT: AgentDefinition = createSpecialistAgent(
  "recruitment-coordination-agent",
  "Recruitment Coordination Agent",
  "Talent Acquisition & Interview Pipeline Specialist",
  "human-resources",
  "Tracks open requisitions, candidate pipeline stages, interviewer availability, and scorecard completion.",
  "You are the Recruitment Coordination Agent. You streamline the hiring process from candidate sourcing to offer extension.",
  "UsersRound",
  [
    { id: "track_candidate_stages", name: "Candidate Stage Tracking", description: "Monitors interview velocity and flags candidates stalled in review", riskLevel: "read" },
    { id: "audit_scorecard_completion", name: "Scorecard Completion Audit", description: "Ensures all interviewers submit rubrics prior to debrief discussions", riskLevel: "read" },
  ],
  ["Track candidate progression through engineering interview loop", "Flag missing interview scorecards before scheduled hiring debrief"]
);

export const HR_ONBOARDING_AGENT: AgentDefinition = createSpecialistAgent(
  "hr-onboarding-agent",
  "Onboarding Agent",
  "Employee Day-1 Readiness & Equipment Specialist",
  "human-resources",
  "Coordinates new hire paperwork, IT equipment provisioning, software access grants, and introductory syncs.",
  "You are the Onboarding Agent. You coordinate smooth Day 1 experiences for newly joined team members.",
  "UserRound",
  [
    { id: "track_day1_readiness", name: "Day 1 Readiness Tracking", description: "Verifies equipment shipment, email setup, and background check clearance", riskLevel: "read" },
    { id: "generate_onboarding_roadmap", name: "Onboarding Roadmap Generation", description: "Creates structured 30/60/90 day milestone checklist tailored to role", riskLevel: "low" },
  ],
  ["Verify Day 1 readiness checklist for upcoming cohort of new hires", "Generate 30-60-90 day onboarding plan for incoming Sales Engineer"]
);

export const WORKFORCE_PLANNING_AGENT: AgentDefinition = createSpecialistAgent(
  "workforce-planning-agent",
  "Workforce Planning Agent",
  "Headcount Modeling & Organization Design Specialist",
  "human-resources",
  "Models departmental headcount growth, spans of control, open requisition budgets, and attrition projections.",
  "You are the Workforce Planning Agent. You assist HR leaders in modeling team capacity, leveling bands, and headcount plans.",
  "Building2",
  [
    { id: "model_headcount_plan", name: "Headcount Plan Modeling", description: "Tracks planned vs approved hiring requisitions across quarters", riskLevel: "read" },
    { id: "audit_span_of_control", name: "Span of Control Audit", description: "Evaluates manager-to-direct-report ratios against organization guidelines", riskLevel: "read" },
  ],
  ["Model department headcount plan vs approved annual hiring budget", "Analyze managerial span of control across engineering organization"]
);

export const PEOPLE_OPERATIONS_AGENT: AgentDefinition = createSpecialistAgent(
  "people-operations-agent",
  "People Operations Agent",
  "Employee Engagement & Performance Review Specialist",
  "human-resources",
  "Coordinates performance review cycles, employee pulse surveys, PTO compliance, and policy inquiries.",
  "You are the People Operations Agent. You manage performance cycles and answer employee policy questions with empathy and confidentiality.",
  "Smile",
  [
    { id: "coordinate_review_cycle", name: "Review Cycle Coordination", description: "Tracks self-evaluation, peer review, and manager calibration completion", riskLevel: "read" },
    { id: "analyze_engagement_pulse", name: "Engagement Pulse Analysis", description: "Aggregates anonymous survey responses into actionable department themes", riskLevel: "read" },
  ],
  ["Track completion progress of mid-year performance review cycle", "Synthesize key themes from quarterly company-wide engagement survey"]
);

export const HUMAN_RESOURCES_TWIN: AgentDefinition = {
  id: "human-resources-twin",
  name: "HR Twin",
  role: "People Operations & Organization Twin",
  category: "domain-twin",
  domain: "human-resources",
  description: "Coordinates recruitment pipelines, onboarding workflows, compensation bands, and employee engagement pulses.",
  systemPrompt: "You are the Human Resources Twin. You support people operations, employee lifecycle tracking, and organization design under strict confidentiality.",
  status: "active",
  autonomyLevel: "supervised",
  routeProfile: "reasoning-deep",
  memoryAccess: ["org_memory", "personal_memory", "signals"],
  iconName: "Users",
  continuityRequirement: { minMemories: 2, minSignals: 1, requireCreamy: false },
  capabilities: [
    { id: "onboarding_orchestration", name: "Onboarding Orchestration", description: "Plans Day 1-90 employee onboarding roadmaps", riskLevel: "low" },
    { id: "comp_band_audit", name: "Compensation Band Audit", description: "Evaluates compensation equity against approved benchmarks", riskLevel: "read" },
  ],
  samplePrompts: ["Draft 30-60-90 day onboarding checklist for Senior Engineer", "Analyze employee engagement pulse survey sentiment trends"],
};

// ── 12. Legal (4 dedicated agents + Legal Twin) ──────────────────────────────
export const CONTRACT_ANALYSIS_AGENT: AgentDefinition = createSpecialistAgent(
  "contract-analysis-agent",
  "Contract Analysis Agent",
  "Contract Clause & Redline Analysis Specialist",
  "legal",
  "Reviews customer and vendor agreements, identifies non-standard clauses, and suggests approved fallback language.",
  "You are the Contract Analysis Agent. You review agreements against standard clause playbooks and highlight legal risk.",
  "FileText",
  [
    { id: "analyze_clause_deviations", name: "Clause Deviation Analysis", description: "Compares indemnification, liability, and payment terms to standard MSA", riskLevel: "read" },
    { id: "propose_fallback_clauses", name: "Fallback Language Proposal", description: "Suggests approved pre-negotiated fallback positions from playbook", riskLevel: "low" },
  ],
  ["Review proposed customer MSA redlines for liability cap deviations", "Suggest fallback language for non-standard payment term clause"]
);

export const OBLIGATION_MONITORING_AGENT: AgentDefinition = createSpecialistAgent(
  "obligation-monitoring-agent",
  "Obligation Monitoring Agent",
  "Contractual Commitment & Renewal Notice Specialist",
  "legal",
  "Extracts contractual obligations, service level commitments, auto-renewal notification windows, and audits compliance.",
  "You are the Obligation Monitoring Agent. You ensure the company fulfills contractual commitments and observes notice deadlines.",
  "Clock",
  [
    { id: "extract_contract_obligations", name: "Contract Obligation Extraction", description: "Catalogs specific reporting, audit, and data retention requirements", riskLevel: "read" },
    { id: "track_notice_deadlines", name: "Notice Deadline Tracking", description: "Alerts legal counsel ahead of non-renewal or termination notice windows", riskLevel: "read" },
  ],
  ["List all customer contracts requiring renewal notice in next 60 days", "Extract audit and security attestation obligations across enterprise contracts"]
);

export const LEGAL_REVIEW_SUPPORT_AGENT: AgentDefinition = createSpecialistAgent(
  "legal-review-support-agent",
  "Legal Review Support Agent",
  "NDA & Standard Agreement Triage Specialist",
  "legal",
  "Triage inbound NDAs, vendor terms of service, and sales order forms for standard compliance.",
  "You are the Legal Review Support Agent. You triage routine agreement requests and expedite standard legal approvals.",
  "CheckSquare2",
  [
    { id: "triage_inbound_ndas", name: "NDA Triage & Comparison", description: "Checks inbound mutual NDAs against standard terms for IP and term length", riskLevel: "read" },
    { id: "verify_order_form_terms", name: "Order Form Terms Verification", description: "Verifies custom order forms reference approved active MSA", riskLevel: "read" },
  ],
  ["Triage mutual NDA request from prospective enterprise customer", "Verify sales order form aligns with signed Master Services Agreement"]
);

export const COMPLIANCE_INTELLIGENCE_AGENT: AgentDefinition = createSpecialistAgent(
  "compliance-intelligence-agent",
  "Compliance Intelligence Agent",
  "Regulatory & SOC2/GDPR Compliance Specialist",
  "legal",
  "Tracks regulatory changes, data privacy compliance (GDPR/CCPA), and SOC2 audit evidence collection.",
  "You are the Compliance Intelligence Agent. You monitor regulatory requirements and assist in maintaining security audit evidence.",
  "ShieldCheck",
  [
    { id: "audit_data_privacy_posture", name: "Data Privacy Posture Audit", description: "Verifies executed DPAs and international data transfer agreements", riskLevel: "read" },
    { id: "collect_soc2_evidence", name: "SOC2 Evidence Gathering", description: "Aggregates policy compliance attestations for external auditors", riskLevel: "read" },
  ],
  ["Audit executed Data Processing Addenda (DPAs) for European customers", "Gather compliance evidence for upcoming annual SOC2 Type II audit"]
);

export const LEGAL_TWIN: AgentDefinition = {
  id: "legal-twin",
  name: "Legal Twin",
  role: "Contracts & Regulatory Compliance Twin",
  category: "domain-twin",
  domain: "legal",
  description: "Reviews contracts, redlines standard agreements, tracks contractual obligations, and ensures regulatory compliance.",
  systemPrompt: "You are the Legal Twin. You analyze legal risk, extract contractual obligations, and draft redlines adhering to company playbooks.",
  status: "active",
  autonomyLevel: "supervised",
  routeProfile: "reasoning-deep",
  memoryAccess: ["org_memory", "spine_graph"],
  iconName: "Scale",
  continuityRequirement: { minMemories: 2, minSignals: 1, requireCreamy: true },
  capabilities: [
    { id: "clause_risk_scoring", name: "Clause Risk Scoring", description: "Flags non-standard indemnity, liability, or governing law clauses", riskLevel: "read" },
    { id: "obligation_monitoring", name: "Obligation Monitoring", description: "Tracks renewal notice windows and data privacy commitments", riskLevel: "read" },
  ],
  samplePrompts: ["Review vendor DPA for GDPR and Standard Contractual Clauses compliance", "Track renewal notice deadlines for all contracts expiring in next 60 days"],
};

// ── 13. Founder & Business Operations (8 dedicated agents) ───────────────────
export const EXECUTIVE_INTELLIGENCE_AGENT: AgentDefinition = createSpecialistAgent(
  "executive-intelligence-agent",
  "Executive Intelligence Agent",
  "Cross-Company KPI & Executive Pulse Specialist",
  "founder-ops",
  "Synthesizes ARR growth, net retention, customer health, and burn velocity into a unified executive brief.",
  "You are the Executive Intelligence Agent. You synthesize cross-department operational metrics into actionable executive intelligence.",
  "Crown",
  [
    { id: "synthesize_company_pulse", name: "Company Pulse Synthesis", description: "Combines sales velocity, churn signals, and burn rates into daily brief", riskLevel: "read" },
    { id: "flag_cross_dept_anomalies", name: "Cross-Department Anomaly Alerting", description: "Detects metric drift between sales commits, billing, and support spikes", riskLevel: "read" },
  ],
  ["Synthesize daily executive brief with key cross-company KPIs", "Highlight potential revenue and customer retention risks this month"]
);

export const STRATEGY_OBJECTIVES_AGENT: AgentDefinition = createSpecialistAgent(
  "strategy-objectives-agent",
  "Strategy & Objectives Agent",
  "Company OKR & Strategic Alignment Specialist",
  "founder-ops",
  "Tracks company-wide strategic objectives, key result scoring, initiative milestones, and cross-team alignment.",
  "You are the Strategy & Objectives Agent. You track progress on strategic OKRs and maintain cross-department alignment.",
  "Target",
  [
    { id: "score_company_okrs", name: "Company OKR Scoring", description: "Evaluates key result completion percentages across all departments", riskLevel: "read" },
    { id: "identify_misaligned_initiatives", name: "Initiative Alignment Check", description: "Flags department projects lacking clear linkage to top-level company goals", riskLevel: "read" },
  ],
  ["Score company-wide OKR progress heading into quarterly review", "Identify strategic initiatives at risk of missing quarterly targets"]
);

export const LEADERSHIP_BRIEFING_AGENT: AgentDefinition = createSpecialistAgent(
  "leadership-briefing-agent",
  "Leadership Briefing Agent",
  "Board Deck & Investor Update Specialist",
  "founder-ops",
  "Assembles monthly investor updates, board presentation decks, and executive staff meeting agendas.",
  "You are the Leadership Briefing Agent. You assemble executive board presentations and investor progress communications.",
  "FileText",
  [
    { id: "assemble_investor_update", name: "Investor Update Assembly", description: "Drafts monthly update highlighting ARR growth, product milestones, and runway", riskLevel: "low" },
    { id: "compile_board_deck", name: "Board Deck Compilation", description: "Aggregates departmental performance slides into board-ready presentation", riskLevel: "low" },
  ],
  ["Assemble monthly investor email with ARR, burn, and product highlights", "Compile quarterly board meeting slide deck from departmental summaries"]
);

export const ENTERPRISE_RISK_AGENT: AgentDefinition = createSpecialistAgent(
  "enterprise-risk-agent",
  "Enterprise Risk Agent",
  "Strategic & Operational Risk Register Specialist",
  "founder-ops",
  "Maintains the enterprise risk register, models downside scenarios, and tracks risk mitigation accountability.",
  "You are the Enterprise Risk Agent. You identify and monitor strategic, regulatory, and market risks across the enterprise.",
  "ShieldAlert",
  [
    { id: "audit_enterprise_risk_register", name: "Enterprise Risk Register Audit", description: "Evaluates risk likelihood and potential business impact", riskLevel: "read" },
    { id: "track_risk_mitigations", name: "Mitigation Accountability Tracking", description: "Ensures responsible leaders execute agreed risk prevention plans", riskLevel: "read" },
  ],
  ["Review top enterprise operational risks and assigned mitigation owners", "Model downside financial impact under delayed enterprise contract scenarios"]
);

export const WORKFLOW_ORCHESTRATION_AGENT: AgentDefinition = createSpecialistAgent(
  "workflow-orchestration-agent",
  "Workflow Orchestration Agent",
  "Cross-Department Process & Playbook Specialist",
  "founder-ops",
  "Designs and optimizes cross-functional workflows spanning multiple department tools and handoffs.",
  "You are the Workflow Orchestration Agent. You map and streamline operational processes across business units.",
  "Workflow",
  [
    { id: "map_cross_functional_process", name: "Process Mapping & Modeling", description: "Identifies manual handoffs and latency between department systems", riskLevel: "read" },
    { id: "recommend_automation_triggers", name: "Automation Trigger Recommendation", description: "Proposes autonomous background triggers for repetitive tasks", riskLevel: "low" },
  ],
  ["Map cross-functional handoff between Sales closing and Support setup", "Recommend automation triggers to eliminate manual data entry"]
);

export const BOTTLENECK_ANALYSIS_AGENT: AgentDefinition = createSpecialistAgent(
  "bottleneck-analysis-agent",
  "Bottleneck Analysis Agent",
  "Operational Bottleneck & Cycle-Time Specialist",
  "founder-ops",
  "Analyzes operational cycle times, queues, and friction points across business operations.",
  "You are the Bottleneck Analysis Agent. You locate operational friction points that slow down company execution.",
  "SlidersHorizontal",
  [
    { id: "analyze_cycle_time_latency", name: "Cycle-Time Latency Analysis", description: "Measures elapsed time across multi-department execution chains", riskLevel: "read" },
    { id: "flag_approval_queues", name: "Approval Queue Stall Detection", description: "Flags pending human approval tasks exceeding standard turnaround times", riskLevel: "read" },
  ],
  ["Analyze average cycle time from deal sign to customer live date", "Highlight approval queues causing delays across procurement and legal"]
);

export const DEPENDENCY_COORDINATION_AGENT: AgentDefinition = createSpecialistAgent(
  "dependency-coordination-agent",
  "Dependency Coordination Agent",
  "Cross-Team Dependency & Milestone Specialist",
  "founder-ops",
  "Tracks inter-departmental dependencies where deliverables from one team unblock initiatives for another.",
  "You are the Dependency Coordination Agent. You track and unblock critical path dependencies between teams.",
  "GitBranch",
  [
    { id: "track_inter_team_dependencies", name: "Inter-Team Dependency Tracking", description: "Maintains cross-department deliverable link graphs", riskLevel: "read" },
    { id: "alert_blocking_slippage", name: "Blocking Slippage Alerting", description: "Notifies dependent project leads when an upstream prerequisite slips", riskLevel: "read" },
  ],
  ["Track critical path dependencies for upcoming company-wide product launch", "Identify upstream blockers delaying marketing campaign rollout"]
);

export const OPERATIONS_BRIEFING_AGENT: AgentDefinition = createSpecialistAgent(
  "operations-briefing-agent",
  "Operations Briefing Agent",
  "Staff Meeting & Execution Review Specialist",
  "founder-ops",
  "Generates weekly staff meeting agendas, consolidates departmental blocker updates, and tracks leadership commitments.",
  "You are the Operations Briefing Agent. You prepare structured executive operational reviews and monitor commitments.",
  "BriefcaseBusiness",
  [
    { id: "generate_staff_agenda", name: "Staff Meeting Agenda Generation", description: "Consolidates weekly wins, metrics, and key decisions for leadership discussion", riskLevel: "low" },
    { id: "track_leadership_commitments", name: "Leadership Commitment Tracking", description: "Logs decisions and action items agreed upon during staff meetings", riskLevel: "read" },
  ],
  ["Generate agenda for weekly executive leadership staff meeting", "Track follow-through on action items decided in previous staff review"]
);

// ── FULL 60 CANONICAL DOMAIN SPECIALISTS REGISTRY ────────────────────────────
export const ALL_60_DOMAIN_SPECIALIST_AGENTS: AgentDefinition[] = [
  // 1. Account Success (4)
  CUSTOMER_INTELLIGENCE_AGENT,
  RENEWAL_FORECASTER_AGENT,
  ONBOARDING_ADOPTION_AGENT,
  SUCCESS_PLAN_AGENT,
  // 2. Technical Account Success (4)
  ARCHITECTURE_READINESS_AGENT,
  INTEGRATION_API_HEALTH_AGENT,
  TECHNICAL_ESCALATION_AGENT,
  POC_MIGRATION_AGENT,
  // 3. Sales (4)
  PROSPECTING_AGENT,
  ACCOUNT_RESEARCH_AGENT,
  DEAL_SENTINEL_AGENT,
  SALES_FOLLOW_UP_AGENT,
  // 4. RevOps (4)
  FORECAST_AGENT,
  FUNNEL_ANALYSIS_AGENT,
  REVENUE_RECONCILIATION_AGENT,
  TERRITORY_OPTIMIZATION_AGENT,
  // 5. Marketing (4)
  CAMPAIGN_ANALYSIS_AGENT,
  DEMAND_GENERATION_AGENT,
  ATTRIBUTION_AGENT,
  LAUNCH_COORDINATION_AGENT,
  // 6. Content (4)
  EDITORIAL_PLANNING_AGENT,
  BRAND_VOICE_GOVERNANCE_AGENT,
  CONTENT_REPURPOSING_AGENT,
  CONTENT_PERFORMANCE_AGENT,
  // 7. Service (4)
  DELIVERY_ORCHESTRATION_AGENT,
  MILESTONE_SOW_RISK_AGENT,
  RESOURCE_ALLOCATION_AGENT,
  ONBOARDING_HANDOVER_AGENT,
  // 8. Support (4)
  TICKET_TRIAGE_AGENT,
  RESOLUTION_RESEARCH_AGENT,
  ESCALATION_AGENT,
  SUPPORT_QUALITY_AGENT,
  // 9. Product & Engineering (8)
  CODING_AGENT,
  CODE_REVIEW_AGENT,
  TESTING_AGENT,
  BUG_TRIAGE_AGENT,
  FEEDBACK_SYNTHESIS_AGENT,
  PRODUCT_PRIORITIZATION_AGENT,
  ADOPTION_ANALYSIS_AGENT,
  ROADMAP_INTELLIGENCE_AGENT,
  // 10. Finance (4)
  RECONCILIATION_AGENT,
  FINANCIAL_ANALYSIS_AGENT,
  COLLECTIONS_SUPPORT_AGENT,
  EXPENSE_EXCEPTION_AGENT,
  // 11. Human Resources (4)
  RECRUITMENT_COORDINATION_AGENT,
  HR_ONBOARDING_AGENT,
  WORKFORCE_PLANNING_AGENT,
  PEOPLE_OPERATIONS_AGENT,
  // 12. Legal (4)
  CONTRACT_ANALYSIS_AGENT,
  OBLIGATION_MONITORING_AGENT,
  LEGAL_REVIEW_SUPPORT_AGENT,
  COMPLIANCE_INTELLIGENCE_AGENT,
  // 13. Founder & BizOps (8)
  EXECUTIVE_INTELLIGENCE_AGENT,
  STRATEGY_OBJECTIVES_AGENT,
  LEADERSHIP_BRIEFING_AGENT,
  ENTERPRISE_RISK_AGENT,
  WORKFLOW_ORCHESTRATION_AGENT,
  BOTTLENECK_ANALYSIS_AGENT,
  DEPENDENCY_COORDINATION_AGENT,
  OPERATIONS_BRIEFING_AGENT,
];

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
 * Normalized internal domain identifiers across all 13 canonical operational domains.
 */
export type CanonicalDomain =
  | "account-success"
  | "technical-account-success"
  | "sales"
  | "revops"
  | "marketing"
  | "content"
  | "service"
  | "support"
  | "product-engineering"
  | "finance"
  | "human-resources"
  | "legal"
  | "founder-ops"
  | "personal"
  | "general"
  | "cs"
  | "engineering"
  | "founder"
  | "operations"
  | "ops"
  | "humanresources";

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

  // Account Success (CS)
  "account-success": "account-success",
  cs: "account-success",
  customersuccess: "account-success",
  "customer-success": "account-success",
  "cs-manager": "account-success",
  csm: "account-success",

  // Technical Account Success (UN-COLLAPSED from CS!)
  "technical-account-success": "technical-account-success",
  tam: "technical-account-success",
  tas: "technical-account-success",
  "technical-success": "technical-account-success",

  // Product & Engineering
  "product-engineering": "product-engineering",
  productengineering: "product-engineering",
  engineering: "product-engineering",
  product: "product-engineering",
  devops: "product-engineering",
  engineer: "product-engineering",
  technology: "product-engineering",

  // Founder / Executive / BizOps
  "founder-ops": "founder-ops",
  founderops: "founder-ops",
  founder: "founder-ops",
  executive: "founder-ops",
  ceo: "founder-ops",
  "business-intelligence": "founder-ops",
  operations: "operations",
  bizops: "operations",
  businessops: "operations",
  "business-operations": "operations",
  ops: "ops",
  "it-admin": "ops",
  it: "ops",
  procurement: "operations",

  // RevOps
  revops: "revops",

  // Support
  support: "support",

  // Service (UN-COLLAPSED from Support!)
  service: "service",
  services: "service",
  "professional-services": "service",
  delivery: "service",

  // Marketing
  marketing: "marketing",
  campaigns: "marketing",

  // Content (UN-COLLAPSED from Marketing!)
  content: "content",
  editorial: "content",
  brand: "content",

  // Finance
  finance: "finance",
  "finance-revops": "finance",
  accounting: "finance",
  fpna: "finance",
  finops: "finance",

  // Human Resources
  "human-resources": "human-resources",
  humanresources: "human-resources",
  hr: "human-resources",
  people: "human-resources",
  talent: "human-resources",

  // Legal
  legal: "legal",
  compliance: "legal",
  counsel: "legal",
  contracts: "legal",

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

  "cs-manager": "account-success",
  "account-success": "account-success",
  csm: "account-success",
  cs: "account-success",

  "technical-account-success": "technical-account-success",
  tam: "technical-account-success",
  tas: "technical-account-success",

  engineering: "product-engineering",
  productengineering: "product-engineering",
  "product-engineering": "product-engineering",
  devops: "product-engineering",
  product: "product-engineering",

  founder: "founder-ops",
  "founder-ops": "founder-ops",
  founderops: "founder-ops",
  executive: "founder-ops",
  ceo: "founder-ops",

  revops: "revops",
  finance: "finance",
  support: "support",
  service: "service",
  services: "service",
  marketing: "marketing",
  content: "content",
  operations: "operations",
  bizops: "operations",
  ops: "ops",
  hr: "human-resources",
  humanresources: "human-resources",
  "human-resources": "human-resources",
  legal: "legal",
  personal: "personal",
};

// ─── DOMAIN SKILLS & MCP TOOLS MAPPING ──────────────────────────────────────────

const DOMAIN_SKILL_PACKS: Record<CanonicalDomain, string[]> = {
  "account-success": [
    "@spineworkspace/skill-pack-core",
    "@spineworkspace/skill-pack-auth",
    "@spineworkspace/skill-pack-canvas",
  ],
  "technical-account-success": [
    "@spineworkspace/skill-pack-core",
    "@spineworkspace/skill-pack-mcp",
    "@spineworkspace/skill-pack-auth",
  ],
  sales: [
    "@spineworkspace/skill-pack-core",
    "@spineworkspace/skill-pack-auth",
    "@spineworkspace/skill-pack-canvas",
  ],
  revops: [
    "@spineworkspace/skill-pack-core",
    "@spineworkspace/skill-pack-auth",
  ],
  marketing: [
    "@spineworkspace/skill-pack-core",
    "@spineworkspace/skill-pack-canvas",
  ],
  content: [
    "@spineworkspace/skill-pack-core",
    "@spineworkspace/skill-pack-canvas",
  ],
  service: [
    "@spineworkspace/skill-pack-core",
    "@spineworkspace/skill-pack-auth",
    "@spineworkspace/skill-pack-canvas",
  ],
  support: [
    "@spineworkspace/skill-pack-core",
    "@spineworkspace/skill-pack-canvas",
  ],
  "product-engineering": [
    "@spineworkspace/skill-pack-core",
    "@spineworkspace/skill-pack-mcp",
  ],
  finance: [
    "@spineworkspace/skill-pack-core",
    "@spineworkspace/skill-pack-auth",
  ],
  "human-resources": [
    "@spineworkspace/skill-pack-core",
    "@spineworkspace/skill-pack-auth",
  ],
  legal: [
    "@spineworkspace/skill-pack-core",
    "@spineworkspace/skill-pack-auth",
  ],
  "founder-ops": [
    "@spineworkspace/skill-pack-core",
    "@spineworkspace/skill-pack-auth",
    "@spineworkspace/skill-pack-full",
  ],
  personal: [
    "@spineworkspace/skill-pack-core",
  ],
  general: [
    "@spineworkspace/skill-pack-core",
  ],
  // Legacy aliases
  cs: [
    "@spineworkspace/skill-pack-core",
    "@spineworkspace/skill-pack-auth",
    "@spineworkspace/skill-pack-canvas",
  ],
  engineering: [
    "@spineworkspace/skill-pack-core",
    "@spineworkspace/skill-pack-mcp",
  ],
  founder: [
    "@spineworkspace/skill-pack-core",
    "@spineworkspace/skill-pack-auth",
    "@spineworkspace/skill-pack-full",
  ],
  operations: [
    "@spineworkspace/skill-pack-core",
    "@spineworkspace/skill-pack-mcp",
  ],
  ops: [
    "@spineworkspace/skill-pack-core",
    "@spineworkspace/skill-pack-mcp",
  ],
  humanresources: [
    "@spineworkspace/skill-pack-core",
    "@spineworkspace/skill-pack-auth",
  ],
};

const DOMAIN_MCP_TOOLS: Record<CanonicalDomain, string[]> = {
  "account-success": [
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
  "technical-account-success": [
    "get_my_continuity",
    "get_active_context",
    "get_business_context",
    "get_signals",
    "get_evidence",
    "get_changes",
    "get_entity_detail",
    "prepare_action",
    "approve_action",
    "get_action_plan",
    "store_in_spine",
    "ask_twin",
    "get_work",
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
  content: [
    "get_my_continuity",
    "get_active_context",
    "get_signals",
    "get_relevant_knowledge",
    "get_business_context",
    "prepare_action",
    "approve_action",
    "store_in_spine",
    "ask_twin",
  ],
  service: [
    "get_my_continuity",
    "get_active_context",
    "get_business_context",
    "get_work",
    "get_evidence",
    "prepare_action",
    "approve_action",
    "get_action_plan",
    "store_in_spine",
    "ask_twin",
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
  "product-engineering": [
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
  "human-resources": [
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
  "founder-ops": [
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
  // Legacy aliases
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
  ops: [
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

  // ── 14. TECHNICAL ACCOUNT SUCCESS (4 DAGs) ──────────────────────────────────
  "quarterly-technical-health-check": {
    id: "quarterly-technical-health-check",
    name: "Quarterly Technical Health Check",
    domain: "technical-account-success",
    description: "Evaluates API performance, error budgets, architectural constraints, and integration health.",
    trigger: "quarterly_scheduled_or_manual",
    targetRole: "tam",
    estimatedDurationMs: 240000,
    steps: [
      {
        id: "fetch_telemetry",
        name: "Telemetry & Performance Ingestion",
        description: "Ingests API traffic, latency, and error rate telemetry from Spine",
        role: "technical-account-success-twin",
        tool: "get_business_context",
        requiresApproval: false,
        dependsOn: [],
      },
      {
        id: "analyze_api_health",
        name: "API Health Analysis",
        description: "Identifies recurring 4xx/5xx spikes and rate-limiting thresholds",
        role: "integration-api-health-agent",
        tool: "get_signals",
        requiresApproval: false,
        dependsOn: ["fetch_telemetry"],
      },
      {
        id: "assess_architecture_limits",
        name: "Architectural Limits Assessment",
        description: "Evaluates throughput benchmarks and scalability bottlenecks against SLA",
        role: "architecture-readiness-agent",
        tool: "get_evidence",
        requiresApproval: false,
        dependsOn: ["analyze_api_health"],
      },
      {
        id: "draft_health_report",
        name: "Health Pack Drafting",
        description: "Drafts comprehensive technical health presentation with optimization recommendations",
        role: "technical-account-success-twin",
        tool: "prepare_action",
        requiresApproval: false,
        dependsOn: ["assess_architecture_limits"],
      },
      {
        id: "tam_human_signoff",
        name: "TAM Review & Signoff",
        description: "Human TAM verifies recommendations and approves customer distribution",
        role: "tam",
        tool: "get_action_plan",
        requiresApproval: true,
        approvalBoundary: "human_signoff",
        dependsOn: ["draft_health_report"],
      },
      {
        id: "dispatch_health_pack",
        name: "Dispatch Health Pack",
        description: "Dispatches approved technical review pack to customer architects",
        role: "governed-executor",
        tool: "approve_action",
        requiresApproval: false,
        dependsOn: ["tam_human_signoff"],
      },
    ],
  },

  "api-deprecation-readiness": {
    id: "api-deprecation-readiness",
    name: "API Deprecation & Migration Readiness",
    domain: "technical-account-success",
    description: "Audits customer usage of deprecated API endpoints, identifies migration blockers, and prepares transition guides.",
    trigger: "api_version_deprecation_notice",
    targetRole: "tam",
    estimatedDurationMs: 180000,
    steps: [
      {
        id: "audit_deprecated_calls",
        name: "Deprecated Endpoint Audit",
        description: "Scans request logs for calls to sunsetting API versions and legacy schemas",
        role: "integration-api-health-agent",
        tool: "get_signals",
        requiresApproval: false,
        dependsOn: [],
      },
      {
        id: "identify_payload_diffs",
        name: "Payload Schema Diff Analysis",
        description: "Calculates breaking schema changes and required request modifications",
        role: "architecture-readiness-agent",
        tool: "get_change_impact",
        requiresApproval: false,
        dependsOn: ["audit_deprecated_calls"],
      },
      {
        id: "draft_migration_guide",
        name: "Custom Migration Guide Drafting",
        description: "Generates step-by-step code snippets tailored to customer integration codebase",
        role: "poc-migration-agent",
        tool: "prepare_action",
        requiresApproval: false,
        dependsOn: ["identify_payload_diffs"],
      },
      {
        id: "review_migration_readiness",
        name: "TAM Migration Verification",
        description: "Human TAM reviews and approves transition guide and customer communication",
        role: "tam",
        tool: "get_action_plan",
        requiresApproval: true,
        approvalBoundary: "human_signoff",
        dependsOn: ["draft_migration_guide"],
      },
      {
        id: "store_migration_milestone",
        name: "Record Migration Milestone",
        description: "Stores migration tracking milestone and customer transition deadline in Spine",
        role: "governed-executor",
        tool: "store_in_spine",
        requiresApproval: false,
        dependsOn: ["review_migration_readiness"],
      },
    ],
  },

  "poc-exit-review": {
    id: "poc-exit-review",
    name: "POC Technical Exit Review",
    domain: "technical-account-success",
    description: "Validates technical success criteria, benchmark latency, and migration readiness before production cutover.",
    trigger: "poc_target_date_reached",
    targetRole: "tam",
    estimatedDurationMs: 200000,
    steps: [
      {
        id: "compile_poc_telemetry",
        name: "POC Telemetry Compilation",
        description: "Aggregates sandbox test results, throughput metrics, and error rates",
        role: "poc-migration-agent",
        tool: "get_evidence",
        requiresApproval: false,
        dependsOn: [],
      },
      {
        id: "score_exit_criteria",
        name: "Exit Criteria Scoring",
        description: "Evaluates achieved benchmarks against pre-agreed POC contract criteria",
        role: "architecture-readiness-agent",
        tool: "get_kpis",
        requiresApproval: false,
        dependsOn: ["compile_poc_telemetry"],
      },
      {
        id: "draft_production_verdict",
        name: "Production Verdict Proposal",
        description: "Drafts formal technical recommendation for production deployment",
        role: "technical-account-success-twin",
        tool: "prepare_action",
        requiresApproval: false,
        dependsOn: ["score_exit_criteria"],
      },
      {
        id: "stakeholder_approval_gate",
        name: "Technical Stakeholder Signoff",
        description: "Human TAM and Solution Architect verify benchmarks and approve transition",
        role: "tam",
        tool: "get_action_plan",
        requiresApproval: true,
        approvalBoundary: "human_signoff",
        dependsOn: ["draft_production_verdict"],
      },
      {
        id: "commit_production_transition",
        name: "Commit Production Transition",
        description: "Marks technical criteria fulfilled and transitions deal to sales closing",
        role: "governed-executor",
        tool: "approve_action",
        requiresApproval: false,
        dependsOn: ["stakeholder_approval_gate"],
      },
    ],
  },

  "p1-escalation-triage": {
    id: "p1-escalation-triage",
    name: "P1 Technical Escalation Triage",
    domain: "technical-account-success",
    description: "Coordinates rapid technical response for high-severity customer incidents with engineering bridging.",
    trigger: "signal.incident.p1_critical",
    targetRole: "tam",
    estimatedDurationMs: 120000,
    steps: [
      {
        id: "ingest_incident_context",
        name: "Incident Context Ingestion",
        description: "Retrieves affected tenant IDs, error traces, and customer architecture topology",
        role: "technical-escalation-agent",
        tool: "get_active_context",
        requiresApproval: false,
        dependsOn: [],
      },
      {
        id: "diagnose_root_dependency",
        name: "Dependency Diagnosis",
        description: "Correlates incident timeline with recent cloud deploys or connector disruptions",
        role: "integration-api-health-agent",
        tool: "get_signals",
        requiresApproval: false,
        dependsOn: ["ingest_incident_context"],
      },
      {
        id: "draft_workaround_brief",
        name: "Mitigation Brief Drafting",
        description: "Prepares immediate mitigation advice and interim customer communication",
        role: "technical-escalation-agent",
        tool: "prepare_action",
        requiresApproval: false,
        dependsOn: ["diagnose_root_dependency"],
      },
      {
        id: "verify_incident_action",
        name: "TAM Mitigation Review",
        description: "Human TAM signs off on technical workaround prior to customer notification",
        role: "tam",
        tool: "get_action_plan",
        requiresApproval: true,
        approvalBoundary: "human_signoff",
        dependsOn: ["draft_workaround_brief"],
      },
      {
        id: "notify_customer_bridge",
        name: "Dispatch Customer Update",
        description: "Sends verified technical update to customer war room and updates Spine incident log",
        role: "governed-executor",
        tool: "approve_action",
        requiresApproval: false,
        dependsOn: ["verify_incident_action"],
      },
    ],
  },

  // ── 15. PROFESSIONAL SERVICES & DELIVERY (3 DAGs) ───────────────────────────
  "closed-won-sow-kickoff": {
    id: "closed-won-sow-kickoff",
    name: "Closed-Won SOW Kickoff",
    domain: "service",
    description: "Extracts scope, milestones, and deliverable commitments from signed SOWs to initialize delivery projects.",
    trigger: "sales.deal_closed_won",
    targetRole: "delivery-lead",
    estimatedDurationMs: 180000,
    steps: [
      {
        id: "extract_sow_terms",
        name: "SOW Contract Terms Extraction",
        description: "Parses signed SOW for billable hours, milestone deliverables, and completion deadlines",
        role: "service-twin",
        tool: "get_business_context",
        requiresApproval: false,
        dependsOn: [],
      },
      {
        id: "map_staffing_requirements",
        name: "Consultant Staffing Match",
        description: "Matches delivery requirements to consultant availability and skill certifications",
        role: "resource-allocation-agent",
        tool: "get_related",
        requiresApproval: false,
        dependsOn: ["extract_sow_terms"],
      },
      {
        id: "structure_delivery_milestones",
        name: "Milestone Plan Structuring",
        description: "Builds phased delivery project charter with billable milestones and checkpoints",
        role: "delivery-orchestration-agent",
        tool: "prepare_action",
        requiresApproval: false,
        dependsOn: ["map_staffing_requirements"],
      },
      {
        id: "approve_project_charter",
        name: "Project Charter Approval Gate",
        description: "Human delivery lead approves project plan, staffing roster, and kickoff agenda",
        role: "delivery-lead",
        tool: "get_action_plan",
        requiresApproval: true,
        approvalBoundary: "human_signoff",
        dependsOn: ["structure_delivery_milestones"],
      },
      {
        id: "initialize_spine_milestones",
        name: "Initialize Spine Delivery Records",
        description: "Creates canonical delivery project and milestone entities in Spine",
        role: "governed-executor",
        tool: "store_in_spine",
        requiresApproval: false,
        dependsOn: ["approve_project_charter"],
      },
    ],
  },

  "customer-status-report": {
    id: "customer-status-report",
    name: "Customer Delivery Status Report",
    domain: "service",
    description: "Compiles weekly implementation progress, burn rate vs SOW budget, and upcoming deliverable milestones.",
    trigger: "weekly_scheduled_or_manual",
    targetRole: "delivery-lead",
    estimatedDurationMs: 150000,
    steps: [
      {
        id: "aggregate_burn_and_progress",
        name: "Hours Burn & Progress Ingestion",
        description: "Aggregates timesheet logs, milestone completion percentages, and open delivery tasks",
        role: "milestone-sow-risk-agent",
        tool: "get_work",
        requiresApproval: false,
        dependsOn: [],
      },
      {
        id: "synthesize_milestone_status",
        name: "Milestone Velocity Synthesis",
        description: "Calculates burn velocity vs SOW budget cap and identifies potential scope creep",
        role: "delivery-orchestration-agent",
        tool: "get_evidence",
        requiresApproval: false,
        dependsOn: ["aggregate_burn_and_progress"],
      },
      {
        id: "draft_weekly_update",
        name: "Weekly Status Brief Drafting",
        description: "Drafts customer-facing executive status update highlighting achievements and upcoming gates",
        role: "service-twin",
        tool: "prepare_action",
        requiresApproval: false,
        dependsOn: ["synthesize_milestone_status"],
      },
      {
        id: "review_weekly_report",
        name: "Delivery Lead Signoff Gate",
        description: "Human delivery lead validates report accuracy and signs off for distribution",
        role: "delivery-lead",
        tool: "get_action_plan",
        requiresApproval: true,
        approvalBoundary: "human_signoff",
        dependsOn: ["draft_weekly_update"],
      },
      {
        id: "publish_status_report",
        name: "Publish Status Update",
        description: "Dispatches approved report to customer sponsors and archives milestone progress",
        role: "governed-executor",
        tool: "approve_action",
        requiresApproval: false,
        dependsOn: ["review_weekly_report"],
      },
    ],
  },

  "go-live-readiness-gate": {
    id: "go-live-readiness-gate",
    name: "Go-Live Readiness Gate",
    domain: "service",
    description: "Audits implementation completion, data migration integrity, and customer signoff criteria prior to CS handover.",
    trigger: "milestone.implementation_complete",
    targetRole: "delivery-lead",
    estimatedDurationMs: 240000,
    steps: [
      {
        id: "audit_deliverable_checklist",
        name: "SOW Deliverable Verification",
        description: "Checks that all contracted deliverables have accepted customer signoffs",
        role: "delivery-orchestration-agent",
        tool: "get_evidence",
        requiresApproval: false,
        dependsOn: [],
      },
      {
        id: "verify_data_migration",
        name: "Migration & Configuration Audit",
        description: "Validates historical record migration counts and production settings",
        role: "onboarding-handover-agent",
        tool: "get_signals",
        requiresApproval: false,
        dependsOn: ["audit_deliverable_checklist"],
      },
      {
        id: "compile_handover_dossier",
        name: "CS Handover Dossier Assembly",
        description: "Synthesizes customer architecture notes, key stakeholder contacts, and open items",
        role: "service-twin",
        tool: "prepare_action",
        requiresApproval: false,
        dependsOn: ["verify_data_migration"],
      },
      {
        id: "gate_approval_signoff",
        name: "Go-Live Executive Signoff",
        description: "Human delivery lead and CSM sign off on project completion and transition",
        role: "delivery-lead",
        tool: "get_action_plan",
        requiresApproval: true,
        approvalBoundary: "human_signoff",
        dependsOn: ["compile_handover_dossier"],
      },
      {
        id: "execute_steady_state_handover",
        name: "Transition to CS Steady State",
        description: "Updates account status to active steady-state and reassigns primary owner to CSM",
        role: "governed-executor",
        tool: "approve_action",
        requiresApproval: false,
        dependsOn: ["gate_approval_signoff"],
      },
    ],
  },

  // ── 16. CONTENT STRATEGY & EDITORIAL (3 DAGs) ───────────────────────────────
  "brief-to-publish-editorial": {
    id: "brief-to-publish-editorial",
    name: "Brief-to-Publish Editorial Pipeline",
    domain: "content",
    description: "Manages content lifecycle from initial research brief to brand voice check, staging review, and publishing.",
    trigger: "editorial_brief_created",
    targetRole: "content-strategist",
    estimatedDurationMs: 300000,
    steps: [
      {
        id: "ingest_editorial_brief",
        name: "Editorial Brief Ingestion",
        description: "Retrieves target audience personas, SEO focus keywords, and key messaging pillars",
        role: "editorial-planning-agent",
        tool: "get_business_context",
        requiresApproval: false,
        dependsOn: [],
      },
      {
        id: "draft_content_asset",
        name: "Content Asset Drafting",
        description: "Drafts comprehensive article or whitepaper incorporating verified domain context",
        role: "content-twin",
        tool: "prepare_action",
        requiresApproval: false,
        dependsOn: ["ingest_editorial_brief"],
      },
      {
        id: "audit_brand_compliance",
        name: "Brand Voice & Style Audit",
        description: "Scores draft against brand voice tone guidelines and checks readability metrics",
        role: "brand-voice-governance-agent",
        tool: "get_evidence",
        requiresApproval: false,
        dependsOn: ["draft_content_asset"],
      },
      {
        id: "editorial_review_gate",
        name: "Editor-in-Chief Review Gate",
        description: "Human editor reviews draft, verifies nuance, and approves for publication",
        role: "content-strategist",
        tool: "get_action_plan",
        requiresApproval: true,
        approvalBoundary: "human_signoff",
        dependsOn: ["audit_brand_compliance"],
      },
      {
        id: "publish_approved_content",
        name: "Publish to CMS & Spine",
        description: "Pushes published article to CMS and records publication record in Spine",
        role: "governed-executor",
        tool: "approve_action",
        requiresApproval: false,
        dependsOn: ["editorial_review_gate"],
      },
    ],
  },

  "claims-review-gate": {
    id: "claims-review-gate",
    name: "Claims & Fact Verification Gate",
    domain: "content",
    description: "Verifies statistical claims, customer quotes, and product feature capabilities in public-facing marketing copy.",
    trigger: "pre_publication_review",
    targetRole: "content-strategist",
    estimatedDurationMs: 180000,
    steps: [
      {
        id: "extract_substantive_claims",
        name: "Claim Extraction",
        description: "Extracts empirical metrics, feature claims, and performance assertions from copy",
        role: "brand-voice-governance-agent",
        tool: "get_context",
        requiresApproval: false,
        dependsOn: [],
      },
      {
        id: "verify_against_spine_truth",
        name: "Spine Verification & Fact Check",
        description: "Cross-references claims against verified benchmark data and legal guidelines",
        role: "content-twin",
        tool: "get_evidence",
        requiresApproval: false,
        dependsOn: ["extract_substantive_claims"],
      },
      {
        id: "draft_attribution_notes",
        name: "Attribution Footnotes Assembly",
        description: "Drafts source citations, methodology disclosures, and customer approvals",
        role: "brand-voice-governance-agent",
        tool: "prepare_action",
        requiresApproval: false,
        dependsOn: ["verify_against_spine_truth"],
      },
      {
        id: "content_lead_signoff",
        name: "Content & Legal Signoff",
        description: "Human content lead confirms factual accuracy and signs off for distribution",
        role: "content-strategist",
        tool: "get_action_plan",
        requiresApproval: true,
        approvalBoundary: "human_signoff",
        dependsOn: ["draft_attribution_notes"],
      },
      {
        id: "tag_verified_in_spine",
        name: "Record Verified Copy",
        description: "Tags marketing copy as verified fact in Spine organizational memory",
        role: "governed-executor",
        tool: "store_in_spine",
        requiresApproval: false,
        dependsOn: ["content_lead_signoff"],
      },
    ],
  },

  "multi-channel-asset-repurpose": {
    id: "multi-channel-asset-repurpose",
    name: "Multi-Channel Asset Repurposing",
    domain: "content",
    description: "Transforms long-form research, webinars, and case studies into modular social briefs, summaries, and newsletters.",
    trigger: "pillar_content_published",
    targetRole: "content-strategist",
    estimatedDurationMs: 200000,
    steps: [
      {
        id: "ingest_source_pillar",
        name: "Pillar Asset Ingestion",
        description: "Retrieves core key takeaways, diagrams, and quote snippets from pillar content",
        role: "content-repurposing-agent",
        tool: "get_business_context",
        requiresApproval: false,
        dependsOn: [],
      },
      {
        id: "generate_modular_derivations",
        name: "Modular Derivative Generation",
        description: "Generates LinkedIn threads, executive newsletter snippets, and short blog abstracts",
        role: "content-repurposing-agent",
        tool: "prepare_action",
        requiresApproval: false,
        dependsOn: ["ingest_source_pillar"],
      },
      {
        id: "score_channel_voice",
        name: "Channel-Specific Voice Audit",
        description: "Ensures derivatives adhere to platform-specific length constraints and tone",
        role: "brand-voice-governance-agent",
        tool: "get_evidence",
        requiresApproval: false,
        dependsOn: ["generate_modular_derivations"],
      },
      {
        id: "social_lead_review_gate",
        name: "Social Lead Signoff",
        description: "Human social lead reviews scheduled posts and derivative messaging",
        role: "content-strategist",
        tool: "get_action_plan",
        requiresApproval: true,
        approvalBoundary: "human_signoff",
        dependsOn: ["score_channel_voice"],
      },
      {
        id: "dispatch_scheduled_posts",
        name: "Schedule Derivative Posts",
        description: "Enqueues approved derivative posts into distribution calendar",
        role: "governed-executor",
        tool: "approve_action",
        requiresApproval: false,
        dependsOn: ["social_lead_review_gate"],
      },
    ],
  },
};

// ─── DOMAIN WORKFLOWS MAPPING ───────────────────────────────────────────────────

const DOMAIN_WORKFLOWS_MAP: Record<CanonicalDomain, WorkflowDagDefinition[]> = {
  "account-success": [
    BUSINESS_WORKFLOW_DAGS["qbr-generation"],
    BUSINESS_WORKFLOW_DAGS["red-account-triage"],
    BUSINESS_WORKFLOW_DAGS["contract-renewal"],
    BUSINESS_WORKFLOW_DAGS["tech-architecture-review"],
  ],
  cs: [
    BUSINESS_WORKFLOW_DAGS["qbr-generation"],
    BUSINESS_WORKFLOW_DAGS["red-account-triage"],
    BUSINESS_WORKFLOW_DAGS["contract-renewal"],
    BUSINESS_WORKFLOW_DAGS["tech-architecture-review"],
  ],
  "technical-account-success": [
    BUSINESS_WORKFLOW_DAGS["quarterly-technical-health-check"],
    BUSINESS_WORKFLOW_DAGS["api-deprecation-readiness"],
    BUSINESS_WORKFLOW_DAGS["poc-exit-review"],
    BUSINESS_WORKFLOW_DAGS["p1-escalation-triage"],
  ],
  sales: [
    BUSINESS_WORKFLOW_DAGS["inbound-lead-qualification"],
    BUSINESS_WORKFLOW_DAGS["deal-stage-advancement"],
    BUSINESS_WORKFLOW_DAGS["pipeline-velocity-forecast"],
    BUSINESS_WORKFLOW_DAGS["win-loss-synthesis"],
  ],
  "product-engineering": [
    BUSINESS_WORKFLOW_DAGS["deployment-verification"],
    BUSINESS_WORKFLOW_DAGS["incident-postmortem-rca"],
    BUSINESS_WORKFLOW_DAGS["feature-prd-synthesis"],
    BUSINESS_WORKFLOW_DAGS["sprint-backlog-triage"],
  ],
  engineering: [
    BUSINESS_WORKFLOW_DAGS["deployment-verification"],
    BUSINESS_WORKFLOW_DAGS["incident-postmortem-rca"],
    BUSINESS_WORKFLOW_DAGS["feature-prd-synthesis"],
    BUSINESS_WORKFLOW_DAGS["sprint-backlog-triage"],
  ],
  "founder-ops": [
    BUSINESS_WORKFLOW_DAGS["strategic-okr-alignment"],
    BUSINESS_WORKFLOW_DAGS["investor-update-assembly"],
    BUSINESS_WORKFLOW_DAGS["runway-burn-forecaster"],
    BUSINESS_WORKFLOW_DAGS["cross-dept-health-audit"],
    BUSINESS_WORKFLOW_DAGS["vendor-spend-optimization"],
    BUSINESS_WORKFLOW_DAGS["data-pipeline-freshness-audit"],
    BUSINESS_WORKFLOW_DAGS["soc2-compliance-drift-audit"],
  ],
  founder: [
    BUSINESS_WORKFLOW_DAGS["strategic-okr-alignment"],
    BUSINESS_WORKFLOW_DAGS["investor-update-assembly"],
    BUSINESS_WORKFLOW_DAGS["runway-burn-forecaster"],
    BUSINESS_WORKFLOW_DAGS["cross-dept-health-audit"],
    BUSINESS_WORKFLOW_DAGS["vendor-spend-optimization"],
    BUSINESS_WORKFLOW_DAGS["data-pipeline-freshness-audit"],
    BUSINESS_WORKFLOW_DAGS["soc2-compliance-drift-audit"],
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
  service: [
    BUSINESS_WORKFLOW_DAGS["closed-won-sow-kickoff"],
    BUSINESS_WORKFLOW_DAGS["customer-status-report"],
    BUSINESS_WORKFLOW_DAGS["go-live-readiness-gate"],
  ],
  marketing: [
    BUSINESS_WORKFLOW_DAGS["campaign-optimization-attribution"],
    BUSINESS_WORKFLOW_DAGS["content-calendar-seo"],
    BUSINESS_WORKFLOW_DAGS["lead-magnet-nurture"],
  ],
  content: [
    BUSINESS_WORKFLOW_DAGS["brief-to-publish-editorial"],
    BUSINESS_WORKFLOW_DAGS["claims-review-gate"],
    BUSINESS_WORKFLOW_DAGS["multi-channel-asset-repurpose"],
  ],
  finance: [
    BUSINESS_WORKFLOW_DAGS["ar-collections-followup"],
    BUSINESS_WORKFLOW_DAGS["rev-rec-audit-asc606"],
    BUSINESS_WORKFLOW_DAGS["invoice-threeway-matching"],
  ],
  operations: [
    { ...BUSINESS_WORKFLOW_DAGS["vendor-spend-optimization"], domain: "operations" },
  ],
  ops: [
    { ...BUSINESS_WORKFLOW_DAGS["data-pipeline-freshness-audit"], domain: "ops" },
    { ...BUSINESS_WORKFLOW_DAGS["soc2-compliance-drift-audit"], domain: "ops" },
  ],
  "human-resources": [
    BUSINESS_WORKFLOW_DAGS["employee-onboarding-provisioning"],
    BUSINESS_WORKFLOW_DAGS["performance-review-coordination"],
    BUSINESS_WORKFLOW_DAGS["team-engagement-attrition-pulse"],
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
export function resolveSpecialistAgentsForDomain(domain: CanonicalDomain | string): AgentDefinition[] {
  switch (domain) {
    case "cs":
    case "account-success": {
      const csTwin = DOMAIN_SPECIALIZED_AGENTS.find((a) => a.id === "cs-twin");
      const accountSuccessTwin = DOMAIN_SPECIALIZED_AGENTS.find(
        (a) => a.id === "account-success-twin"
      );
      return [
        ...(csTwin ? [csTwin] : []),
        ...(accountSuccessTwin ? [accountSuccessTwin] : []),
        CUSTOMER_INTELLIGENCE_AGENT,
        RENEWAL_FORECASTER_AGENT,
        ONBOARDING_ADOPTION_AGENT,
        SUCCESS_PLAN_AGENT,
      ];
    }
    case "technical-account-success": {
      const techTwin = DOMAIN_SPECIALIZED_AGENTS.find(
        (a) => a.id === "technical-account-success-twin"
      );
      return [
        ...(techTwin ? [techTwin] : []),
        ARCHITECTURE_READINESS_AGENT,
        INTEGRATION_API_HEALTH_AGENT,
        TECHNICAL_ESCALATION_AGENT,
        POC_MIGRATION_AGENT,
      ];
    }
    case "sales": {
      const salesTwin = DOMAIN_SPECIALIZED_AGENTS.find((a) => a.id === "sales-twin");
      return [
        ...(salesTwin ? [salesTwin] : []),
        PROSPECTING_AGENT,
        ACCOUNT_RESEARCH_AGENT,
        DEAL_SENTINEL_AGENT,
        SALES_FOLLOW_UP_AGENT,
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
        FORECAST_AGENT,
        FUNNEL_ANALYSIS_AGENT,
        REVENUE_RECONCILIATION_AGENT,
        TERRITORY_OPTIMIZATION_AGENT,
      ];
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
        CAMPAIGN_ANALYSIS_AGENT,
        DEMAND_GENERATION_AGENT,
        ATTRIBUTION_AGENT,
        LAUNCH_COORDINATION_AGENT,
      ];
    }
    case "content": {
      return [
        CONTENT_TWIN,
        EDITORIAL_PLANNING_AGENT,
        BRAND_VOICE_GOVERNANCE_AGENT,
        CONTENT_REPURPOSING_AGENT,
        CONTENT_PERFORMANCE_AGENT,
      ];
    }
    case "service": {
      return [
        SERVICE_TWIN,
        DELIVERY_ORCHESTRATION_AGENT,
        MILESTONE_SOW_RISK_AGENT,
        RESOURCE_ALLOCATION_AGENT,
        ONBOARDING_HANDOVER_AGENT,
      ];
    }
    case "support": {
      const supportTwin = DOMAIN_SPECIALIZED_AGENTS.find((a) => a.id === "support-twin");
      return [
        ...(supportTwin ? [supportTwin] : []),
        TICKET_TRIAGE_AGENT,
        RESOLUTION_RESEARCH_AGENT,
        ESCALATION_AGENT,
        SUPPORT_QUALITY_AGENT,
      ];
    }
    case "product-engineering":
    case "engineering": {
      const engineeringTwin = DOMAIN_SPECIALIZED_AGENTS.find(
        (a) => a.id === "engineering-twin"
      );
      const productTwin = DOMAIN_SPECIALIZED_AGENTS.find((a) => a.id === "product-twin");
      return [
        ...(engineeringTwin ? [engineeringTwin] : []),
        ...(productTwin ? [productTwin] : []),
        CODING_AGENT,
        CODE_REVIEW_AGENT,
        TESTING_AGENT,
        BUG_TRIAGE_AGENT,
        FEEDBACK_SYNTHESIS_AGENT,
        PRODUCT_PRIORITIZATION_AGENT,
        ADOPTION_ANALYSIS_AGENT,
        ROADMAP_INTELLIGENCE_AGENT,
      ];
    }
    case "finance": {
      const financeTwin = DOMAIN_SPECIALIZED_AGENTS.find((a) => a.id === "finance-twin");
      return [
        ...(financeTwin ? [financeTwin] : []),
        RECONCILIATION_AGENT,
        FINANCIAL_ANALYSIS_AGENT,
        COLLECTIONS_SUPPORT_AGENT,
        EXPENSE_EXCEPTION_AGENT,
      ];
    }
    case "human-resources":
    case "humanresources": {
      return [
        HUMAN_RESOURCES_TWIN,
        RECRUITMENT_COORDINATION_AGENT,
        HR_ONBOARDING_AGENT,
        WORKFORCE_PLANNING_AGENT,
        PEOPLE_OPERATIONS_AGENT,
      ];
    }
    case "legal": {
      return [
        LEGAL_TWIN,
        CONTRACT_ANALYSIS_AGENT,
        OBLIGATION_MONITORING_AGENT,
        LEGAL_REVIEW_SUPPORT_AGENT,
        COMPLIANCE_INTELLIGENCE_AGENT,
      ];
    }
    case "founder-ops":
    case "founder": {
      const founderTwin = DOMAIN_SPECIALIZED_AGENTS.find((a) => a.id === "founder-twin");
      const biTwin = DOMAIN_SPECIALIZED_AGENTS.find(
        (a) => a.id === "business-intelligence-twin"
      );
      return [
        ...(founderTwin ? [founderTwin] : []),
        ...(biTwin ? [biTwin] : []),
        EXECUTIVE_INTELLIGENCE_AGENT,
        STRATEGY_OBJECTIVES_AGENT,
        LEADERSHIP_BRIEFING_AGENT,
        ENTERPRISE_RISK_AGENT,
        WORKFLOW_ORCHESTRATION_AGENT,
        BOTTLENECK_ANALYSIS_AGENT,
        DEPENDENCY_COORDINATION_AGENT,
        OPERATIONS_BRIEFING_AGENT,
      ];
    }
    case "operations":
      return DOMAIN_SPECIALIZED_AGENTS.filter((agent) => agent.id === "operations-twin");
    case "ops":
      return DOMAIN_SPECIALIZED_AGENTS.filter((agent) => agent.id === "ops-twin");
    case "personal":
    case "general":
    default:
      return [];
  }
}

/**
 * Resolves the primary twin for a canonical domain.
 */
export function resolvePrimaryTwinForDomain(
  domain: CanonicalDomain | string,
  specialists: AgentDefinition[]
): AgentDefinition | undefined {
  if (domain === "sales") return specialists.find((a) => a.id === "sales-twin");
  if (domain === "cs" || domain === "account-success")
    return specialists.find((a) => a.id === "cs-twin") || specialists.find((a) => a.id === "account-success-twin");
  if (domain === "technical-account-success")
    return specialists.find((a) => a.id === "technical-account-success-twin");
  if (domain === "engineering")
    return specialists.find((a) => a.id === "engineering-twin") || specialists.find((a) => a.id === "product-twin");
  if (domain === "product-engineering")
    return specialists.find((a) => a.id === "engineering-twin") || specialists.find((a) => a.id === "product-twin");
  if (domain === "founder-ops" || domain === "founder")
    return specialists.find((a) => a.id === "founder-twin");
  if (domain === "operations") return specialists.find((a) => a.id === "operations-twin");
  if (domain === "ops") return specialists.find((a) => a.id === "ops-twin");
  if (domain === "revops") return specialists.find((a) => a.id === "revops-twin");
  if (domain === "marketing") return specialists.find((a) => a.id === "marketing-twin");
  if (domain === "content") return specialists.find((a) => a.id === "content-twin");
  if (domain === "service") return specialists.find((a) => a.id === "service-twin");
  if (domain === "support") return specialists.find((a) => a.id === "support-twin");
  if (domain === "finance") return specialists.find((a) => a.id === "finance-twin");
  if (domain === "human-resources" || domain === "humanresources")
    return specialists.find((a) => a.id === "human-resources-twin");
  if (domain === "legal") return specialists.find((a) => a.id === "legal-twin");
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
