"use client";

import { useState } from "react";
import { ADMIN_VIEWS } from "@/components/iw/views/admin";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import {
  Building2,
  CircleDollarSign,
  CreditCard,
  FileText,
  Key,
  Lock,
  Rocket,
  Settings,
  ShieldCheck,
  UserCog,
  UserRound,
  type LucideIcon,
} from "lucide-react";

type AdminTabKey = keyof typeof ADMIN_VIEWS;

const ADMIN_TABS: Array<{
  id: AdminTabKey;
  label: string;
  icon: LucideIcon;
}> = [
  { id: "admin", label: "Admin Overview", icon: Settings },
  { id: "organizations", label: "Organizations", icon: Building2 },
  { id: "users", label: "Users", icon: UserRound },
  { id: "roles", label: "Roles", icon: UserCog },
  { id: "permissions", label: "Permissions", icon: ShieldCheck },
  { id: "audit", label: "Audit Logs", icon: FileText },
  { id: "billing", label: "Billing", icon: CreditCard },
  { id: "deployments", label: "Deployments", icon: Rocket },
  { id: "api-keys", label: "API Keys", icon: Key },
  { id: "security", label: "Security", icon: Lock },
  { id: "paywall", label: "Paywall & Entitlements", icon: CircleDollarSign },
];

export default function WorkspaceAdminPage() {
  const [activeTab, setActiveTab] = useState<AdminTabKey>("organizations");
  const ActiveViewComponent = ADMIN_VIEWS[activeTab] ?? ADMIN_VIEWS.organizations;

  return (
    <div className="flex flex-col h-full bg-background overflow-auto" data-testid="workspace-admin-hub">
      <div className="border-b border-border bg-card px-6 py-4">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-bold tracking-tight text-foreground">
                Workspace Administration &amp; Governance Controls
              </h1>
              <Badge variant="secondary" className="text-[11px]">
                11 Canonical Subsections
              </Badge>
            </div>
            <p className="text-xs text-muted-foreground mt-0.5">
              Tenant organizations, One Access RBAC roles &amp; permissions, audit trail, billing, deployments, API keys, and security posture
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
          {ADMIN_TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors",
                  isActive
                    ? "bg-[#1961c8] text-white shadow-sm"
                    : "bg-muted/50 text-muted-foreground hover:text-foreground hover:bg-muted"
                )}
              >
                <Icon className="size-3.5 shrink-0" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="p-6 max-w-7xl w-full mx-auto space-y-6">
        <ActiveViewComponent />
      </div>
    </div>
  );
}
