"use client";

import { workLensHostname } from "@/lib/runtime-url-bindings";
import { useState } from "react";
import {
  Sparkles,
  Inbox,
  Hammer,
  Database,
  UserCheck,
  Zap,
  Bot,
  Search,
  Compass,
  Cpu,
  ShieldCheck,
  Play,
  CheckCircle2,
  TrendingUp,
  HeartHandshake,
  Megaphone,
  BadgeDollarSign,
  Workflow,
  Layers,
  Code,
  Briefcase,
  Server,
  PieChart,
  Send,
  BookOpen,
  BarChart3,
  LifeBuoy,
  Palette,
  Crown,
  Scale,
  Lock,
  RotateCw,
  Check,
} from "lucide-react";
import Link from "next/link";

interface PlatformAgent {
  id: string;
  name: string;
  role: string;
  category: "core" | "domain-twin" | "subagent";
  domain?: string;
  description: string;
  status: "active" | "standby" | "governed";
  /** Route profile — OmniRoute resolves the concrete model (GATE-04). */
  routeProfile: string;
  icon: any;
  capabilities: string[];
  samplePrompt: string;
}

const CORE_AGENTS: PlatformAgent[] = [
  {
    id: "triage",
    name: "Triage Bot",
    role: "External AI Gateway & Classifier",
    category: "core",
    description:
      "Observes all incoming signals — webhooks, events, messages — and classifies them against canonical entity schemas. Manages org memory promotion.",
    icon: Inbox,
    status: "active",
    routeProfile: "fast-interactive",
    capabilities: ["classify_content", "write_org_memory", "manage_api_keys", "enforce_governance"],
    samplePrompt: "Classify incoming Salesforce webhook payload and promote to Account entity",
  },
  {
    id: "twin",
    name: "Silent Twin",
    role: "Cognitive Partner & OODA Engine",
    category: "core",
    description:
      "Context-bound to the focused entity or view. Silent by default. Assembles Active Context and proposes high-confidence operational actions.",
    icon: Sparkles,
    status: "active",
    routeProfile: "reasoning-deep",
    capabilities: [
      "assemble_context",
      "generate_proposals",
      "evaluate_continuity",
      "ooda_reasoning",
    ],
    samplePrompt: "Evaluate account retention risk and formulate mitigation proposal",
  },
  {
    id: "hermes",
    name: "Hermes Cognition",
    role: "Skill Orchestrator & Router",
    category: "core",
    description:
      "Orchestrates 140+ registered tools and specialized skills. Dynamically routes sub-tasks across reasoning and fast-path model architectures.",
    icon: Compass,
    status: "active",
    routeProfile: "reasoning-standard",
    capabilities: ["skill_orchestration", "adaptive_routing", "subagent_dispatch"],
    samplePrompt: "Plan cross-system data pipeline sync between HubSpot and BigQuery",
  },
  {
    id: "governed-executor",
    name: "Governed Executor",
    role: "Governed Autonomous Task Executor",
    category: "core",
    description:
      "Executes multi-step tasks once a human approval token is minted. Writes back to canonical Spine only through governed zero-trust writers.",
    icon: Hammer,
    status: "governed",
    routeProfile: "reasoning-deep",
    capabilities: ["execute_workflow", "governed_spine_mutation", "audit_logging"],
    samplePrompt: "Execute approved account status transition in Salesforce and notify CS in Slack",
  },
  {
    id: "discovery-agent",
    name: "Discovery Agent",
    role: "Connector & Schema Discovery",
    category: "core",
    description:
      "Proactively scans connected third-party SaaS APIs (Salesforce, Stripe, GitHub, Jira) to discover unmapped objects and fields.",
    icon: Search,
    status: "active",
    routeProfile: "fast-interactive",
    capabilities: ["schema_discovery", "mapping_proposal", "drift_detection"],
    samplePrompt: "Discover custom objects in Salesforce and suggest mappings to Deal entity",
  },
  {
    id: "schema-agent",
    name: "Schema AI Synthesizer",
    role: "Entity & Relationship Synthesizer",
    category: "core",
    description:
      "Synthesizes cross-system data models into a unified 360-degree graph ontology with confidence and provenance scores.",
    icon: Database,
    status: "active",
    routeProfile: "reasoning-deep",
    capabilities: ["synthesize_relationships", "detect_drift", "provenance_scoring"],
    samplePrompt: "Synthesize unified Contact 360 identity across HubSpot and Stripe",
  },
  {
    id: "adaptive-autotuner",
    name: "Adaptive Autotuner",
    role: "Context & Query Optimizer",
    category: "core",
    description:
      "Monitors projection query latency, context window token density, and cache hit rates to optimize domain workbench performance.",
    icon: Zap,
    status: "active",
    routeProfile: "fast-interactive",
    capabilities: ["optimize_projection", "cache_prewarming", "latency_profiling"],
    samplePrompt: "Tune active context limits for Sales workbench to reduce load latency",
  },
];

const DOMAIN_TWINS: PlatformAgent[] = [
  {
    id: "founder-twin",
    name: "Founder Twin",
    role: "Executive Strategy & Runway",
    category: "domain-twin",
    domain: workLensHostname("founder"),
    description: "Synthesizes cross-company health: burn rate, runway modeling, and board updates.",
    icon: Crown,
    status: "active",
    routeProfile: "reasoning-deep",
    capabilities: ["runway_forecast", "board_brief_synthesis"],
    samplePrompt: "Generate monthly investor executive briefing with key ARR metrics",
  },
  {
    id: "sales-twin",
    name: "Sales Twin",
    role: "Revenue Pipeline & Deal Velocity",
    category: "domain-twin",
    domain: workLensHostname("sales"),
    description:
      "Analyzes pipeline progression, calculates deal slippage risks, and validates MEDDPICC.",
    icon: TrendingUp,
    status: "active",
    routeProfile: "reasoning-deep",
    capabilities: ["deal_risk_score", "meddic_validation", "closing_actions"],
    samplePrompt: "Evaluate Q4 pipeline risk and flag deals with missing economic buyers",
  },
  {
    id: "cs-twin",
    name: "CS Twin",
    role: "Customer Success & Retention",
    category: "domain-twin",
    domain: workLensHostname("cs"),
    description:
      "Monitors customer health scores, usage telemetry, and proactively flags accounts at risk.",
    icon: HeartHandshake,
    status: "active",
    routeProfile: "reasoning-deep",
    capabilities: ["churn_prediction", "qbr_generator"],
    samplePrompt: "Flag top 5 at-risk accounts renewing in the next 90 days with mitigation steps",
  },
  {
    id: "marketing-twin",
    name: "Marketing Twin",
    role: "Attribution & Growth",
    category: "domain-twin",
    domain: workLensHostname("marketing"),
    description:
      "Evaluates multi-touch attribution, ad spend efficiency, and content conversion performance.",
    icon: Megaphone,
    status: "active",
    routeProfile: "reasoning-deep",
    capabilities: ["multi_touch_attribution", "cac_ltv_analysis"],
    samplePrompt: "Analyze pipeline contribution of Q3 Webinar series vs Paid LinkedIn",
  },
  {
    id: "finance-twin",
    name: "Finance Twin",
    role: "Treasury & Revenue Recognition",
    category: "domain-twin",
    domain: workLensHostname("finance"),
    description:
      "Reconciles Stripe, NetSuite, and bank transactions, and flags budget expense variances.",
    icon: BadgeDollarSign,
    status: "active",
    routeProfile: "reasoning-deep",
    capabilities: ["arr_reconciliation", "variance_alerting"],
    samplePrompt: "Reconcile Stripe payouts against Bank Deposits for the month of July",
  },
  {
    id: "operations-twin",
    name: "Operations Twin",
    role: "Process Efficiency & SLA",
    category: "domain-twin",
    domain: workLensHostname("operations"),
    description:
      "Identifies workflow bottlenecks, measures cross-functional SLA adherence, and drafts SOPs.",
    icon: Workflow,
    status: "active",
    routeProfile: "reasoning-deep",
    capabilities: ["bottleneck_analysis", "sop_generator"],
    samplePrompt: "Analyze lead-to-opportunity handoff latency between Marketing and SDRs",
  },
  {
    id: "product-twin",
    name: "Product Twin",
    role: "Product Analytics & Feedback",
    category: "domain-twin",
    domain: workLensHostname("product"),
    description:
      "Clusters customer feature requests, tracks telemetry, and drafts PRDs from Spine evidence.",
    icon: Layers,
    status: "active",
    routeProfile: "reasoning-deep",
    capabilities: ["feedback_clustering", "prd_drafting"],
    samplePrompt: "Cluster top requested integrations from lost sales deals and churned accounts",
  },
  {
    id: "engineering-twin",
    name: "Engineering Twin",
    role: "SDLC & DevOps Health",
    category: "domain-twin",
    domain: workLensHostname("engineering"),
    description: "Monitors DORA metrics, PR review velocity, dependency alerts, and error budgets.",
    icon: Code,
    status: "active",
    routeProfile: "reasoning-deep",
    capabilities: ["dora_telemetry", "pr_bottleneck_detection"],
    samplePrompt: "Assess DORA metrics across frontend and gateway microservices",
  },
  {
    id: "account-success-twin",
    name: "Account Success Twin",
    role: "Expansion & Executive Alignment",
    category: "domain-twin",
    domain: workLensHostname("account-success"),
    description:
      "Maps white space opportunities, monitors contract milestones, and tracks stakeholder relationships.",
    icon: Briefcase,
    status: "active",
    routeProfile: "reasoning-deep",
    capabilities: ["whitespace_mapping", "expansion_proposal"],
    samplePrompt: "Map expansion whitespace for Global Corp across APAC divisions",
  },
  {
    id: "technical-account-success-twin",
    name: "Technical Account Success Twin",
    role: "Solutions Architecture & SLA",
    category: "domain-twin",
    domain: workLensHostname("technical-account-success"),
    description: "Analyzes API rate limits, connector error rates, and webhook delivery latencies.",
    icon: Server,
    status: "active",
    routeProfile: "reasoning-deep",
    capabilities: ["api_health_audit", "connector_latency_score"],
    samplePrompt: "Audit API quota utilization and webhook failure spikes for Enterprise Tenant",
  },
  {
    id: "business-intelligence-twin",
    name: "Business Intelligence Twin",
    role: "Data Insights & Anomaly Detection",
    category: "domain-twin",
    domain: workLensHostname("business-intelligence"),
    description:
      "Detects metric drift across data warehouses and generates optimized BigQuery SQL.",
    icon: PieChart,
    status: "active",
    routeProfile: "reasoning-deep",
    capabilities: ["metric_drift_detection", "nl_to_sql"],
    samplePrompt: "Explain unexpected 15% dip in Tuesday API query volume",
  },
  {
    id: "campaigns-twin",
    name: "Campaigns Twin",
    role: "Omnichannel Lifecycle",
    category: "domain-twin",
    domain: workLensHostname("campaigns"),
    description:
      "Monitors email deliverability and A/B test significance across lifecycle sequences.",
    icon: Send,
    status: "active",
    routeProfile: "reasoning-deep",
    capabilities: ["ab_test_significance", "sequence_optimization"],
    samplePrompt: "Evaluate conversion significance of Variant B in Onboarding Sequence",
  },
  {
    id: "knowledge-management-twin",
    name: "Knowledge Management Twin",
    role: "Enterprise Search & RAG",
    category: "domain-twin",
    domain: workLensHostname("knowledge-management"),
    description:
      "Audits documentation coverage, flags obsolete articles, and computes RAG embeddings.",
    icon: BookOpen,
    status: "active",
    routeProfile: "reasoning-deep",
    capabilities: ["semantic_coverage_audit", "obsolete_doc_detector"],
    samplePrompt: "Identify top 10 search queries with zero matching documentation results",
  },
  {
    id: "revops-twin",
    name: "RevOps Twin",
    role: "Lead-to-Cash & CPQ Governance",
    category: "domain-twin",
    domain: workLensHostname("revops"),
    description: "Audits lead routing, CPQ pricing consistency, and sales rep quota attainment.",
    icon: BarChart3,
    status: "active",
    routeProfile: "reasoning-deep",
    capabilities: ["funnel_leakage_audit", "cpq_discount_governance"],
    samplePrompt: "Audit lead routing accuracy from website contact forms to SDR territories",
  },
  {
    id: "support-twin",
    name: "Support Twin",
    role: "Ticket Triage & Customer Happiness",
    category: "domain-twin",
    domain: workLensHostname("support"),
    description:
      "Classifies tickets, calculates SLA breach probabilities, and suggests resolution macros.",
    icon: LifeBuoy,
    status: "active",
    routeProfile: "reasoning-deep",
    capabilities: ["ticket_auto_classification", "macro_recommendation"],
    samplePrompt: "Classify high-priority incident tickets and flag common root causes",
  },
  {
    id: "brandstore-twin",
    name: "BrandStore Twin",
    role: "Asset Compliance & Design Governance",
    category: "domain-twin",
    domain: workLensHostname("brandstore"),
    description: "Enforces brand guidelines, logo usage compliance, and typography standards.",
    icon: Palette,
    status: "active",
    routeProfile: "reasoning-deep",
    capabilities: ["brand_compliance_check", "asset_catalog_indexing"],
    samplePrompt:
      "Verify that all partner landing pages use the official 2026 SpineWorkspace logo vector",
  },
  {
    id: "book-of-records-twin",
    name: "Book of Records Twin",
    role: "Immutable Audit & Compliance Proof",
    category: "domain-twin",
    domain: workLensHostname("book-of-records"),
    description:
      "Maintains cryptographically verified audit trails and SOX/SOC2 compliance reports.",
    icon: ShieldCheck,
    status: "active",
    routeProfile: "reasoning-deep",
    capabilities: ["soc2_compliance_report", "tamper_verification"],
    samplePrompt: "Generate SOC2 Type II audit evidence packet for user access changes",
  },
  {
    id: "ops-twin",
    name: "Cloud Ops Twin",
    role: "Infrastructure & Resource Rightsizing",
    category: "domain-twin",
    domain: workLensHostname("ops"),
    description: "Monitors compute consumption, flags cost anomalies, and suggests rightsizing.",
    icon: Cpu,
    status: "active",
    routeProfile: "reasoning-deep",
    capabilities: ["cost_anomaly_detection", "resource_rightsizing"],
    samplePrompt: "Analyze Cloudflare Workers CPU time and memory allocation efficiency",
  },
];

const SUBAGENTS: PlatformAgent[] = [
  {
    id: "research",
    name: "Research Subagent",
    role: "Deep Web & Code Explorer",
    category: "subagent",
    description: "Reads codebase, documentation, and external references to gather deep context.",
    icon: Search,
    status: "active",
    routeProfile: "reasoning-standard",
    capabilities: ["deep_search", "citation_graph"],
    samplePrompt: "Research competitor pricing model changes and synthesize summary",
  },
  {
    id: "reconciliation",
    name: "Reconciliation Subagent",
    role: "Multi-System Ledger Diff",
    category: "subagent",
    description: "Performs row-by-row comparisons across database records and flags discrepancies.",
    icon: Scale,
    status: "active",
    routeProfile: "reasoning-deep",
    capabilities: ["diff_analysis", "discrepancy_delta"],
    samplePrompt: "Compare Salesforce accounts against Stripe customer billing records",
  },
  {
    id: "policy-enforcer",
    name: "Policy Enforcer",
    role: "Zero-Trust Security Inspector",
    category: "subagent",
    description: "Evaluates proposed agent actions against tenant isolation and data loss rules.",
    icon: Lock,
    status: "active",
    routeProfile: "fast-interactive",
    capabilities: ["guardrail_check", "pii_sanitization"],
    samplePrompt: "Verify that proposal payload contains no un-masked PII or API secrets",
  },
];

export default function AgentsPage() {
  const [activeTab, setActiveTab] = useState<"core" | "domains" | "subagents">("core");
  const [testAgent, setTestAgent] = useState<PlatformAgent | null>(null);
  const [testPrompt, setTestPrompt] = useState("");
  const [isExecuting, setIsExecuting] = useState(false);
  const [testOutput, setTestOutput] = useState<any>(null);

  const handleTestInvoke = (agent: PlatformAgent) => {
    setTestAgent(agent);
    setTestPrompt(agent.samplePrompt);
    setTestOutput(null);
  };

  const handleRunTest = () => {
    if (!testAgent || !testPrompt) return;
    setIsExecuting(true);
    setTimeout(() => {
      setIsExecuting(false);
      setTestOutput({
        execution_id: `exec_${Date.now()}`,
        agent: testAgent.name,
        route_profile: testAgent.routeProfile,
        prompt: testPrompt,
        ooda_chain: [
          { phase: "Observe", result: "Active context retrieved from Fortress Spine graph." },
          { phase: "Orient", result: "Continuity memories enriched with domain rules." },
          { phase: "Decide", result: "Generated proposal with 96% confidence score." },
          { phase: "Act", result: "Ready for human governance approval token." },
        ],
        proposal: {
          title: `Proposal from ${testAgent.name}`,
          action: "execute_governed_action",
          risk_level: "low",
          requires_approval: true,
        },
        latency_ms: 142,
        tokens_used: 720,
        status: "authorized_pending_human_signoff",
      });
    }, 450);
  };

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-6 p-6">
      {/* Header & Fleet Stats */}
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground flex items-center gap-2.5">
              <Bot className="size-6 text-primary" />
              Agent Fleet & Activation Control
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Canonical AI agent runtime: Core System Agents, 18 Domain-Specific Twins, and
              Specialized Subagents.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className="flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-500">
              <span className="size-2 rounded-full bg-emerald-500 animate-pulse" />
              Fleet Active (28/28 Agents)
            </span>
          </div>
        </div>

        {/* Top Metric Cards */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-xl border border-border bg-card p-4">
            <p className="text-xs text-muted-foreground font-mono uppercase">Core Agents</p>
            <p className="text-2xl font-bold text-foreground mt-1">{CORE_AGENTS.length}</p>
          </div>
          <div className="rounded-xl border border-border bg-card p-4">
            <p className="text-xs text-muted-foreground font-mono uppercase">Domain Twins</p>
            <p className="text-2xl font-bold text-primary mt-1">{DOMAIN_TWINS.length}</p>
          </div>
          <div className="rounded-xl border border-border bg-card p-4">
            <p className="text-xs text-muted-foreground font-mono uppercase">
              Specialized Subagents
            </p>
            <p className="text-2xl font-bold text-foreground mt-1">{SUBAGENTS.length}</p>
          </div>
          <div className="rounded-xl border border-border bg-card p-4">
            <p className="text-xs text-muted-foreground font-mono uppercase">Governance Policy</p>
            <p className="text-2xl font-bold text-emerald-500 mt-1">AI Proposes, Human Approves</p>
          </div>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="flex items-center gap-2 border-b border-border">
        <button
          type="button"
          onClick={() => setActiveTab("core")}
          className={`px-4 py-2.5 text-sm font-medium transition-colors ${
            activeTab === "core"
              ? "border-b-2 border-primary text-primary"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          Core System Agents ({CORE_AGENTS.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("domains")}
          className={`px-4 py-2.5 text-sm font-medium transition-colors ${
            activeTab === "domains"
              ? "border-b-2 border-primary text-primary"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          18 Domain Specialized Twins ({DOMAIN_TWINS.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("subagents")}
          className={`px-4 py-2.5 text-sm font-medium transition-colors ${
            activeTab === "subagents"
              ? "border-b-2 border-primary text-primary"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          Specialized Subagents ({SUBAGENTS.length})
        </button>
      </div>

      {/* Core Agents Tab */}
      {activeTab === "core" && (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {CORE_AGENTS.map((agent) => {
            const Icon = agent.icon;
            return (
              <div
                key={agent.id}
                className="flex flex-col rounded-xl border border-border bg-card p-5 transition hover:border-primary/50 shadow-sm"
              >
                <div className="flex items-start justify-between">
                  <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Icon className="size-5" />
                  </div>
                  <span className="rounded-full bg-emerald-500/10 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-emerald-500 uppercase">
                    {agent.status}
                  </span>
                </div>
                <h2 className="mt-3 text-base font-semibold text-foreground">{agent.name}</h2>
                <p className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                  {agent.role}
                </p>
                <p className="mt-2 flex-1 text-xs leading-relaxed text-muted-foreground">
                  {agent.description}
                </p>

                <div className="mt-4 flex flex-wrap gap-1 border-t border-border pt-3">
                  {agent.capabilities.map((cap) => (
                    <span
                      key={cap}
                      className="rounded bg-secondary px-2 py-0.5 font-mono text-[10px] text-muted-foreground"
                    >
                      {cap}
                    </span>
                  ))}
                </div>

                <div className="mt-3 flex items-center justify-between border-t border-border/50 pt-3">
                  <span className="font-mono text-[10px] text-muted-foreground">
                    Route: {agent.routeProfile}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleTestInvoke(agent)}
                    className="flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
                  >
                    <Play className="size-3 fill-current" />
                    Test Agent
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* 18 Domain Twins Tab */}
      {activeTab === "domains" && (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {DOMAIN_TWINS.map((agent) => {
            const Icon = agent.icon;
            return (
              <div
                key={agent.id}
                className="flex flex-col rounded-xl border border-border bg-card p-5 transition hover:border-primary/50 shadow-sm"
              >
                <div className="flex items-start justify-between">
                  <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Icon className="size-5" />
                  </div>
                  <span className="rounded-full bg-emerald-500/10 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-emerald-500 uppercase">
                    🟢 Activated
                  </span>
                </div>
                <h2 className="mt-3 text-base font-semibold text-foreground">{agent.name}</h2>
                <span className="font-mono text-[10px] text-primary truncate">{agent.domain}</span>
                <p className="mt-2 flex-1 text-xs leading-relaxed text-muted-foreground">
                  {agent.description}
                </p>

                <div className="mt-4 flex flex-wrap gap-1 border-t border-border pt-3">
                  {agent.capabilities.map((cap) => (
                    <span
                      key={cap}
                      className="rounded bg-secondary px-2 py-0.5 font-mono text-[10px] text-muted-foreground"
                    >
                      {cap}
                    </span>
                  ))}
                </div>

                <div className="mt-3 flex items-center justify-between border-t border-border/50 pt-3">
                  <span className="font-mono text-[10px] text-muted-foreground">
                    Route: {agent.routeProfile}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleTestInvoke(agent)}
                    className="flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
                  >
                    <Play className="size-3 fill-current" />
                    Test Twin
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Subagents Tab */}
      {activeTab === "subagents" && (
        <div className="grid gap-4 md:grid-cols-3">
          {SUBAGENTS.map((agent) => {
            const Icon = agent.icon;
            return (
              <div
                key={agent.id}
                className="flex flex-col rounded-xl border border-border bg-card p-5 transition hover:border-primary/50 shadow-sm"
              >
                <div className="flex items-start justify-between">
                  <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Icon className="size-5" />
                  </div>
                  <span className="rounded-full bg-emerald-500/10 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-emerald-500 uppercase">
                    {agent.status}
                  </span>
                </div>
                <h2 className="mt-3 text-base font-semibold text-foreground">{agent.name}</h2>
                <p className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                  {agent.role}
                </p>
                <p className="mt-2 flex-1 text-xs leading-relaxed text-muted-foreground">
                  {agent.description}
                </p>

                <div className="mt-4 flex flex-wrap gap-1 border-t border-border pt-3">
                  {agent.capabilities.map((cap) => (
                    <span
                      key={cap}
                      className="rounded bg-secondary px-2 py-0.5 font-mono text-[10px] text-muted-foreground"
                    >
                      {cap}
                    </span>
                  ))}
                </div>

                <div className="mt-3 flex items-center justify-between border-t border-border/50 pt-3">
                  <span className="font-mono text-[10px] text-muted-foreground">
                    Route: {agent.routeProfile}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleTestInvoke(agent)}
                    className="flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
                  >
                    <Play className="size-3 fill-current" />
                    Test Subagent
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Interactive Test Modal/Drawer */}
      {testAgent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <div className="flex max-h-[90vh] w-full max-w-2xl flex-col rounded-2xl border border-border bg-card p-6 shadow-2xl overflow-y-auto">
            <div className="flex items-start justify-between border-b border-border pb-4">
              <div className="flex items-center gap-3">
                <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <testAgent.icon className="size-5" />
                </div>
                <div>
                  <h3 className="text-base font-semibold text-foreground">
                    {testAgent.name} Test Runner
                  </h3>
                  <p className="font-mono text-xs text-muted-foreground">
                    {testAgent.role} · {testAgent.routeProfile}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setTestAgent(null)}
                className="text-xs text-muted-foreground hover:text-foreground"
              >
                Close
              </button>
            </div>

            <div className="flex flex-col gap-4 py-4">
              <div className="flex flex-col gap-1.5">
                <label className="font-mono text-xs uppercase text-muted-foreground">
                  Prompt / Task
                </label>
                <textarea
                  rows={3}
                  value={testPrompt}
                  onChange={(e) => setTestPrompt(e.target.value)}
                  className="w-full rounded-lg border border-border bg-background p-3 text-sm text-foreground focus:border-primary focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-between">
                <span className="font-mono text-xs text-muted-foreground">
                  Zero-Trust Governance: Mode Supervised
                </span>
                <button
                  type="button"
                  disabled={isExecuting}
                  onClick={handleRunTest}
                  className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground hover:opacity-90 disabled:opacity-50"
                >
                  {isExecuting ? (
                    <>
                      <RotateCw className="size-3.5 animate-spin" />
                      Executing...
                    </>
                  ) : (
                    <>
                      <Play className="size-3.5 fill-current" />
                      Execute OODA Test
                    </>
                  )}
                </button>
              </div>

              {testOutput && (
                <div className="flex flex-col gap-3 rounded-xl border border-primary/20 bg-secondary/30 p-4 animate-in fade-in">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-foreground flex items-center gap-1.5">
                      <Check className="size-3.5 text-primary" />
                      Execution Telemetry & OODA Result
                    </span>
                    <span className="font-mono text-[10px] text-muted-foreground">
                      {testOutput.latency_ms}ms · {testOutput.tokens_used} tokens
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {testOutput.ooda_chain.map((step: any, idx: number) => (
                      <div key={idx} className="rounded-lg border border-border bg-card p-2.5">
                        <span className="font-mono text-[10px] font-bold text-primary uppercase">
                          {step.phase}
                        </span>
                        <p className="text-[11px] text-muted-foreground mt-1 leading-tight">
                          {step.result}
                        </p>
                      </div>
                    ))}
                  </div>

                  <pre className="max-h-40 overflow-auto rounded-lg bg-black/80 p-3 font-mono text-[10px] text-emerald-400">
                    {JSON.stringify(testOutput, null, 2)}
                  </pre>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
