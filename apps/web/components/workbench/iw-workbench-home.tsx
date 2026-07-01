"use client"

import { useState } from "react"
import {
  Users,
  Briefcase,
  CheckSquare,
  FileText,
  Calendar,
  BarChart3,
  Brain,
  Layers,
  CheckCircle,
  Link2,
  Settings,
  Sparkles,
  ChevronRight,
} from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"

const NAV_ITEMS = [
  { id: "home", label: "Home", icon: Sparkles, href: "/personal/home", status: "active" },
  { id: "workbench", label: "Workbench", icon: Briefcase, href: "#", status: "active" },
  { id: "insights", label: "Insights", icon: BarChart3, href: "#", status: "active" },
  { id: "twin", label: "Twin", icon: Brain, href: "#", status: "shell" },
  { id: "memory", label: "Memory", icon: Layers, href: "#", status: "shell" },
  { id: "approvals", label: "Approvals", icon: CheckCircle, href: "#", status: "shell" },
  { id: "connected", label: "Connected Apps", icon: Link2, href: "#", status: "shell" },
  { id: "settings", label: "Settings", icon: Settings, href: "#", status: "active" },
]

const WORKBENCH_MODULES = [
  {
    id: "customers",
    label: "Customers",
    icon: Users,
    count: 0,
    desc: "Accounts, contacts, relationships",
    color: "#2563eb",
    href: "/cs/accounts",
    ready: true,
  },
  {
    id: "projects",
    label: "Projects",
    icon: Briefcase,
    count: 0,
    desc: "Active projects and milestones",
    color: "#10b981",
    href: "#",
    ready: true,
  },
  {
    id: "tasks",
    label: "Tasks",
    icon: CheckSquare,
    count: 0,
    desc: "Your open and upcoming tasks",
    color: "#f59e0b",
    href: "#",
    ready: true,
  },
  {
    id: "documents",
    label: "Documents",
    icon: FileText,
    count: 0,
    desc: "Notes, docs, and knowledge",
    color: "#8b5cf6",
    href: "/knowledge",
    ready: true,
  },
  {
    id: "timeline",
    label: "Timeline",
    icon: Calendar,
    count: 0,
    desc: "Activity and event history",
    color: "#3b82f6",
    href: "#",
    ready: true,
  },
  {
    id: "dashboard",
    label: "Dashboard",
    icon: BarChart3,
    count: null,
    desc: "KPIs, health, and signals",
    color: "#ef4444",
    href: "/insights",
    ready: true,
  },
]

const INTELLIGENCE_SIGNALS = [
  { label: "Today's Updates", status: "active", desc: "Spine-sourced activity from the last 24h" },
  { label: "Recommended Actions", status: "coming", desc: "Week 2 — powered by Twin reasoning" },
  { label: "Important Signals", status: "coming", desc: "Week 3 — risk + opportunity detection" },
]

export function IWWorkbenchHome() {
  const [activeNav, setActiveNav] = useState("home")

  return (
    <div className="min-h-screen bg-[#0a0a0a] flex">
      {/* Sidebar */}
      <aside className="w-56 border-r border-[#1a1a1a] flex flex-col shrink-0">
        <div className="p-4 border-b border-[#1a1a1a]">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded bg-[#2563eb] flex items-center justify-center">
              <span className="text-white text-xs font-bold">IW</span>
            </div>
            <span className="text-white font-semibold text-sm">IntegrateWise</span>
          </div>
        </div>

        <nav className="flex-1 py-3 px-2 space-y-0.5" aria-label="Main navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon
            const isActive = activeNav === item.id
            return (
              <button
                key={item.id}
                onClick={() => setActiveNav(item.id)}
                className={[
                  "w-full flex items-center gap-2.5 px-3 py-2 rounded-md text-sm transition-colors group",
                  isActive
                    ? "bg-[#2563eb]/15 text-white"
                    : "text-[#52525b] hover:text-[#a1a1aa] hover:bg-[#111111]",
                ].join(" ")}
              >
                <Icon className={["w-4 h-4 shrink-0", isActive ? "text-[#2563eb]" : ""].join(" ")} />
                <span className="flex-1 text-left">{item.label}</span>
                {item.status === "shell" && (
                  <span className="text-[10px] text-[#3f3f46] font-medium">soon</span>
                )}
              </button>
            )
          })}
        </nav>

        <div className="p-3 border-t border-[#1a1a1a]">
          <div className="text-[10px] text-[#27272a] text-center">Spine active · Memory online</div>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top bar */}
        <header className="border-b border-[#1a1a1a] px-6 py-3 flex items-center justify-between">
          <div>
            <h1 className="text-white font-semibold text-sm">Workbench</h1>
            <p className="text-[#52525b] text-xs">Spine-powered workspace</p>
          </div>
          <div className="flex items-center gap-2">
            <Badge
              variant="outline"
              className="text-[10px] border-[#10b981]/30 text-[#10b981] bg-[#10b981]/5 h-6"
            >
              Spine active
            </Badge>
            <Button
              size="sm"
              variant="outline"
              className="h-7 text-xs border-[#27272a] bg-transparent text-[#a1a1aa] hover:text-white hover:border-[#3f3f46]"
            >
              Connect more apps
            </Button>
          </div>
        </header>

        <main className="flex-1 overflow-auto p-6 space-y-8">
          {/* Welcome banner */}
          <div className="p-5 rounded-xl border border-[#1a1a1a] bg-[#0d0d0d] flex items-center justify-between">
            <div className="space-y-1">
              <h2 className="text-white font-semibold text-lg">Workspace initialized</h2>
              <p className="text-[#52525b] text-sm">
                Your Spine is hydrated. Connect apps to start pulling data into your canonical workspace.
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <div className="w-2 h-2 rounded-full bg-[#10b981] animate-pulse" />
              <span className="text-xs text-[#10b981]">Live</span>
            </div>
          </div>

          {/* L1 Workbench modules */}
          <section>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-white font-semibold text-sm">L1 Workbench</h3>
              <span className="text-[10px] text-[#52525b] uppercase tracking-wider">Projection layer</span>
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
              {WORKBENCH_MODULES.map((mod) => {
                const Icon = mod.icon
                return (
                  <a
                    key={mod.id}
                    href={mod.href}
                    className="p-4 rounded-lg border border-[#1a1a1a] bg-[#0d0d0d] hover:border-[#27272a] hover:bg-[#111111] transition-all group block"
                  >
                    <div className="flex items-center gap-3 mb-3">
                      <div
                        className="w-8 h-8 rounded-lg flex items-center justify-center"
                        style={{ backgroundColor: mod.color + "15", border: `1px solid ${mod.color}30` }}
                      >
                        <Icon className="w-4 h-4" style={{ color: mod.color }} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-white text-sm font-medium">{mod.label}</div>
                      </div>
                      <ChevronRight className="w-3.5 h-3.5 text-[#27272a] group-hover:text-[#52525b] transition-colors" />
                    </div>
                    <div className="text-xs text-[#52525b]">{mod.desc}</div>
                    <div className="mt-3 flex items-center justify-between">
                      <span className="text-lg font-semibold text-white">
                        {mod.count !== null ? mod.count : "—"}
                      </span>
                      <Badge
                        variant="outline"
                        className="text-[10px] h-5 border-[#1a1a1a] text-[#3f3f46]"
                      >
                        Spine
                      </Badge>
                    </div>
                  </a>
                )
              })}
            </div>
          </section>

          {/* L2 Intelligence — gradual rollout */}
          <section>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-white font-semibold text-sm">L2 Intelligence</h3>
              <span className="text-[10px] text-[#52525b] uppercase tracking-wider">Gradual rollout</span>
            </div>
            <div className="space-y-2">
              {INTELLIGENCE_SIGNALS.map((sig) => (
                <div
                  key={sig.label}
                  className={[
                    "flex items-center gap-3 p-3.5 rounded-lg border",
                    sig.status === "active"
                      ? "border-[#2563eb]/20 bg-[#2563eb]/5"
                      : "border-[#1a1a1a] bg-[#0d0d0d]",
                  ].join(" ")}
                >
                  <div
                    className={[
                      "w-2 h-2 rounded-full shrink-0",
                      sig.status === "active" ? "bg-[#2563eb] animate-pulse" : "bg-[#27272a]",
                    ].join(" ")}
                  />
                  <div className="flex-1 min-w-0">
                    <div
                      className={[
                        "text-sm font-medium",
                        sig.status === "active" ? "text-white" : "text-[#3f3f46]",
                      ].join(" ")}
                    >
                      {sig.label}
                    </div>
                    <div className="text-xs text-[#3f3f46] mt-0.5">{sig.desc}</div>
                  </div>
                  <span
                    className={[
                      "text-[10px] font-medium uppercase",
                      sig.status === "active" ? "text-[#2563eb]" : "text-[#27272a]",
                    ].join(" ")}
                  >
                    {sig.status === "active" ? "Active" : "Coming"}
                  </span>
                </div>
              ))}
            </div>
          </section>

          {/* Shells preview */}
          <section>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-white font-semibold text-sm">Coming next</h3>
              <span className="text-[10px] text-[#52525b] uppercase tracking-wider">Shells</span>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
              {[
                { label: "Twin", sublabel: "AI reasoning over Spine", icon: Brain },
                { label: "Memory", sublabel: "Personal + org continuity", icon: Layers },
                { label: "Approvals", sublabel: "Governed write-back", icon: CheckCircle },
                { label: "Org Memory", sublabel: "Shared operational memory", icon: Users },
              ].map((item) => {
                const Icon = item.icon
                return (
                  <div
                    key={item.label}
                    className="p-3 rounded-lg border border-[#1a1a1a] bg-[#0a0a0a] opacity-60"
                  >
                    <Icon className="w-4 h-4 text-[#27272a] mb-2" />
                    <div className="text-xs font-medium text-[#3f3f46]">{item.label}</div>
                    <div className="text-[10px] text-[#1f1f1f] mt-0.5">{item.sublabel}</div>
                  </div>
                )
              })}
            </div>
          </section>
        </main>
      </div>
    </div>
  )
}
