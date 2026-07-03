"use client"

import { useState } from "react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import {
  Brain,
  Search,
  Clock,
  FileText,
  Users,
  Zap,
  Plus,
  Link2,
  Settings,
  CheckCircle2,
  Play,
  Pause,
  ArrowRight,
  Calendar,
  MessageSquare,
  Lightbulb,
  Shield,
  Database,
  Globe,
  Mail,
  Slack,
  Github,
  Cpu,
} from "lucide-react"

/* ─── Shared ──────────────────────────────────────────────────── */

function SectionHeader({ icon: Icon, title, description }: {
  icon: React.ComponentType<{ className?: string }>
  title: string
  description: string
}) {
  return (
    <div className="flex items-start gap-3 pb-6 border-b border-[var(--ai-card-border)]">
      <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
        <Icon className="h-5 w-5 text-primary" />
      </div>
      <div>
        <h2 className="text-lg font-semibold text-[var(--ai-fg)]">{title}</h2>
        <p className="text-sm text-[var(--ai-muted)]">{description}</p>
      </div>
    </div>
  )
}

function StatCard({ label, value, sub }: { label: string; value: string | number; sub?: string }) {
  return (
    <div className="bg-[var(--ai-card)] border border-[var(--ai-card-border)] rounded-xl p-4">
      <p className="text-xs text-[var(--ai-muted)] uppercase tracking-wider mb-1">{label}</p>
      <p className="text-2xl font-bold text-[var(--ai-fg)]">{value}</p>
      {sub && <p className="text-xs text-[var(--ai-muted)] mt-1">{sub}</p>}
    </div>
  )
}

/* ─── Memory View ─────────────────────────────────────────────── */

const MEMORY_ITEMS = [
  { type: "Decision", title: "Decided to prioritize Q3 enterprise segment", time: "2h ago", scope: "Work" },
  { type: "Meeting", title: "Acme Corp renewal discussion — key risks identified", time: "1d ago", scope: "Org" },
  { type: "Insight", title: "Churn pattern: 3 accounts flagged 60 days pre-renewal", time: "2d ago", scope: "Org" },
  { type: "Note", title: "Follow up on onboarding gaps with implementation team", time: "3d ago", scope: "Work" },
  { type: "Timeline", title: "TechCorp demo scheduled — prep materials needed", time: "4d ago", scope: "Work" },
  { type: "Knowledge", title: "Competitive analysis: strengths vs. Salesforce", time: "1w ago", scope: "Org" },
]

const SCOPE_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  Decision: Lightbulb,
  Meeting: Users,
  Insight: Brain,
  Note: FileText,
  Timeline: Clock,
  Knowledge: Database,
}

export function AiMemoryView() {
  const [search, setSearch] = useState("")
  const [activeScope, setActiveScope] = useState<"All" | "Org" | "Work" | "Personal">("All")

  const filtered = MEMORY_ITEMS.filter((m) => {
    const matchScope = activeScope === "All" || m.scope === activeScope
    const matchSearch = !search || m.title.toLowerCase().includes(search.toLowerCase())
    return matchScope && matchSearch
  })

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="max-w-3xl mx-auto px-6 py-8 space-y-6">
        <SectionHeader
          icon={Brain}
          title="Memory"
          description="Decisions, meetings, insights, and knowledge across your organization"
        />

        {/* Stats */}
        <div className="grid grid-cols-3 gap-3">
          <StatCard label="Org" value={47} sub="items" />
          <StatCard label="Work" value={89} sub="items" />
          <StatCard label="Personal" value={23} sub="items" />
        </div>

        {/* Search + filter */}
        <div className="flex gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--ai-muted)]" />
            <Input
              placeholder="Search memory..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 bg-[var(--ai-input-bg)] border-[var(--ai-input-border)] text-[var(--ai-fg)] placeholder:text-[var(--ai-muted)]"
            />
          </div>
          <div className="flex gap-1">
            {(["All", "Org", "Work", "Personal"] as const).map((scope) => (
              <button
                key={scope}
                onClick={() => setActiveScope(scope)}
                className={[
                  "px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors",
                  activeScope === scope
                    ? "bg-primary/10 border-primary/40 text-primary"
                    : "bg-[var(--ai-card)] border-[var(--ai-card-border)] text-[var(--ai-muted)] hover:text-[var(--ai-fg)]",
                ].join(" ")}
              >
                {scope}
              </button>
            ))}
          </div>
        </div>

        {/* Memory items */}
        <div className="space-y-2">
          {filtered.map((item, i) => {
            const Icon = SCOPE_ICONS[item.type] ?? FileText
            return (
              <div
                key={i}
                className="flex items-start gap-3 p-4 rounded-xl border bg-[var(--ai-card)] border-[var(--ai-card-border)] hover:border-primary/30 transition-colors cursor-pointer"
              >
                <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                  <Icon className="h-4 w-4 text-primary" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--ai-muted)]">
                      {item.type}
                    </span>
                    <span className="text-[11px] text-[var(--ai-muted)]">&middot;</span>
                    <span className="text-[11px] text-[var(--ai-muted)]">{item.scope}</span>
                  </div>
                  <p className="text-sm text-[var(--ai-fg)] leading-snug">{item.title}</p>
                </div>
                <span className="text-xs text-[var(--ai-muted)] shrink-0">{item.time}</span>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

/* ─── Actions View ────────────────────────────────────────────── */

const ACTIONS = [
  { status: "pending", label: "Follow up with Acme Corp on renewal", source: "Memory", due: "Today" },
  { status: "pending", label: "Prepare competitive analysis for Q3 review", source: "Twin", due: "Tomorrow" },
  { status: "running", label: "Summarize weekly Spine events", source: "Automation", due: "—" },
  { status: "done", label: "Extract tasks from Monday standup notes", source: "Twin", due: "Done" },
  { status: "done", label: "Update Entity360 for TechCorp account", source: "Spine", due: "Done" },
]

const WORKFLOWS = [
  { label: "Daily Morning Briefing", schedule: "Every day at 8:00 AM", active: true },
  { label: "Weekly Risk Summary", schedule: "Every Monday at 9:00 AM", active: true },
  { label: "Renewal Alert (30 days)", schedule: "Rolling trigger", active: false },
]

export function AiActionsView() {
  const [activeTab, setActiveTab] = useState<"tasks" | "workflows">("tasks")

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="max-w-3xl mx-auto px-6 py-8 space-y-6">
        <SectionHeader
          icon={Zap}
          title="Actions"
          description="Tasks generated by the Twin, active automations, and workflow triggers"
        />

        {/* Tabs */}
        <div className="flex gap-1 bg-[var(--ai-card)] border border-[var(--ai-card-border)] rounded-xl p-1 w-fit">
          {(["tasks", "workflows"] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={[
                "px-4 py-1.5 rounded-lg text-sm font-medium capitalize transition-colors",
                activeTab === tab
                  ? "bg-primary text-primary-foreground"
                  : "text-[var(--ai-muted)] hover:text-[var(--ai-fg)]",
              ].join(" ")}
            >
              {tab}
            </button>
          ))}
        </div>

        {activeTab === "tasks" && (
          <div className="space-y-2">
            <div className="flex items-center justify-between mb-3">
              <p className="text-sm font-medium text-[var(--ai-fg)]">
                {ACTIONS.filter((a) => a.status === "pending").length} pending
              </p>
              <Button size="sm" variant="outline" className="gap-1.5 text-xs border-[var(--ai-card-border)] bg-[var(--ai-card)] text-[var(--ai-fg)] hover:border-primary/40">
                <Plus className="h-3.5 w-3.5" /> New Task
              </Button>
            </div>
            {ACTIONS.map((action, i) => (
              <div
                key={i}
                className={[
                  "flex items-center gap-3 p-3.5 rounded-xl border transition-colors",
                  "bg-[var(--ai-card)] border-[var(--ai-card-border)]",
                  action.status === "done" ? "opacity-50" : "hover:border-primary/30",
                ].join(" ")}
              >
                {action.status === "done" ? (
                  <CheckCircle2 className="h-4 w-4 text-green-500 shrink-0" />
                ) : action.status === "running" ? (
                  <div className="h-4 w-4 border-2 border-primary border-t-transparent rounded-full animate-spin shrink-0" />
                ) : (
                  <div className="h-4 w-4 rounded border-2 border-[var(--ai-muted)] shrink-0" />
                )}
                <div className="flex-1 min-w-0">
                  <p className={`text-sm ${action.status === "done" ? "line-through text-[var(--ai-muted)]" : "text-[var(--ai-fg)]"}`}>
                    {action.label}
                  </p>
                  <p className="text-xs text-[var(--ai-muted)]">{action.source}</p>
                </div>
                <span className={`text-xs shrink-0 ${action.due === "Today" ? "text-amber-500 font-medium" : "text-[var(--ai-muted)]"}`}>
                  {action.due}
                </span>
              </div>
            ))}
          </div>
        )}

        {activeTab === "workflows" && (
          <div className="space-y-3">
            {WORKFLOWS.map((wf, i) => (
              <div
                key={i}
                className="flex items-center gap-4 p-4 rounded-xl border bg-[var(--ai-card)] border-[var(--ai-card-border)]"
              >
                <button className={`p-2 rounded-lg ${wf.active ? "bg-primary/10" : "bg-[var(--ai-sidebar-hover)]"}`}>
                  {wf.active ? (
                    <Pause className="h-4 w-4 text-primary" />
                  ) : (
                    <Play className="h-4 w-4 text-[var(--ai-muted)]" />
                  )}
                </button>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-[var(--ai-fg)]">{wf.label}</p>
                  <p className="text-xs text-[var(--ai-muted)]">{wf.schedule}</p>
                </div>
                <span className={`text-xs font-semibold ${wf.active ? "text-green-500" : "text-[var(--ai-muted)]"}`}>
                  {wf.active ? "Active" : "Paused"}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

/* ─── Connected Apps View ─────────────────────────────────────── */

const CONNECTED = [
  { icon: Slack, label: "Slack", category: "Communication", status: "connected", events: 234 },
  { icon: Mail, label: "Gmail", category: "Email", status: "connected", events: 89 },
  { icon: Github, label: "GitHub", category: "Engineering", status: "connected", events: 156 },
  { icon: Calendar, label: "Google Calendar", category: "Productivity", status: "connected", events: 12 },
  { icon: Globe, label: "HubSpot", category: "CRM", status: "connected", events: 445 },
  { icon: Database, label: "Stripe", category: "Billing", status: "connected", events: 67 },
  { icon: Cpu, label: "MCP Server", category: "AI Tools", status: "connected", events: 0 },
  { icon: MessageSquare, label: "Intercom", category: "Support", status: "not-connected", events: 0 },
]

export function AiConnectedAppsView() {
  const connectedCount = CONNECTED.filter((c) => c.status === "connected").length

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="max-w-3xl mx-auto px-6 py-8 space-y-6">
        <SectionHeader
          icon={Link2}
          title="Connected Apps"
          description="Integrations that feed data into the Adaptive Spine and power your Twin"
        />

        <div className="grid grid-cols-3 gap-3">
          <StatCard label="Connected" value={connectedCount} sub="integrations" />
          <StatCard label="Spine Events" value="1,234" sub="this month" />
          <StatCard label="MCP Servers" value={1} sub="active" />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {CONNECTED.map(({ icon: Icon, label, category, status, events }) => (
            <div
              key={label}
              className={[
                "flex items-center gap-4 p-4 rounded-xl border transition-colors",
                "bg-[var(--ai-card)]",
                status === "connected"
                  ? "border-[var(--ai-card-border)] hover:border-primary/30"
                  : "border-dashed border-[var(--ai-card-border)] opacity-60",
              ].join(" ")}
            >
              <div className="w-10 h-10 rounded-xl bg-[var(--ai-sidebar-hover)] flex items-center justify-center shrink-0">
                <Icon className="h-5 w-5 text-[var(--ai-fg)]" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-[var(--ai-fg)]">{label}</p>
                <p className="text-xs text-[var(--ai-muted)]">{category}</p>
                {events > 0 && (
                  <p className="text-xs text-[var(--ai-muted)]">{events} events this month</p>
                )}
              </div>
              {status === "connected" ? (
                <span className="text-xs font-medium text-green-500 shrink-0">Connected</span>
              ) : (
                <Button size="sm" variant="outline" className="shrink-0 text-xs h-7 border-[var(--ai-card-border)] bg-transparent text-[var(--ai-muted)] hover:text-[var(--ai-fg)] gap-1">
                  <Plus className="h-3 w-3" /> Connect
                </Button>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

/* ─── Settings View ───────────────────────────────────────────── */

export function AiSettingsView({ user }: { user: { name: string; email: string } }) {
  const SETTINGS_SECTIONS = [
    {
      title: "Profile",
      icon: Users,
      items: [
        { label: "Display name", value: user.name },
        { label: "Email", value: user.email },
      ],
    },
    {
      title: "AI & Models",
      icon: Brain,
      items: [
        { label: "Default model", value: "GPT-4o" },
        { label: "Reasoning depth", value: "Standard" },
        { label: "Memory context", value: "Org + Work + Personal" },
      ],
    },
    {
      title: "Privacy & Governance",
      icon: Shield,
      items: [
        { label: "Memory retention", value: "90 days" },
        { label: "Approval gate", value: "Enabled" },
        { label: "Audit log", value: "Active" },
      ],
    },
  ]

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="max-w-3xl mx-auto px-6 py-8 space-y-6">
        <SectionHeader
          icon={Settings}
          title="Settings"
          description="Configure your AI Workspace preferences and platform settings"
        />

        <div className="space-y-4">
          {SETTINGS_SECTIONS.map(({ title, icon: Icon, items }) => (
            <div key={title} className="bg-[var(--ai-card)] border border-[var(--ai-card-border)] rounded-xl overflow-hidden">
              <div className="flex items-center gap-2 px-4 py-3 border-b border-[var(--ai-card-border)]">
                <Icon className="h-4 w-4 text-primary" />
                <span className="text-sm font-semibold text-[var(--ai-fg)]">{title}</span>
              </div>
              <div className="divide-y divide-[var(--ai-card-border)]">
                {items.map(({ label, value }) => (
                  <div key={label} className="flex items-center justify-between px-4 py-3">
                    <span className="text-sm text-[var(--ai-muted)]">{label}</span>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-[var(--ai-fg)]">{value}</span>
                      <ArrowRight className="h-3.5 w-3.5 text-[var(--ai-muted)]" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
