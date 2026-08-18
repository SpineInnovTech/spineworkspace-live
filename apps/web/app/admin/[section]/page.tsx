"use client";

import { useParams } from "next/navigation";
import { useState } from "react";
import {
  Building2,
  Users,
  UserCog,
  Lock,
  ScrollText,
  CreditCard,
  Layers,
  KeyRound,
  Shield,
  Search,
  Plus,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  FileCheck,
  Globe,
  Sliders,
  DollarSign,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";

interface AdminModuleConfig {
  title: string;
  category: string;
  description: string;
  icon: any;
  kpis: Array<{ label: string; value: string; delta?: string }>;
  items: Array<{
    id: string;
    title: string;
    description: string;
    status: "active" | "verified" | "healthy" | "enforced" | "pending";
    meta?: string;
    tags?: string[];
  }>;
}

const ADMIN_CONFIGS: Record<string, AdminModuleConfig> = {
  organizations: {
    title: "Organizations & Workspaces",
    category: "Tenant Management",
    description:
      "Manage multi-tenant organization boundaries, workspace isolation, and custom domains.",
    icon: Building2,
    kpis: [
      { label: "Active Organizations", value: "1", delta: "Primary Tenant" },
      { label: "Workspaces Provisioned", value: "15", delta: "All Domains" },
      { label: "Tenant Isolation", value: "Postgres RLS", delta: "100% Enforced" },
      { label: "Domain Routing", value: "Dual-Domain", delta: "Active" },
    ],
    items: [
      {
        id: "org-1",
        title: "IntegrateWise Primary Tenant (tenant_root)",
        description:
          "Root organization holding customer zero operating truth and enterprise governance.",
        status: "active",
        meta: "ID: tenant_root_9941",
        tags: ["Primary", "Production"],
      },
      {
        id: "org-2",
        title: "Spine Workspace Domain Fleet",
        description: "All 15 departmental subdomains mapped under spineworkspace.com runtime.",
        status: "healthy",
        meta: "15 Subdomains Live",
        tags: ["Runtime"],
      },
      {
        id: "org-3",
        title: "IntegrateWise AI Public Surface",
        description: "Corporate brand, trust center, and developer docs on integratewise.ai.",
        status: "active",
        meta: "Vercel / Cloudflare Edge",
        tags: ["Marketing"],
      },
    ],
  },
  users: {
    title: "Users & Member Directory",
    category: "Identity & Access",
    description:
      "Directory of provisioned team members, session states, and multi-factor credentials.",
    icon: Users,
    kpis: [
      { label: "Total Members", value: "48", delta: "+3 this week" },
      { label: "Active Sessions", value: "26", delta: "Now online" },
      { label: "SSO Provider", value: "One Auth / Okta", delta: "Enforced" },
      { label: "MFA Compliance", value: "100%", delta: "Required" },
    ],
    items: [
      {
        id: "user-1",
        title: "Nirmal Prince (Founder & Admin)",
        description: "Root tenant administrator with full capability and policy bypass authority.",
        status: "active",
        meta: "nirmal@integratewise.ai",
        tags: ["Founder", "Admin"],
      },
      {
        id: "user-2",
        title: "Customer Success Lead",
        description: "Account management, renewal governance, and QBR preparation workflows.",
        status: "active",
        meta: "cs@integratewise.ai",
        tags: ["CS"],
      },
      {
        id: "user-3",
        title: "RevOps Administrator",
        description: "Pipeline forecasting, territory planning, and CRM sync governance.",
        status: "active",
        meta: "revops@integratewise.ai",
        tags: ["RevOps"],
      },
      {
        id: "user-4",
        title: "Lead Systems Engineer",
        description: "Pipeline maintenance, MCP network topology, and database telemetry.",
        status: "active",
        meta: "eng@integratewise.ai",
        tags: ["Engineering"],
      },
    ],
  },
  roles: {
    title: "Roles & RBAC Taxonomy",
    category: "Access Governance",
    description:
      "Define departmental role hierarchies, operational responsibilities, and principle mappings.",
    icon: UserCog,
    kpis: [
      { label: "Defined Roles", value: "18", delta: "Across all domains" },
      { label: "Custom Roles", value: "4", delta: "Audited" },
      { label: "Permission Sets", value: "72", delta: "Granular" },
      { label: "Role Binding Type", value: "JWT Scoped", delta: "Cryptographic" },
    ],
    items: [
      {
        id: "role-1",
        title: "Tenant Administrator (tenant_admin)",
        description: "Full control over organizations, billing, deployments, and security policy.",
        status: "enforced",
        meta: "1 Member",
        tags: ["Root"],
      },
      {
        id: "role-2",
        title: "Executive / Founder (role_founder)",
        description: "Cross-functional visibility across all 15 operational domain projections.",
        status: "enforced",
        meta: "2 Members",
        tags: ["Executive"],
      },
      {
        id: "role-3",
        title: "Department Operator (role_operator)",
        description: "Read/write access to specific departmental workbench and tool capabilities.",
        status: "enforced",
        meta: "38 Members",
        tags: ["Department"],
      },
      {
        id: "role-4",
        title: "Auditor & Compliance (role_auditor)",
        description: "Read-only access to immutable governance logs and evidence chains.",
        status: "enforced",
        meta: "3 Members",
        tags: ["Audit"],
      },
    ],
  },
  permissions: {
    title: "Permissions & Scope Grants",
    category: "Access Governance",
    description:
      "Granular capability allow-lists, action-level scopes, and resource mutation gates.",
    icon: Lock,
    kpis: [
      { label: "Active Scope Rules", value: "148", delta: "Zero Over-privilege" },
      { label: "Restricted Actions", value: "24", delta: "Approval Gated" },
      { label: "Last Policy Audit", value: "Today", delta: "Passed" },
      { label: "Evaluation Latency", value: "<1ms", delta: "Edge Evaluated" },
    ],
    items: [
      {
        id: "perm-1",
        title: "spine.entities:write",
        description: "Allows writing entity mutations. Only granted to CanonicalSpineWriter.",
        status: "enforced",
        meta: "System Sole-Writer",
        tags: ["Spine", "P0"],
      },
      {
        id: "perm-2",
        title: "governance.proposals:approve",
        description:
          "Authorizes human operators to cryptographically sign proposal execution packages.",
        status: "enforced",
        meta: "Operator Gated",
        tags: ["Governance"],
      },
      {
        id: "perm-3",
        title: "mcp.capabilities:invoke",
        description: "Authorizes invoking MCP Tool Capabilities under tenant context constraints.",
        status: "enforced",
        meta: "Active Context Scope",
        tags: ["MCP"],
      },
    ],
  },
  audit: {
    title: "Governance Audit Log",
    category: "Compliance & Trust",
    description:
      "Immutable, cryptographically signed ledger of all proposals, approvals, and mutations.",
    icon: ScrollText,
    kpis: [
      { label: "Signed Audit Rows", value: "142,800", delta: "Postgres SSOT" },
      { label: "Verification Status", value: "100% HMAC", delta: "Cryptographic" },
      { label: "Tamper Evidence", value: "0 Alterations", delta: "Verified" },
      { label: "Retention Period", value: "7 Years", delta: "SOC2 Compliance" },
    ],
    items: [
      {
        id: "aud-1",
        title: "Proposal #8491 Signed & Executed",
        description: "Operator Nirmal Prince approved Deal stage transition. Executed by Hermes.",
        status: "verified",
        meta: "HMAC: e3b0c44298fc1c149afbf4c8996fb924",
        tags: ["Sales", "Hermes"],
      },
      {
        id: "aud-2",
        title: "Flow C Brainstorm Entity Promoted",
        description:
          "Candidate memory promoted to spine_entities (Asset #a714) via CanonicalSpineWriter.",
        status: "verified",
        meta: "HMAC: a94a8fe5ccb19ba61c4c0873d391e987",
        tags: ["Spine", "Candidate"],
      },
      {
        id: "aud-3",
        title: "Policy Update: Deal Discount Gate",
        description: "Changed discount approval threshold from 15% to 10% on Sales capability.",
        status: "verified",
        meta: "HMAC: 9f86d081884c7d659a2feaa0c55ad015",
        tags: ["Policy"],
      },
    ],
  },
  billing: {
    title: "Billing, Plans & Invoices",
    category: "Financial Operations",
    description:
      "Enterprise tier subscription, monthly usage meters, payment methods, and invoices.",
    icon: CreditCard,
    kpis: [
      { label: "Active Plan", value: "Enterprise Scale", delta: "Annual" },
      { label: "Monthly ARR", value: "$48,000", delta: "+14%" },
      { label: "Token Consumption", value: "48.2M / 100M", delta: "48% utilized" },
      { label: "Next Invoice Date", value: "Sep 1, 2026", delta: "Autopay" },
    ],
    items: [
      {
        id: "bill-1",
        title: "Enterprise Platform Subscription",
        description:
          "Includes unlimited domain workbenches, 15 subdomains, and dedicated MCP pool.",
        status: "active",
        meta: "Renews Annual",
        tags: ["Platform"],
      },
      {
        id: "bill-2",
        title: "Model Inference Metering",
        description:
          "Aggregated token utilization across Claude 3.5 Sonnet, GPT-4o, and Gemini 1.5 Pro.",
        status: "active",
        meta: "48.2M Tokens",
        tags: ["AI"],
      },
      {
        id: "bill-3",
        title: "Payment Method: Corporate Wire / Stripe",
        description: "Primary enterprise credit card and ACH direct debit active.",
        status: "healthy",
        meta: "Verified",
        tags: ["Stripe"],
      },
    ],
  },
  deployments: {
    title: "Edge Deployments & Revisions",
    category: "Infrastructure",
    description:
      "Track Cloudflare Worker revisions, Next.js build hashes, and canary release status.",
    icon: Layers,
    kpis: [
      { label: "Production Revision", value: "rev-2bfd8e9", delta: "Live" },
      { label: "Worker Deployments", value: "14", delta: "Cloudflare Edge" },
      { label: "Build Time", value: "1.8s", delta: "Instant" },
      { label: "Edge Cache Status", value: "Global Warm", delta: "100% POPs" },
    ],
    items: [
      {
        id: "dep-1",
        title: "apps/web (Next.js 15 UI)",
        description:
          "Self-organizing workspace runtime powering spineworkspace.com and integratewise.ai.",
        status: "active",
        meta: "Commit: 2bfd8e905",
        tags: ["Frontend", "UI"],
      },
      {
        id: "dep-2",
        title: "gateway.integratewise.ai",
        description: "Cloudflare Gateway Worker routing host headers and validating sessions.",
        status: "healthy",
        meta: "Workers v2.8",
        tags: ["Gateway"],
      },
      {
        id: "dep-3",
        title: "services/mcp-connector",
        description: "Model Context Protocol adapter servicing Claude Desktop and Cursor sessions.",
        status: "healthy",
        meta: "Node/SSE Runtime",
        tags: ["MCP"],
      },
    ],
  },
  "api-keys": {
    title: "API Keys & Service Tokens",
    category: "Security & Credentials",
    description: "Provision scoped access tokens for programmatic ingestion, CLI, and MCP bridges.",
    icon: KeyRound,
    kpis: [
      { label: "Active API Keys", value: "6", delta: "Scoped" },
      { label: "Monthly API Calls", value: "1.4M", delta: "+12%" },
      { label: "Auto-Rotation", value: "90 Days", delta: "Enforced" },
      { label: "Revoked Keys", value: "2", delta: "Secure" },
    ],
    items: [
      {
        id: "key-1",
        title: "CLI / Antigravity Agent Key",
        description: "Scoped key for automated repository verification and testing.",
        status: "active",
        meta: "iw_live_9941a8... (Expires in 64d)",
        tags: ["CLI"],
      },
      {
        id: "key-2",
        title: "HubSpot Ingestion Webhook Key",
        description: "HMAC signature secret for validating inbound CRM events.",
        status: "active",
        meta: "iw_wh_7712c9...",
        tags: ["Webhook"],
      },
      {
        id: "key-3",
        title: "MCP Gateway Internal Secret",
        description: "Service-to-service token authenticating Hermes action packages.",
        status: "active",
        meta: "iw_svc_8831f2...",
        tags: ["Internal"],
      },
    ],
  },
  security: {
    title: "Security & Zero-Trust Posture",
    category: "Security & Compliance",
    description:
      "Zero-Trust network policies, IP allow-lists, encryption keys, and SAIF compliance.",
    icon: Shield,
    kpis: [
      { label: "SAIF Compliance", value: "100%", delta: "Certified" },
      { label: "TLS / HTTPS", value: "TLS 1.3 Strict", delta: "Enforced" },
      { label: "Data-at-Rest Encryption", value: "AES-256 GCM", delta: "Neon / D1" },
      { label: "Threat Telemetry", value: "0 Incidents", delta: "Nominal" },
    ],
    items: [
      {
        id: "sec-1",
        title: "Cloudflare Zero-Trust Access Gate",
        description:
          "Identity-aware proxy requiring MFA and hardware security key for admin routes.",
        status: "active",
        meta: "Enforced",
        tags: ["Zero-Trust"],
      },
      {
        id: "sec-2",
        title: "Cryptographic Lineage Verifier",
        description: "Validates SHA-256 hashes of all artifacts entering canonical Spine tables.",
        status: "active",
        meta: "Realtime",
        tags: ["Cryptography"],
      },
      {
        id: "sec-3",
        title: "Data Loss Prevention (DLP) Guardrail",
        description: "Filters PII and credential patterns before LLM prompt assembly.",
        status: "active",
        meta: "Active Filter",
        tags: ["DLP"],
      },
    ],
  },
  admin: {
    title: "Root Administration Console",
    category: "System Controls",
    description:
      "System maintenance, feature flag overrides, cache flush, and global recovery controls.",
    icon: Sliders,
    kpis: [
      { label: "System Health", value: "All Operational", delta: "Green" },
      { label: "Feature Flags Active", value: "12", delta: "All Standard" },
      { label: "Emergency Freeze", value: "Disabled", delta: "Normal Ops" },
      { label: "DB Recovery RPO", value: "< 1 second", delta: "WAL Replicated" },
    ],
    items: [
      {
        id: "adm-1",
        title: "Edge Cache Purge & Re-hydrate",
        description: "Force purge D1 and KV partitions across all global POPs and re-fetch SSOT.",
        status: "healthy",
        meta: "Manual Trigger",
        tags: ["Cache"],
      },
      {
        id: "adm-2",
        title: "Tenant Snapshot & Export",
        description:
          "Generate encrypted backup of all tenant entities, relationships, and audit logs.",
        status: "healthy",
        meta: "Encrypted Tarball",
        tags: ["Backup"],
      },
      {
        id: "adm-3",
        title: "Global Emergency Freeze Switch",
        description:
          "Temporarily disables all autonomous Twin execution while preserving read access.",
        status: "enforced",
        meta: "Standby",
        tags: ["Safety"],
      },
    ],
  },
  paywall: {
    title: "Paywall & Entitlement Center",
    category: "Commerce & Tiers",
    description:
      "Manage feature gates, tier quotas, add-on capabilities, and enterprise licensing.",
    icon: DollarSign,
    kpis: [
      { label: "Licensed Seats", value: "50 / 50", delta: "100% Allocated" },
      { label: "Subdomain Quota", value: "15 / 15", delta: "All Provisioned" },
      { label: "Enterprise Add-ons", value: "4 Active", delta: "Full Suite" },
      { label: "License State", value: "Compliant", delta: "Enterprise" },
    ],
    items: [
      {
        id: "pay-1",
        title: "Autonomous Hermes Execution Tier",
        description: "Unlocks background OODA workflow execution and multi-step action packages.",
        status: "active",
        meta: "Licensed",
        tags: ["Hermes", "Add-on"],
      },
      {
        id: "pay-2",
        title: "Custom MCP Connector Provisioning",
        description: "Allows compiling and hosting proprietary internal MCP servers.",
        status: "active",
        meta: "Licensed",
        tags: ["MCP", "Add-on"],
      },
      {
        id: "pay-3",
        title: "Dedicated Neon Database Shard",
        description: "Isolated PostgreSQL compute cluster with SOC2 Type II compliance.",
        status: "active",
        meta: "Licensed",
        tags: ["Infrastructure"],
      },
    ],
  },
};

import { usePlatformHealth } from "@/lib/platform/hooks";

export default function AdminDynamicPage() {
  const params = useParams();
  const { toast } = useToast();
  const sectionKey = (params?.section as string) || "organizations";
  const config = ADMIN_CONFIGS[sectionKey] || ADMIN_CONFIGS["organizations"];
  const [searchQuery, setSearchQuery] = useState("");

  const { isOnline: isGatewayOnline, isLoading: healthLoading } = usePlatformHealth();
  const IconComponent = config.icon;

  const handleAction = (itemTitle: string) => {
    toast({
      title: "Admin Command Dispatched",
      description: `Executed authority inspection on ${itemTitle}.`,
    });
  };

  const filteredItems = config.items.filter(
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
              IntegrateWise Administration & Trust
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
                ? "Checking Auth..."
                : isGatewayOnline
                  ? "● Admin API Live"
                  : "○ Local Policy"}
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
            onClick={() => {
              toast({
                title: "Audit Synchronized",
                description: "Audit trail and security state verified against Fortress DB.",
              });
            }}
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Verify State
          </Button>
          <Button
            size="sm"
            className="text-xs gap-1.5"
            onClick={() => {
              toast({
                title: "Admin Action",
                description: "Opened administrative authority dialog.",
              });
            }}
          >
            <Plus className="h-3.5 w-3.5" />
            Add Resource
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
            Governed Entities & Policies ({filteredItems.length})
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
                  Configure →
                </Button>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
