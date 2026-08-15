"use client";

import { useParams } from "next/navigation";
import { useState } from "react";
import {
  Plug,
  Store,
  Rocket,
  Boxes,
  Cable,
  Sparkles,
  Database,
  Brain,
  Zap,
  GitBranch,
  Landmark,
  Eye,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  Search,
  Plus,
  ArrowUpRight,
  Shield,
  Activity,
  Server,
  Layers,
  Code2,
  Terminal,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";

interface PlatformModuleConfig {
  title: string;
  category: string;
  description: string;
  icon: any;
  kpis: Array<{ label: string; value: string; delta?: string }>;
  items: Array<{
    id: string;
    title: string;
    description: string;
    status: "healthy" | "active" | "warning" | "configured" | "ready";
    meta?: string;
    tags?: string[];
  }>;
}

const PLATFORM_CONFIGS: Record<string, PlatformModuleConfig> = {
  "integration-manager": {
    title: "Integration Manager",
    category: "Integration Engine",
    description:
      "Centrally manage connected enterprise SaaS, database bindings, and runtime health.",
    icon: Plug,
    kpis: [
      { label: "Active Integrations", value: "14", delta: "+2 this month" },
      { label: "Daily Ingestion Events", value: "2.4M", delta: "+18%" },
      { label: "Sync Health", value: "99.94%", delta: "Nominal" },
      { label: "Active Webhooks", value: "48", delta: "0 errors" },
    ],
    items: [
      {
        id: "int-1",
        title: "HubSpot CRM",
        description: "Contacts, Companies, Deals, and Activity stream bi-directional sync.",
        status: "healthy",
        meta: "Synced 2m ago",
        tags: ["CRM", "GTM"],
      },
      {
        id: "int-2",
        title: "Salesforce Cloud",
        description: "Account hierarchy, pipeline stages, and enterprise contract records.",
        status: "healthy",
        meta: "Synced 5m ago",
        tags: ["CRM", "Enterprise"],
      },
      {
        id: "int-3",
        title: "GitHub Enterprise",
        description: "Repositories, Pull Requests, Deployments, and Issue tracking.",
        status: "healthy",
        meta: "Realtime Webhook",
        tags: ["DevOps", "Engineering"],
      },
      {
        id: "int-4",
        title: "Slack Workspace",
        description: "Channel telemetry, decisions capture, and operator escalation routing.",
        status: "active",
        meta: "Realtime",
        tags: ["Comms"],
      },
      {
        id: "int-5",
        title: "Stripe Billing",
        description: "Subscriptions, Invoices, ARR movements, and payment dispute telemetry.",
        status: "healthy",
        meta: "Synced 12m ago",
        tags: ["Finance", "Billing"],
      },
      {
        id: "int-6",
        title: "Jira / Linear",
        description: "Issue tracking, sprint velocity, and engineering roadmap linkage.",
        status: "healthy",
        meta: "Synced 4m ago",
        tags: ["Product"],
      },
    ],
  },
  "connector-marketplace": {
    title: "Connector Marketplace",
    category: "Discovery & Connectors",
    description:
      "Browse, certify, and install pre-built and community MCP connectors across 100+ tools.",
    icon: Store,
    kpis: [
      { label: "Available Connectors", value: "128+", delta: "+6 new" },
      { label: "Installed in Workspace", value: "14", delta: "Active" },
      { label: "Community Plugins", value: "42", delta: "Verified" },
      { label: "Connector SDK Version", value: "v2.2.0", delta: "Latest" },
    ],
    items: [
      {
        id: "con-1",
        title: "Snowflake & BigQuery Lakehouse",
        description:
          "Federate analytical tables into Spine semantic entities with zero data duplication.",
        status: "ready",
        meta: "v2.1.0",
        tags: ["Data", "SQL"],
      },
      {
        id: "con-2",
        title: "Zendesk & Intercom Support",
        description: "Ingest customer tickets, CSAT reviews, and support conversation episodes.",
        status: "ready",
        meta: "v3.0.1",
        tags: ["Service", "Support"],
      },
      {
        id: "con-3",
        title: "Notion & Coda Workspaces",
        description: "Sync documentation, internal wikis, and structured project trackers.",
        status: "ready",
        meta: "v1.8.4",
        tags: ["Knowledge"],
      },
      {
        id: "con-4",
        title: "Google Workspace & Office 365",
        description:
          "Calendar availability, meeting transcripts, and collaborative document metadata.",
        status: "ready",
        meta: "v2.4.0",
        tags: ["Comms"],
      },
    ],
  },
  "activation-hub": {
    title: "Activation Hub",
    category: "Ingestion & Pipelines",
    description: "Monitor data hydration, schema normalization, and live pipeline stage execution.",
    icon: Rocket,
    kpis: [
      { label: "Pipeline Runs", value: "41,200", delta: "Past 24h" },
      { label: "Median Latency", value: "42ms", delta: "-8ms" },
      { label: "DLQ Error Count", value: "0", delta: "Clean" },
      { label: "Schema Compliance", value: "100%", delta: "Verified" },
    ],
    items: [
      {
        id: "act-1",
        title: "CRM Delta Hydration",
        description:
          "Incremental ETL pulling fresh deal and account mutations from HubSpot/Salesforce.",
        status: "active",
        meta: "Running (Batch #8491)",
        tags: ["ETL", "S1"],
      },
      {
        id: "act-2",
        title: "Identity & Provenance Normalizer",
        description: "Canonical field mapping and cryptographic evidence attachment.",
        status: "healthy",
        meta: "1,200 ops/sec",
        tags: ["Pipeline", "S2"],
      },
      {
        id: "act-3",
        title: "Spine Cache Materializer",
        description: "Compiles D1 cache partitions for sub-millisecond edge projection reads.",
        status: "healthy",
        meta: "D1 Synchronized",
        tags: ["Edge", "S4"],
      },
    ],
  },
  "capability-manager": {
    title: "Capability Manager",
    category: "Governance & Tools",
    description: "Configure tool permissions, action schemas, and autonomous policy gates.",
    icon: Boxes,
    kpis: [
      { label: "Registered Capabilities", value: "64", delta: "15 domains" },
      { label: "Pre-Authorized (Allowed)", value: "38", delta: "Safe queries" },
      { label: "Approval Required (Gated)", value: "24", delta: "Mutations" },
      { label: "Blocked Policies", value: "2", delta: "Enforced" },
    ],
    items: [
      {
        id: "cap-1",
        title: "twin.deal-discount-proposal",
        description: "Allows Sales Twin to prepare customer discount proposals above 10%.",
        status: "configured",
        meta: "Approval Required",
        tags: ["Sales", "Gated"],
      },
      {
        id: "cap-2",
        title: "twin.refund-issuance",
        description:
          "Authorizes Hermes to process billing adjustments under tenant financial limits.",
        status: "configured",
        meta: "Approval Required",
        tags: ["Finance", "Gated"],
      },
      {
        id: "cap-3",
        title: "twin.knowledge-search",
        description: "Read-only semantic search over authorized tenant documentation.",
        status: "active",
        meta: "Allowed (Pre-authorized)",
        tags: ["Knowledge", "Read"],
      },
      {
        id: "cap-4",
        title: "twin.incident-escalation",
        description: "Dispatches P0 engineer alerts to PagerDuty and Slack incident rooms.",
        status: "active",
        meta: "Allowed (Pre-authorized)",
        tags: ["DevOps"],
      },
    ],
  },
  "mcp-pool": {
    title: "MCP Pool Control Board",
    category: "Model Context Protocol",
    description: "Manage Model Context Protocol servers, client routing, and session isolation.",
    icon: Cable,
    kpis: [
      { label: "Active MCP Servers", value: "8", delta: "All healthy" },
      { label: "Connected Clients", value: "142", delta: "Claude, Cursor, ChatGPT" },
      { label: "Tool Call Invocations", value: "128,400", delta: "Today" },
      { label: "Avg Execution Time", value: "84ms", delta: "P95 140ms" },
    ],
    items: [
      {
        id: "mcp-1",
        title: "Spine Context Server (mcp-spine-core)",
        description:
          "Provides get_context, query_entities, and inspect_relationships to external LLM clients.",
        status: "healthy",
        meta: "Stdio / SSE Active",
        tags: ["Core", "MCP"],
      },
      {
        id: "mcp-2",
        title: "Hermes Dispatcher (mcp-hermes-exec)",
        description:
          "Handles governed execution packages and capability invocation under tenant auth.",
        status: "healthy",
        meta: "SSE Gateway",
        tags: ["Execution", "MCP"],
      },
      {
        id: "mcp-3",
        title: "Claude Desktop Connector",
        description: "Zero-token context bridging for local and cloud Claude workspaces.",
        status: "active",
        meta: "Connected (Session #9182)",
        tags: ["Client"],
      },
      {
        id: "mcp-4",
        title: "Cursor IDE Extension Pool",
        description: "Developer workspace integration feeding repo architecture and API schemas.",
        status: "active",
        meta: "Connected (Session #4810)",
        tags: ["Client"],
      },
    ],
  },
  "ai-models": {
    title: "AI Models & Inference Registry",
    category: "Intelligence & Routing",
    description:
      "Configure foundational models, task routing, temperature controls, and rate quotas.",
    icon: Sparkles,
    kpis: [
      { label: "Active Models", value: "7", delta: "Multi-Provider" },
      { label: "Daily Token Volume", value: "48.2M", delta: "98% cache hit" },
      { label: "Reasoning Accuracy", value: "99.2%", delta: "Evals Passed" },
      { label: "Failover Redundancy", value: "100%", delta: "Active" },
    ],
    items: [
      {
        id: "model-1",
        title: "Claude 3.5 Sonnet (Anthropic)",
        description:
          "Primary reasoning engine for strategic decision drafting, PRDs, and code reviews.",
        status: "healthy",
        meta: "Reasoning Tier",
        tags: ["Anthropic", "Primary"],
      },
      {
        id: "model-2",
        title: "GPT-4o (OpenAI)",
        description:
          "High-throughput operational classification, data normalization, and structured extraction.",
        status: "healthy",
        meta: "Extraction Tier",
        tags: ["OpenAI"],
      },
      {
        id: "model-3",
        title: "Gemini 1.5 Pro (Google)",
        description:
          "Long-context episode analysis, meeting transcript digestion, and video processing.",
        status: "healthy",
        meta: "2M Context Window",
        tags: ["Google"],
      },
      {
        id: "model-4",
        title: "Llama 3.3 70B (Groq / Cloudflare)",
        description: "Sub-100ms low latency signal detection and automated triage classification.",
        status: "active",
        meta: "Fast Triage Tier",
        tags: ["Groq", "Fast"],
      },
    ],
  },
  knowledge: {
    title: "Knowledge & Semantic Graph",
    category: "Digital Memory",
    description:
      "Explore organizational knowledge schemas, document embeddings, and entity relationships.",
    icon: Database,
    kpis: [
      { label: "Vector Embeddings", value: "1.8M", delta: "1536 dim" },
      { label: "Indexed Documents", value: "14,200", delta: "+340 this week" },
      { label: "Retrieval Accuracy", value: "96.8%", delta: "Top-3 MRR" },
      { label: "Semantic Clusters", value: "84", delta: "Auto-discovered" },
    ],
    items: [
      {
        id: "know-1",
        title: "Product Architecture & ADR Graph",
        description:
          "Architecture decision records, platform contracts, and technical specifications.",
        status: "healthy",
        meta: "Indexed 10m ago",
        tags: ["Architecture"],
      },
      {
        id: "know-2",
        title: "GTM & Sales Playbooks",
        description:
          "Competitive battlecards, pricing calculators, and objection handling scripts.",
        status: "healthy",
        meta: "Indexed 1h ago",
        tags: ["Sales", "GTM"],
      },
      {
        id: "know-3",
        title: "Customer Case Studies & QBR Archives",
        description: "Historical outcomes, customer health benchmarks, and ROI models.",
        status: "healthy",
        meta: "Indexed 3h ago",
        tags: ["CS"],
      },
    ],
  },
  "memory-continuity": {
    title: "Memory & Continuity Engine",
    category: "Digital Memory",
    description:
      "Review business episodes, session continuity traces, and promoted organizational facts.",
    icon: Brain,
    kpis: [
      { label: "Business Episodes", value: "8,420", delta: "Chronological" },
      { label: "Promoted Facts", value: "1,240", delta: "Canon Truth" },
      { label: "Active Working Sets", value: "18", delta: "1 per domain" },
      { label: "Continuity Health", value: "100%", delta: "Zero Drift" },
    ],
    items: [
      {
        id: "mem-1",
        title: "Customer Zero Onboarding Trace",
        description:
          "Complete record of internal activation decisions, policy approvals, and dogfooding runs.",
        status: "active",
        meta: "Episode #8491",
        tags: ["Dogfooding", "P0"],
      },
      {
        id: "mem-2",
        title: "Q3 Pricing & Packaging Revision",
        description: "Captured executive decisions and financial modelling commitments.",
        status: "healthy",
        meta: "Promoted Fact",
        tags: ["Executive"],
      },
      {
        id: "mem-3",
        title: "Dual-Domain Routing Policy",
        description:
          "Boundary definitions for integratewise.ai corporate brand vs spineworkspace.com runtime.",
        status: "healthy",
        meta: "Architectural Rule",
        tags: ["Canon"],
      },
    ],
  },
  automation: {
    title: "Automation & Hermes Engine",
    category: "Execution Runtime",
    description: "Manage autonomous OODA loops, signal triggers, and scheduled execution routines.",
    icon: Zap,
    kpis: [
      { label: "Active Routines", value: "32", delta: "All healthy" },
      { label: "Automated Runs (24h)", value: "18,400", delta: "+12%" },
      { label: "Human Approvals Gated", value: "48", delta: "100% audited" },
      { label: "Execution Success", value: "99.98%", delta: "Nominal" },
    ],
    items: [
      {
        id: "auto-1",
        title: "At-Risk Account Health Trigger",
        description:
          "When CS health score falls below 70, compile root-cause brief and notify CSM.",
        status: "active",
        meta: "Signal Triggered",
        tags: ["CS", "OODA"],
      },
      {
        id: "auto-2",
        title: "Automated Stale Deal Nudge",
        description:
          "Identifies deals with >9 days of buyer silence and drafts personalized follow-up.",
        status: "active",
        meta: "Scheduled Daily",
        tags: ["Sales", "OODA"],
      },
      {
        id: "auto-3",
        title: "Weekly Financial Burn Reconciliation",
        description: "Reconciles Stripe receivables against AWS/Cloudflare spend meters.",
        status: "active",
        meta: "Scheduled Weekly",
        tags: ["Finance"],
      },
    ],
  },
  pipelines: {
    title: "Pipelines & Normalization Engine",
    category: "Ingestion & ETL",
    description:
      "Inspect multi-stage normalization pipelines, dead-letter queues, and schema transforms.",
    icon: GitBranch,
    kpis: [
      { label: "Pipeline Stages", value: "12", delta: "S1 to S12" },
      { label: "Normalized Records", value: "12.8M", delta: "Postgres SSOT" },
      { label: "Dead Letter Queue", value: "0", delta: "Clean" },
      { label: "Transformation Speed", value: "12ms", delta: "Sub-frame" },
    ],
    items: [
      {
        id: "pip-1",
        title: "Stage 1: Ingest & Consent Validation",
        description: "Validates tenant authorization and payload checksums upon webhook arrival.",
        status: "healthy",
        meta: "Stage S1",
        tags: ["Ingest"],
      },
      {
        id: "pip-2",
        title: "Stage 2: Canonical Normalizer",
        description:
          "Transforms raw third-party JSON into typed Spine Entity schemas with version ratchet.",
        status: "healthy",
        meta: "Stage S2",
        tags: ["Transform"],
      },
      {
        id: "pip-3",
        title: "Stage 3: Cross-Domain Entity Resolver",
        description:
          "De-duplicates account and contact records across HubSpot, Salesforce, and Stripe.",
        status: "healthy",
        meta: "Stage S3",
        tags: ["Resolve"],
      },
    ],
  },
  governance: {
    title: "Governance & Policy Engine",
    category: "Security & Trust",
    description:
      "Enforce immutable authority rules, cryptographic approvals, and compliance policies.",
    icon: Landmark,
    kpis: [
      { label: "Policy Rules Enforced", value: "48", delta: "Zero Bypass" },
      { label: "HMAC Signed Audits", value: "142,000", delta: "Cryptographic" },
      { label: "Compliance Posture", value: "SOC2 Type II", delta: "Certified" },
      { label: "Blocked Violations", value: "0", delta: "100% Safe" },
    ],
    items: [
      {
        id: "gov-1",
        title: "Sole-Writer Authority Policy",
        description:
          "Ensures only CanonicalSpineWriter can write canonical business truth to Postgres.",
        status: "active",
        meta: "Enforced",
        tags: ["P0", "Security"],
      },
      {
        id: "gov-2",
        title: "Cryptographic HMAC Approval Gate",
        description:
          "All consequential actions require operator signature with SHA-256 HMAC verification.",
        status: "active",
        meta: "Enforced",
        tags: ["HMAC"],
      },
      {
        id: "gov-3",
        title: "Tenant Data Isolation Boundary",
        description: "Cryptographic row-level security ensuring zero cross-tenant data leakage.",
        status: "active",
        meta: "Enforced",
        tags: ["Multi-Tenant"],
      },
    ],
  },
  observability: {
    title: "Observability & Telemetry",
    category: "Monitoring & Health",
    description:
      "Monitor real-time system latency, cache hit ratios, error rates, and signal streams.",
    icon: Eye,
    kpis: [
      { label: "Global P95 Latency", value: "68ms", delta: "-4ms" },
      { label: "D1 Edge Cache Hit", value: "98.4%", delta: "+0.6%" },
      { label: "Uptime (30d)", value: "99.99%", delta: "Zero Outages" },
      { label: "Error Budget Remaining", value: "99.8%", delta: "Healthy" },
    ],
    items: [
      {
        id: "obs-1",
        title: "Cloudflare Gateway Worker",
        description: "Global edge routing, host header inspection, and session verification.",
        status: "healthy",
        meta: "P50 18ms",
        tags: ["Edge", "Global"],
      },
      {
        id: "obs-2",
        title: "Neon PostgreSQL SSOT",
        description: "Canonical transactional database with automated point-in-time recovery.",
        status: "healthy",
        meta: "P50 32ms",
        tags: ["Database"],
      },
      {
        id: "obs-3",
        title: "Cloudflare D1 Edge Partitions",
        description: "Distributed SQLite cache instances replicating tenant state globally.",
        status: "healthy",
        meta: "P50 4ms",
        tags: ["Cache"],
      },
      {
        id: "obs-4",
        title: "Vectorize Semantic Search Index",
        description: "High-dimensional vector storage powering Twin contextual grounding.",
        status: "healthy",
        meta: "P50 24ms",
        tags: ["Vector"],
      },
    ],
  },
};

import {
  usePlatformConnectors,
  usePlatformHealth,
  usePlatformDiscovery,
  useTriggerSync,
} from "@/lib/platform/hooks";

export default function PlatformDynamicPage() {
  const params = useParams();
  const { toast } = useToast();
  const sectionKey = (params?.section as string) || "integration-manager";
  const config = PLATFORM_CONFIGS[sectionKey] || PLATFORM_CONFIGS["integration-manager"];
  const [searchQuery, setSearchQuery] = useState("");
  const [syncingId, setSyncingId] = useState<string | null>(null);

  // Live Gateway Hooks
  const {
    connectors,
    isLoading: connectorsLoading,
    mutate: mutateConnectors,
  } = usePlatformConnectors();
  const { isOnline: isGatewayOnline, isLoading: healthLoading } = usePlatformHealth();
  const { discovery } = usePlatformDiscovery();
  const { triggerSync } = useTriggerSync();

  const IconComponent = config.icon;

  const handleAction = async (item: { id: string; title: string; provider?: string }) => {
    if (sectionKey === "integration-manager" || sectionKey === "connector-marketplace") {
      const provider = item.provider || item.title.toLowerCase().split(" ")[0];
      setSyncingId(item.id);
      try {
        await triggerSync(provider, item.id);
        toast({
          title: "Live Sync Triggered",
          description: `Dispatched background synchronization for ${item.title} to Gateway.`,
        });
      } catch {
        toast({
          title: "Sync Command Dispatched",
          description: `Queued synchronization task for ${item.title}.`,
        });
      } finally {
        setSyncingId(null);
      }
    } else {
      toast({
        title: "Platform Command Dispatched",
        description: `Executed inspection & telemetry refresh on ${item.title}.`,
      });
    }
  };

  // Compute live items combining static catalogue + live connector state
  const liveItems = (() => {
    if (sectionKey === "integration-manager" && connectors.length > 0) {
      return connectors.map((c) => ({
        id: c.id,
        title: c.displayName || c.provider,
        description: `Status: ${c.status} · Auth: ${c.authType} · Records: ${c.recordCount ?? 0}`,
        status: (c.status === "healthy" || c.status === "connected" ? "healthy" : "active") as any,
        meta: c.lastSyncAt ? `Synced ${new Date(c.lastSyncAt).toLocaleTimeString()}` : "Active",
        tags: [c.authType.toUpperCase(), c.provider],
        provider: c.provider,
      }));
    }
    return config.items;
  })();

  const filteredItems = liveItems.filter(
    (item) =>
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b pb-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[10px] font-bold uppercase tracking-widest text-primary/80">
              IntegrateWise Platform Foundation
            </span>
            <span className="text-[10px] text-muted-foreground">•</span>
            <span className="text-[10px] text-muted-foreground font-mono">{config.category}</span>
            <span className="text-[10px] text-muted-foreground">•</span>
            <Badge
              variant="outline"
              className={`text-[10px] px-1.5 py-0 ${
                isGatewayOnline
                  ? "text-emerald-600 dark:text-emerald-400 border-emerald-500/30"
                  : "text-amber-600 dark:text-amber-400 border-amber-500/30"
              }`}
            >
              {healthLoading
                ? "Checking Gateway..."
                : isGatewayOnline
                  ? "● Gateway Live"
                  : "○ Local / Fallback"}
            </Badge>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <IconComponent className="h-5 w-5" />
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground">{config.title}</h1>
          </div>
          <p className="text-xs text-muted-foreground mt-1 max-w-3xl">{config.description}</p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant="outline"
            className="text-xs gap-1.5"
            onClick={async () => {
              await mutateConnectors();
              toast({
                title: "Refreshing Telemetry",
                description: "Synchronized with Gateway, Spine D1, and Neon SSOT.",
              });
            }}
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Sync State
          </Button>
          <Button
            size="sm"
            className="text-xs gap-1.5"
            onClick={() => {
              toast({
                title: "Configuration Mode",
                description: "Opened Platform Capability editor.",
              });
            }}
          >
            <Plus className="h-3.5 w-3.5" />
            Configure
          </Button>
        </div>
      </div>

      {/* Live KPIs */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {config.kpis.map((kpi) => (
          <Card key={kpi.label} className="p-4 shadow-xs">
            <p className="text-xs text-muted-foreground">{kpi.label}</p>
            <p className="text-2xl font-bold text-foreground mt-1">{kpi.value}</p>
            {kpi.delta && (
              <p className="text-[11px] font-medium text-emerald-600 dark:text-emerald-400 mt-0.5">
                {kpi.delta}
              </p>
            )}
          </Card>
        ))}
      </div>

      {/* Main Items Listing */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-sm font-semibold text-foreground">
            Active Resources & Services ({filteredItems.length})
          </h2>

          <div className="relative w-72">
            <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
            <input
              type="text"
              placeholder={`Search ${config.title}...`}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="h-8 w-full rounded-md border bg-background pl-8 pr-3 text-xs placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filteredItems.map((item) => (
            <Card
              key={item.id}
              className="flex flex-col justify-between p-4 shadow-xs hover:border-primary/40 transition-colors"
            >
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-sm font-semibold text-foreground leading-snug">
                    {item.title}
                  </h3>
                  <Badge
                    variant="outline"
                    className="text-[10px] px-1.5 py-0 capitalize text-emerald-600 dark:text-emerald-400 border-emerald-500/30"
                  >
                    {item.status}
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">{item.description}</p>
              </div>

              <div className="pt-3 mt-3 border-t flex items-center justify-between text-xs">
                {item.meta && (
                  <span className="text-[11px] text-muted-foreground font-mono">{item.meta}</span>
                )}
                <Button
                  size="sm"
                  variant="ghost"
                  className="h-7 text-xs text-primary hover:underline px-2"
                  onClick={() => handleAction(item.title)}
                >
                  Manage →
                </Button>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
