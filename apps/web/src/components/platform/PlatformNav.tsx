"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  Plug,
  Rocket,
  Wrench,
  Workflow,
  Brain,
  Boxes,
  BookOpen,
  Clock,
  Play,
  GitBranch,
  ShieldCheck,
  Activity,
  Bell,
  Settings2,
  Search,
  HelpCircle,
  ChevronRight,
  PanelRightClose,
  PanelRightOpen,
} from "lucide-react";

type NavSection = {
  id: string;
  label: string;
  items: {
    id: string;
    label: string;
    href: string;
    icon: React.ReactNode;
  }[];
};

const NAV_SECTIONS: NavSection[] = [
  {
    id: "activate",
    label: "ACTIVATE",
    items: [
      { id: "activation-hub", label: "Activation Hub", href: "/activation", icon: <Rocket className="h-4 w-4" /> },
      { id: "marketplace", label: "Connector Marketplace", href: "/marketplace", icon: <Plug className="h-4 w-4" /> },
      { id: "integration-manager", label: "Integration Manager", href: "/integrations", icon: <Wrench className="h-4 w-4" /> },
    ],
  },
  {
    id: "data-memory",
    label: "DATA & MEMORY",
    items: [
      { id: "pipelines", label: "Pipelines", href: "/pipelines", icon: <GitBranch className="h-4 w-4" /> },
      { id: "knowledge", label: "Knowledge", href: "/knowledge", icon: <BookOpen className="h-4 w-4" /> },
      { id: "memory-continuity", label: "Memory & Continuity", href: "/memory", icon: <Clock className="h-4 w-4" /> },
    ],
  },
  {
    id: "intelligence",
    label: "INTELLIGENCE",
    items: [
      { id: "capabilities", label: "Capability Manager", href: "/capabilities", icon: <Wrench className="h-4 w-4" /> },
      { id: "mcp-pool", label: "MCP Pool", href: "/mcp-pool", icon: <Boxes className="h-4 w-4" /> },
      { id: "ai-models", label: "AI Models", href: "/ai-models", icon: <Brain className="h-4 w-4" /> },
    ],
  },
  {
    id: "execution-control",
    label: "EXECUTION & CONTROL",
    items: [
      { id: "automation", label: "Automation", href: "/automation", icon: <Play className="h-4 w-4" /> },
      { id: "governance", label: "Governance", href: "/governance", icon: <ShieldCheck className="h-4 w-4" /> },
      { id: "observability", label: "Observability", href: "/observability", icon: <Activity className="h-4 w-4" /> },
    ],
  },
];

interface PlatformNavProps {
  activeId?: string;
  onNavigate?: (id: string) => void;
}

export function PlatformNav({ activeId, onNavigate }: PlatformNavProps) {
  const [searchOpen, setSearchOpen] = useState(false);

  return (
    <nav className="flex w-full flex-col gap-5 border-r border-border/60 bg-[#141a16] text-white/90">
      <div className="flex items-center gap-3 px-5 pt-6">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-white">
          <Activity className="h-4 w-4" />
        </div>
        <div className="text-sm font-semibold tracking-tight text-white">IntegrateWise</div>
      </div>

      <div className="px-4">
        <button
          type="button"
          onClick={() => setSearchOpen((v) => !v)}
          className="flex w-full items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-left text-xs text-white/70 hover:border-white/20 hover:text-white"
        >
          <Search className="h-3.5 w-3.5" />
          <span>Search surfaces…</span>
          <span className="ml-auto rounded-md border border-white/10 px-1.5 py-0.5 text-[10px] text-white/60">⌘K</span>
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-3 pb-6">
        {NAV_SECTIONS.map((section) => (
          <div key={section.id} className="mb-4">
            <div className="px-2 pb-1 pt-1 text-[11px] font-semibold uppercase tracking-wider text-white/40">
              {section.label}
            </div>
            <div className="flex flex-col gap-0.5">
              {section.items.map((item) => {
                const isActive = activeId === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onNavigate?.(item.id)}
                    className={cn(
                      "flex items-center gap-3 rounded-xl px-3 py-2.5 text-left transition",
                      "border border-transparent hover:border-white/10 hover:bg-white/[0.04]",
                      isActive && "border-white/15 bg-white/[0.08] text-white"
                    )}
                  >
                    <span className={cn("flex h-8 w-8 items-center justify-center rounded-lg", isActive ? "bg-white/15 text-white" : "bg-white/5 text-white/75")}>
                      {item.icon}
                    </span>
                    <span className="text-sm leading-none">{item.label}</span>
                    {isActive && <ChevronRight className="ml-auto h-3.5 w-3.5 text-white/70" />}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      <div className="border-t border-white/10 px-4 py-4">
        <button
          type="button"
          className="flex w-full items-center gap-3 rounded-xl px-2 py-2 text-left text-white/70 hover:text-white"
        >
          <Settings2 className="h-4 w-4" />
          <span className="text-sm">Platform settings</span>
        </button>
        <button
          type="button"
          className="mt-1 flex w-full items-center gap-3 rounded-xl px-2 py-2 text-left text-white/70 hover:text-white"
        >
          <HelpCircle className="h-4 w-4" />
          <span className="text-sm">Help</span>
        </button>
      </div>
    </nav>
  );
}
