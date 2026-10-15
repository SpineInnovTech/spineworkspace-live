"use client";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  LayoutDashboard,
  FileText,
  Table as TableIcon,
  Share2,
  Bot,
  FileCode,
  Workflow,
  BarChart3,
  Search,
  Sparkles,
  SlidersHorizontal,
  ChevronDown,
  Clock,
  CheckCircle2,
} from "lucide-react";

export type BlueprintMode =
  | "workbench"
  | "canvas"
  | "table"
  | "graph"
  | "twin"
  | "documents"
  | "automations"
  | "analytics";

export type WorkbenchShellView =
  | "account-success"
  | "founder-bizops"
  | "sales"
  | "product-engineering"
  | "marketing"
  | "finance"
  | "revops"
  | "service"
  | "default";

export interface BlueprintModeBarProps {
  activeMode: BlueprintMode;
  onModeChange: (mode: BlueprintMode) => void;
  activeShell: WorkbenchShellView;
  onShellChange: (shell: WorkbenchShellView) => void;
  onAskTwin?: () => void;
  onCustomize?: () => void;
  className?: string;
}

const MODES: { id: BlueprintMode; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: "workbench", label: "Workbench", icon: LayoutDashboard },
  { id: "canvas", label: "Canvas", icon: FileText },
  { id: "table", label: "Table", icon: TableIcon },
  { id: "graph", label: "Graph", icon: Share2 },
  { id: "twin", label: "Twin", icon: Bot },
  { id: "documents", label: "Documents", icon: FileCode },
  { id: "automations", label: "Automations", icon: Workflow },
  { id: "analytics", label: "Analytics", icon: BarChart3 },
];

export function BlueprintModeBar({
  activeMode,
  onModeChange,
  activeShell,
  onShellChange,
  onAskTwin,
  onCustomize,
  className,
}: BlueprintModeBarProps) {
  return (
    <div
      className={cn(
        "flex flex-wrap items-center justify-between gap-3 border-b border-border bg-card/70 px-4 py-2.5 backdrop-blur shrink-0",
        className
      )}
      data-testid="blueprint-mode-bar"
    >
      {/* Left: Mode Switcher Pills matching Blueprint */}
      <div className="flex items-center gap-1 overflow-x-auto no-scrollbar rounded-lg border border-border/80 bg-muted/40 p-1">
        {MODES.map((mode) => {
          const Icon = mode.icon;
          const isActive = activeMode === mode.id;
          return (
            <button
              key={mode.id}
              type="button"
              onClick={() => onModeChange(mode.id)}
              data-testid={`mode-tab-${mode.id}`}
              className={cn(
                "flex items-center gap-1.5 px-3 py-1 text-xs font-medium rounded-md transition-all whitespace-nowrap",
                isActive
                  ? "bg-background text-foreground shadow-xs font-semibold ring-1 ring-border"
                  : "text-muted-foreground hover:text-foreground hover:bg-background/50"
              )}
            >
              <Icon className={cn("size-3.5", isActive ? "text-primary" : "text-muted-foreground")} />
              <span>{mode.label}</span>
            </button>
          );
        })}
      </div>

      {/* Right Controls: Role Shell Selector, Sync status, Customize & Ask Twin */}
      <div className="flex items-center gap-2.5 ml-auto">
        {/* Role Shell Dropdown when in Workbench Mode */}
        {activeMode === "workbench" && (
          <div className="flex items-center gap-1.5 bg-background border border-border rounded-md px-2.5 py-1 text-xs">
            <span className="text-muted-foreground font-medium">Shell:</span>
            <select
              value={activeShell}
              onChange={(e) => onShellChange(e.target.value as WorkbenchShellView)}
              className="bg-transparent font-semibold text-foreground focus:outline-none cursor-pointer text-xs"
              data-testid="workbench-shell-select"
            >
              <option value="account-success">Account Success (CS)</option>
              <option value="founder-bizops">Founder / Business Ops</option>
              <option value="sales">Sales Workbench</option>
              <option value="product-engineering">Product & Engineering</option>
              <option value="marketing">Marketing (Growth)</option>
              <option value="finance">Finance & Accounting</option>
              <option value="revops">Revenue Operations (RevOps)</option>
              <option value="service">Customer Support & Service</option>
              <option value="default">My Workbench (Default)</option>
            </select>
          </div>
        )}

        <div className="hidden sm:flex items-center gap-1 text-[11px] text-muted-foreground">
          <Clock className="size-3 text-muted-foreground" />
          <span>Last synced 2m ago</span>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={onCustomize}
          className="h-7 text-xs font-medium gap-1 px-2.5"
          data-testid="btn-customize-workbench"
        >
          <SlidersHorizontal className="size-3" />
          <span>Customize</span>
        </Button>

        <Button
          size="sm"
          onClick={onAskTwin}
          className="h-7 text-xs font-medium gap-1 px-3 bg-indigo-600 hover:bg-indigo-700 text-white shadow-xs"
          data-testid="btn-ask-twin-header"
        >
          <Sparkles className="size-3" />
          <span>Ask Twin</span>
        </Button>
      </div>
    </div>
  );
}
