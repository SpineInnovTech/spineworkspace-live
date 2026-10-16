"use client";

import { useState } from "react";
import { PLATFORM_VIEWS } from "@/components/iw/views/platform";
import { HostEnvironmentsView } from "@/components/platform/host-environments-view";
import { SpineNetworkView } from "@/components/platform/spine-network-view";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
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

type PlatformTabKey =
  | keyof typeof PLATFORM_VIEWS
  | "activation-hub"
  | "spine-network";

const PLATFORM_TABS: Array<{
  id: PlatformTabKey;
  label: string;
  group: "Ecosystem" | "Spine" | "Runtime";
  icon: LucideIcon;
}> = [
  { id: "connected-ecosystem", label: "Connected Ecosystem", group: "Ecosystem", icon: Network },
  { id: "integration-manager", label: "Integration Manager", group: "Ecosystem", icon: GitMerge },
  { id: "connector-marketplace", label: "Connector Marketplace", group: "Ecosystem", icon: Globe },
  { id: "activation-hub", label: "Activation & Host Estate", group: "Ecosystem", icon: Zap },
  { id: "capability-manager", label: "Capability Manager", group: "Spine", icon: Layers3 },
  { id: "mcp-pool", label: "MCP Pool", group: "Spine", icon: Database },
  { id: "ai-models", label: "AI Models & Gateway", group: "Spine", icon: Radio },
  { id: "knowledge", label: "Knowledge", group: "Spine", icon: BookOpen },
  { id: "memory-continuity", label: "Memory & Continuity", group: "Spine", icon: History },
  { id: "spine-network", label: "Spine Data Fabric", group: "Spine", icon: Network },
  { id: "automation", label: "Automation", group: "Runtime", icon: Workflow },
  { id: "pipelines", label: "Pipelines", group: "Runtime", icon: GitMerge },
  { id: "governance", label: "Governance", group: "Runtime", icon: ShieldCheck },
  { id: "observability", label: "Observability", group: "Runtime", icon: BarChart3 },
];

export default function WorkspacePlatformPage() {
  const [activeTab, setActiveTab] = useState<PlatformTabKey>("connected-ecosystem");

  const ActiveViewComponent =
    activeTab === "activation-hub"
      ? HostEnvironmentsView
      : activeTab === "spine-network"
        ? SpineNetworkView
        : PLATFORM_VIEWS[activeTab] ?? PLATFORM_VIEWS["connected-ecosystem"];

  return (
    <div className="flex flex-col h-full bg-background overflow-auto" data-testid="workspace-platform-hub">
      <div className="border-b border-border bg-card px-6 py-4">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-bold tracking-tight text-foreground">
                Spine Platform &amp; Connected Ecosystem
              </h1>
              <Badge variant="secondary" className="text-[11px]">
                12 Canonical Subsections
              </Badge>
            </div>
            <p className="text-xs text-muted-foreground mt-0.5">
              Ecosystem discovery, Spine capabilities &amp; MCP pool, 4-scope continuity memory, and governed runtime execution
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
          {PLATFORM_TABS.map((tab) => {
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
