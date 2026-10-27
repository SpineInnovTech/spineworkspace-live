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
  Layers3,
  Lock,
  Rocket,
  Settings,
  ShieldCheck,
  UserCog,
  UserRound,
  type LucideIcon,
} from "lucide-react";

type AdminCategory = "Organization & People" | "Access & Security" | "Billing & Operations";
type AdminTabKey = keyof typeof ADMIN_VIEWS;

const ADMIN_CATEGORIES: AdminCategory[] = [
  "Organization & People",
  "Access & Security",
  "Billing & Operations",
];

const ADMIN_TABS: Array<{
  id: AdminTabKey;
  label: string;
  category: AdminCategory;
  icon: LucideIcon;
}> = [
  { id: "organizations", label: "Organizations", category: "Organization & People", icon: Building2 },
  { id: "admin", label: "Workspaces", category: "Organization & People", icon: Layers3 },
  { id: "users", label: "Users & Teams", category: "Organization & People", icon: UserRound },
  { id: "roles", label: "Roles & Permissions", category: "Access & Security", icon: UserCog },
  { id: "security", label: "Identity & Security", category: "Access & Security", icon: Lock },
  { id: "permissions", label: "Policies & Compliance", category: "Access & Security", icon: ShieldCheck },
  { id: "audit", label: "Audit", category: "Access & Security", icon: FileText },
  { id: "billing", label: "Billing & Licensing", category: "Billing & Operations", icon: CreditCard },
  { id: "api-keys", label: "API Access", category: "Billing & Operations", icon: Key },
  { id: "deployments", label: "Deployments", category: "Billing & Operations", icon: Rocket },
  { id: "paywall", label: "Settings & Entitlements", category: "Billing & Operations", icon: CircleDollarSign },
];

export default function WorkspaceAdminPage() {
  const [activeTab, setActiveTab] = useState<AdminTabKey>("organizations");
  const ActiveViewComponent = ADMIN_VIEWS[activeTab] ?? ADMIN_VIEWS.organizations;

  return (
    <div className="flex flex-col h-full bg-background overflow-auto" data-testid="workspace-admin-hub">
      <div className="border-b border-border bg-card px-6 py-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-bold tracking-tight text-foreground">
                Workspace Administration &amp; Governance Controls
              </h1>
              <Badge variant="secondary" className="text-[11px]">
                3 Categories · 11 Canonical Views
              </Badge>
            </div>
            <p className="text-xs text-muted-foreground mt-0.5">
              Organization &amp; People · Access &amp; Security · Billing &amp; Operations
            </p>
          </div>
        </div>

        {/* 3 Canonical Admin Categories */}
        <div className="flex flex-wrap gap-2">
          {ADMIN_CATEGORIES.map((cat) => {
            const catTabs = ADMIN_TABS.filter((t) => t.category === cat);
            const isCatActive = catTabs.some((t) => t.id === activeTab);
            return (
              <div
                key={cat}
                className={cn(
                  "flex items-center gap-1 rounded-xl border px-2.5 py-1.5",
                  isCatActive ? "border-primary/40 bg-primary/5" : "border-border/70 bg-muted/20"
                )}
              >
                <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground pr-1">
                  {cat}:
                </span>
                {catTabs.map((tab) => {
                  const Icon = tab.icon;
                  const isActive = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveTab(tab.id)}
                      className={cn(
                        "flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium whitespace-nowrap transition-colors",
                        isActive
                          ? "bg-[#1961c8] text-white shadow-sm"
                          : "text-muted-foreground hover:text-foreground hover:bg-muted"
                      )}
                    >
                      <Icon className="size-3 shrink-0" />
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>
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
