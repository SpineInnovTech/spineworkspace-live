"use client"

import { Button } from "@/components/ui/button"
import {
  Brain,
  Zap,
  FileText,
  Search,
  TrendingUp,
  CheckCircle2,
  MessageSquare,
  ArrowRight,
} from "lucide-react"
import type { ChatThread, WorkspaceView } from "./ai-workspace-sidebar"

interface AiHomeViewProps {
  user: { name: string; email: string }
  recentThreads: ChatThread[]
  onNewChat: (prompt?: string) => void
  onThreadSelect: (id: string) => void
  onViewChange: (view: WorkspaceView) => void
}

const QUICK_PROMPTS = [
  {
    icon: TrendingUp,
    label: "What needs my attention today?",
    description: "Surface risks, opportunities, and priorities",
    category: "Intelligence",
  },
  {
    icon: CheckCircle2,
    label: "Extract tasks from recent activity",
    description: "Pull actionable items from your Spine",
    category: "Actions",
  },
  {
    icon: FileText,
    label: "Summarize this week",
    description: "Get a concise overview of your workspace",
    category: "Memory",
  },
  {
    icon: Search,
    label: "Find connections in my data",
    description: "Discover patterns across accounts and deals",
    category: "Intelligence",
  },
  {
    icon: Brain,
    label: "What did we decide on?",
    description: "Search decisions and meeting notes",
    category: "Memory",
  },
  {
    icon: Zap,
    label: "Draft a proposal for Acme Corp",
    description: "Use context from your knowledge base",
    category: "Twin",
  },
]

const CAPABILITY_CARDS = [
  {
    icon: MessageSquare,
    label: "Chat",
    description: "Conversational AI backed by your platform data",
    view: "chat" as WorkspaceView,
    accent: "bg-primary/10 text-primary",
  },
  {
    icon: Brain,
    label: "Memory",
    description: "Search decisions, docs, and timeline",
    view: "memory" as WorkspaceView,
    accent: "bg-purple-500/10 text-purple-500",
  },
  {
    icon: Zap,
    label: "Actions",
    description: "Tasks, automations, and workflows",
    view: "actions" as WorkspaceView,
    accent: "bg-amber-500/10 text-amber-500",
  },
]

function getGreeting(name: string) {
  const hour = new Date().getHours()
  const first = name.split(" ")[0]
  if (hour < 12) return `Good morning, ${first}`
  if (hour < 17) return `Good afternoon, ${first}`
  return `Good evening, ${first}`
}

export function AiHomeView({
  user,
  recentThreads,
  onNewChat,
  onThreadSelect,
  onViewChange,
}: AiHomeViewProps) {
  return (
    <div className="flex-1 overflow-y-auto">
      <div className="max-w-3xl mx-auto px-6 py-12 space-y-10">

        {/* Greeting */}
        <div className="text-center space-y-3">
          <h1 className="text-3xl font-semibold text-[var(--ai-fg)] tracking-tight text-balance">
            {getGreeting(user.name)}
          </h1>
          <p className="text-[var(--ai-muted)] text-base">
            What can your Twin help you with today?
          </p>
        </div>

        {/* Search / Prompt input */}
        <div className="relative">
          <div
            className={[
              "flex items-center gap-3 px-4 py-3.5 rounded-xl border cursor-text",
              "bg-[var(--ai-input-bg)] border-[var(--ai-input-border)]",
              "hover:border-primary/40 transition-colors group",
            ].join(" ")}
            onClick={() => onNewChat()}
          >
            <MessageSquare className="h-5 w-5 text-[var(--ai-muted)] shrink-0" />
            <span className="text-[var(--ai-muted)] text-sm flex-1">
              Ask your Twin anything...
            </span>
            <div className="flex items-center gap-1.5">
              <kbd className="hidden sm:inline-flex text-[10px] bg-[var(--ai-sidebar-hover)] text-[var(--ai-muted)] px-1.5 py-0.5 rounded border border-[var(--ai-input-border)]">
                Enter
              </kbd>
            </div>
          </div>
        </div>

        {/* Quick Prompts */}
        <div className="space-y-3">
          <p className="text-xs font-semibold uppercase tracking-wider text-[var(--ai-muted)]">
            Quick prompts
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {QUICK_PROMPTS.map(({ icon: Icon, label, description, category }) => (
              <button
                key={label}
                onClick={() => onNewChat(label)}
                className={[
                  "flex items-start gap-3 p-3.5 rounded-xl border text-left transition-all",
                  "bg-[var(--ai-card)] border-[var(--ai-card-border)]",
                  "hover:border-primary/40 hover:bg-[var(--ai-card-hover)]",
                  "group",
                ].join(" ")}
              >
                <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center shrink-0 mt-0.5">
                  <Icon className="h-4 w-4 text-primary" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-medium text-[var(--ai-fg)] leading-snug group-hover:text-primary transition-colors">
                    {label}
                  </p>
                  <p className="text-xs text-[var(--ai-muted)] mt-0.5 leading-relaxed">
                    {description}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Capability shortcuts */}
        <div className="space-y-3">
          <p className="text-xs font-semibold uppercase tracking-wider text-[var(--ai-muted)]">
            Workspace capabilities
          </p>
          <div className="grid grid-cols-3 gap-3">
            {CAPABILITY_CARDS.map(({ icon: Icon, label, description, view, accent }) => (
              <button
                key={label}
                onClick={() => onViewChange(view)}
                className={[
                  "flex flex-col items-start gap-2 p-4 rounded-xl border text-left transition-all",
                  "bg-[var(--ai-card)] border-[var(--ai-card-border)]",
                  "hover:border-primary/40 hover:bg-[var(--ai-card-hover)]",
                ].join(" ")}
              >
                <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${accent}`}>
                  <Icon className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-[var(--ai-fg)]">{label}</p>
                  <p className="text-xs text-[var(--ai-muted)] mt-0.5 leading-relaxed">
                    {description}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Recent Chats */}
        {recentThreads.length > 0 && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-wider text-[var(--ai-muted)]">
                Recent chats
              </p>
              <button
                onClick={() => onViewChange("chat")}
                className="text-xs text-primary hover:underline flex items-center gap-1"
              >
                View all <ArrowRight className="h-3 w-3" />
              </button>
            </div>
            <div className="space-y-1.5">
              {recentThreads.slice(0, 5).map((thread) => (
                <button
                  key={thread.id}
                  onClick={() => {
                    onThreadSelect(thread.id)
                    onViewChange("chat")
                  }}
                  className={[
                    "w-full flex items-center gap-3 px-3.5 py-3 rounded-xl border text-left transition-all",
                    "bg-[var(--ai-card)] border-[var(--ai-card-border)]",
                    "hover:border-primary/40 hover:bg-[var(--ai-card-hover)]",
                  ].join(" ")}
                >
                  <MessageSquare className="h-4 w-4 text-[var(--ai-muted)] shrink-0" />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-[var(--ai-fg)] truncate">
                      {thread.title}
                    </p>
                    <p className="text-xs text-[var(--ai-muted)] truncate">{thread.preview}</p>
                  </div>
                  <span className="text-[11px] text-[var(--ai-muted)] shrink-0">
                    {formatRelativeTime(thread.updatedAt)}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

function formatRelativeTime(date: Date) {
  const now = new Date()
  const diff = now.getTime() - new Date(date).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return "just now"
  if (mins < 60) return `${mins}m`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h`
  const days = Math.floor(hrs / 24)
  return `${days}d`
}
