"use client";

import { useState } from "react";
import { PLATFORM_VIEWS } from "@/components/iw/views/platform";
import { HostEnvironmentsView } from "@/components/platform/host-environments-view";
import { SpineNetworkView } from "@/components/platform/spine-network-view";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { getControlPlaneUrl } from "@/lib/platform/control-plane-origin";
import {
  BarChart3,
  BookOpen,
  Database,
  GitMerge,
  Globe,
  History,
  Layers3,
  Network,
  Radio,
  ShieldCheck,
  Workflow,
  Zap,
  type LucideIcon,
} from "lucide-react";

type PlatformCategory =
  | "Connected Ecosystem"
  | "Capability & AI Infrastructure"
  | "Spine Intelligence"
  | "Automation & Data"
  | "Trust & Operations";

type PlatformTabKey =
  | keyof typeof PLATFORM_VIEWS
  | "activation-hub"
  | "spine-network";

const PLATFORM_CATEGORIES: PlatformCategory[] = [
  "Connected Ecosystem",
  "Capability & AI Infrastructure",
  "Spine Intelligence",
  "Automation & Data",
  "Trust & Operations",
];

const PLATFORM_TABS: Array<{
  id: PlatformTabKey;
  label: string;
  category: PlatformCategory;
  icon: LucideIcon;
}> = [
  { id: "connected-ecosystem", label: "Connected Ecosystem", category: "Connected Ecosystem", icon: Network },
  { id: "integration-manager", label: "Integration Manager", category: "Connected Ecosystem", icon: GitMerge },
  { id: "connector-marketplace", label: "Connector Marketplace", category: "Connected Ecosystem", icon: Globe },
  { id: "activation-hub", label: "Activation Hub & Host Discovery", category: "Connected Ecosystem", icon: Zap },
  { id: "capability-manager", label: "Capability Manager & Tool Registry", category: "Capability & AI Infrastructure", icon: Layers3 },
  { id: "mcp-pool", label: "MCP Registry", category: "Capability & AI Infrastructure", icon: Database },
  { id: "ai-models", label: "AI Models & Agent Registry", category: "Capability & AI Infrastructure", icon: Radio },
  { id: "knowledge", label: "Knowledge & Context Assembly", category: "Spine Intelligence", icon: BookOpen },
  { id: "memory-continuity", label: "Memory & Continuity", category: "Spine Intelligence", icon: History },
  { id: "spine-network", label: "Entity & Schema Mapping (Spine Fabric)", category: "Spine Intelligence", icon: Network },
  { id: "automation", label: "Automation & Workflows", category: "Automation & Data", icon: Workflow },
  { id: "pipelines", label: "Pipelines & Runtime Jobs", category: "Automation & Data", icon: GitMerge },
  { id: "governance", label: "Governance & Policy Gates", category: "Trust & Operations", icon: ShieldCheck },
  { id: "observability", label: "Observability, Health & Usage", category: "Trust & Operations", icon: BarChart3 },
];

export default function WorkspacePlatformPage() {
  const [activeTab, setActiveTab] = useState<PlatformTabKey>("connected-ecosystem");

  const ActiveViewComponent =
    activeTab === "activation-hub"
      ? HostEnvironmentsView
      : activeTab === "spine-network"
        ? SpineNetworkView
        : PLATFORM_VIEWS[activeTab] ?? PLATFORM_VIEWS["connected-ecosystem"];
  const integrationConsoleUrl = getControlPlaneUrl("/integrate");
  const configurationConsoleUrl = getControlPlaneUrl("/configure");

  return (
    <div className="flex flex-col h-full bg-background overflow-auto" data-testid="workspace-platform-hub">
      <div className="border-b border-border bg-card px-6 py-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-bold tracking-tight text-foreground">
                Spine Platform &amp; Connected Ecosystem
              </h1>
              <Badge variant="secondary" className="text-[11px]">
                5 Categories · 26 Platform Views
              </Badge>
            </div>
            <p className="text-xs text-muted-foreground mt-0.5">
              Connected Ecosystem · Capability &amp; AI Infrastructure · Spine Intelligence · Automation &amp; Data · Trust &amp; Operations
            </p>
          </div>
        </div>

        {/* 5 Canonical Platform Categories */}
        <div className="flex flex-wrap gap-2">
          {PLATFORM_CATEGORIES.map((cat) => {
            const catTabs = PLATFORM_TABS.filter((t) => t.category === cat);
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
        {integrationConsoleUrl && configurationConsoleUrl ? (
          <nav aria-label="Shared Platform console" className="flex flex-wrap gap-3 rounded-xl border border-border bg-card p-4 text-sm">
            <a href={integrationConsoleUrl} className="font-medium text-primary hover:underline">Integration Manager</a>
            <a href={configurationConsoleUrl} className="font-medium text-primary hover:underline">Configuration Manager</a>
          </nav>
        ) : null}
        <ActiveViewComponent />
      </div>
    </div>
  );
}
