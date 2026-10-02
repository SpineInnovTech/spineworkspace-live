"use client";

import { useParams } from "next/navigation";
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
  Sliders,
  DollarSign,
  type LucideIcon,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { usePlatformHealth } from "@/lib/platform/hooks";

/**
 * Administration module registry.
 *
 * Keys match the route segment used by the sidebar hrefs in
 * `components/shell/ia-sidebar.tsx` (e.g. "/admin/billing" -> "billing").
 *
 * There is no wired Administration backend endpoint in this environment yet
 * (no `/api/admin/*` route, no admin data hook). Every module below
 * intentionally carries no KPIs, counts, user records, audit rows, billing
 * figures, or security posture claims — those were previously fabricated
 * (fake member names/emails, fake ARR, fake audit HMACs, fake compliance
 * percentages) and have been removed rather than left as misleading content.
 */
interface AdminModuleConfig {
  title: string;
  category: string;
  description: string;
  icon: LucideIcon;
}

const ADMIN_CONFIGS: Record<string, AdminModuleConfig> = {
  organizations: {
    title: "Organizations & Workspaces",
    category: "Tenant Management",
    description:
      "Manage multi-tenant organization boundaries, workspace isolation, and custom domains.",
    icon: Building2,
  },
  users: {
    title: "Users & Member Directory",
    category: "Identity & Access",
    description:
      "Directory of provisioned team members, session states, and multi-factor credentials.",
    icon: Users,
  },
  roles: {
    title: "Roles & RBAC Taxonomy",
    category: "Access Governance",
    description:
      "Define departmental role hierarchies, operational responsibilities, and principle mappings.",
    icon: UserCog,
  },
  permissions: {
    title: "Permissions & Scope Grants",
    category: "Access Governance",
    description:
      "Granular capability allow-lists, action-level scopes, and resource mutation gates.",
    icon: Lock,
  },
  audit: {
    title: "Governance Audit Log",
    category: "Compliance & Trust",
    description:
      "Immutable, cryptographically signed ledger of proposals, approvals, and mutations.",
    icon: ScrollText,
  },
  billing: {
    title: "Billing, Plans & Invoices",
    category: "Financial Operations",
    description:
      "Enterprise tier subscription, monthly usage meters, payment methods, and invoices.",
    icon: CreditCard,
  },
  deployments: {
    title: "Edge Deployments & Revisions",
    category: "Infrastructure",
    description:
      "Track Cloudflare Worker revisions, Next.js build hashes, and release status.",
    icon: Layers,
  },
  "api-keys": {
    title: "API Keys & Service Tokens",
    category: "Security & Credentials",
    description:
      "Provision scoped access tokens for programmatic ingestion, CLI, and MCP bridges.",
    icon: KeyRound,
  },
  security: {
    title: "Security & Zero-Trust Posture",
    category: "Security & Compliance",
    description:
      "Zero-Trust network policies, IP allow-lists, encryption keys, and compliance posture.",
    icon: Shield,
  },
  admin: {
    title: "Root Administration Console",
    category: "System Controls",
    description:
      "System maintenance, feature flag overrides, cache flush, and global recovery controls.",
    icon: Sliders,
  },
  paywall: {
    title: "Paywall & Entitlement Center",
    category: "Commerce & Tiers",
    description:
      "Manage feature gates, tier quotas, add-on capabilities, and enterprise licensing.",
    icon: DollarSign,
  },
};

export default function AdminDynamicPage() {
  const params = useParams();
  const sectionKey = (params?.section as string) || "organizations";
  const config = ADMIN_CONFIGS[sectionKey] ?? ADMIN_CONFIGS["organizations"];

  // The only real signal available on this page today is Gateway reachability;
  // everything else about Administration data is currently unwired.
  const { isOnline: isGatewayOnline, isLoading: healthLoading } = usePlatformHealth();
  const IconComponent = config.icon;

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b pb-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[10px] font-bold uppercase tracking-widest text-primary/80">
              SpineWorkspace Administration
            </span>
            <span className="text-[10px] text-muted-foreground">•</span>
            <span className="text-[10px] text-muted-foreground font-mono">{config.category}</span>
            <span className="text-[10px] text-muted-foreground">•</span>
            <Badge
              variant="outline"
              className={`text-[10px] px-1.5 py-0 ${
                healthLoading
                  ? "text-muted-foreground"
                  : isGatewayOnline
                    ? "text-success dark:text-success border-success/30"
                    : "text-warning dark:text-warning border-warning/30"
              }`}
            >
              {healthLoading ? "Checking Gateway..." : isGatewayOnline ? "● Gateway Live" : "○ Gateway Unavailable"}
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
      </div>

      {/* Honest placeholder — no fabricated KPIs, members, audit rows, billing
          figures, or security claims. This module has no wired Administration
          endpoint in this environment yet. */}
      <Card className="p-6">
        <p className="text-sm font-medium text-foreground">Not yet connected to live administration data</p>
        <p className="text-xs text-muted-foreground mt-1 max-w-2xl">
          {config.title} does not yet have a wired backend endpoint in this environment. This page
          intentionally shows no member lists, counts, audit rows, billing figures, or compliance
          claims rather than placeholder or fabricated values. Once the corresponding Spine/Gateway
          Administration endpoint ships, this module will list real {config.title.toLowerCase()} records
          here.
        </p>
      </Card>
    </div>
  );
}
