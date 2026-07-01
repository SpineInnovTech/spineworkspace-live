"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Home,
  MessageSquare,
  Brain,
  Zap,
  Link2,
  Settings,
  Search,
  FileText,
  Layers,
  Plus,
  ChevronDown,
  ChevronRight,
  Sun,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  Trash2,
} from "lucide-react"

export type WorkspaceView = "home" | "chat" | "memory" | "actions" | "connected-apps" | "settings"

export interface ChatThread {
  id: string
  title: string
  updatedAt: Date
  preview: string
}

interface AiWorkspaceSidebarProps {
  activeView: WorkspaceView
  onViewChange: (view: WorkspaceView) => void
  theme: "dark" | "light"
  onThemeToggle: () => void
  collapsed: boolean
  onCollapsedToggle: () => void
  threads: ChatThread[]
  activeThreadId: string | null
  onThreadSelect: (id: string) => void
  onNewChat: () => void
  onDeleteThread: (id: string) => void
  user: { name: string; email: string }
}

const NAV_ITEMS = [
  { id: "home" as WorkspaceView, label: "Home", icon: Home },
  { id: "chat" as WorkspaceView, label: "Chat", icon: MessageSquare },
  { id: "memory" as WorkspaceView, label: "Memory", icon: Brain },
  { id: "actions" as WorkspaceView, label: "Actions", icon: Zap },
  { id: "connected-apps" as WorkspaceView, label: "Connected Apps", icon: Link2 },
]

function groupThreadsByDate(threads: ChatThread[]) {
  const now = new Date()
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const yesterday = new Date(today.getTime() - 86400000)
  const lastWeek = new Date(today.getTime() - 7 * 86400000)

  const groups: { label: string; items: ChatThread[] }[] = [
    { label: "Today", items: [] },
    { label: "Yesterday", items: [] },
    { label: "Last 7 Days", items: [] },
    { label: "Older", items: [] },
  ]

  threads.forEach((t) => {
    const d = new Date(t.updatedAt)
    if (d >= today) groups[0].items.push(t)
    else if (d >= yesterday) groups[1].items.push(t)
    else if (d >= lastWeek) groups[2].items.push(t)
    else groups[3].items.push(t)
  })

  return groups.filter((g) => g.items.length > 0)
}

export function AiWorkspaceSidebar({
  activeView,
  onViewChange,
  theme,
  onThemeToggle,
  collapsed,
  onCollapsedToggle,
  threads,
  activeThreadId,
  onThreadSelect,
  onNewChat,
  onDeleteThread,
  user,
}: AiWorkspaceSidebarProps) {
  const [search, setSearch] = useState("")
  const [foldersOpen, setFoldersOpen] = useState(false)
  const [hoveredThread, setHoveredThread] = useState<string | null>(null)

  const filteredThreads = search
    ? threads.filter(
        (t) =>
          t.title.toLowerCase().includes(search.toLowerCase()) ||
          t.preview.toLowerCase().includes(search.toLowerCase())
      )
    : threads

  const groups = groupThreadsByDate(filteredThreads)

  const initials = user.name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2)

  return (
    <div
      className={[
        "flex flex-col h-full border-r transition-all duration-200",
        "bg-[var(--ai-sidebar)] border-[var(--ai-sidebar-border)]",
        collapsed ? "w-14" : "w-64",
      ].join(" ")}
    >
      {/* Top header */}
      <div className="flex items-center justify-between px-3 py-3 border-b border-[var(--ai-sidebar-border)]">
        {!collapsed && (
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-md bg-primary flex items-center justify-center">
              <span className="text-primary-foreground text-xs font-bold">IW</span>
            </div>
            <span className="text-sm font-semibold text-[var(--ai-sidebar-fg)]">AI Workspace</span>
          </div>
        )}
        {collapsed && (
          <div className="w-7 h-7 rounded-md bg-primary flex items-center justify-center mx-auto">
            <span className="text-primary-foreground text-xs font-bold">IW</span>
          </div>
        )}
        {!collapsed && (
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7 text-[var(--ai-sidebar-muted)] hover:text-[var(--ai-sidebar-fg)] hover:bg-[var(--ai-sidebar-hover)]"
            onClick={onCollapsedToggle}
          >
            <PanelLeftClose className="h-4 w-4" />
          </Button>
        )}
        {collapsed && (
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7 text-[var(--ai-sidebar-muted)] hover:text-[var(--ai-sidebar-fg)] hover:bg-[var(--ai-sidebar-hover)] absolute top-3 left-1"
            onClick={onCollapsedToggle}
          >
            <PanelLeftOpen className="h-4 w-4" />
          </Button>
        )}
      </div>

      {/* New Chat */}
      <div className="px-2 pt-3 pb-1">
        <Button
          onClick={onNewChat}
          className={[
            "w-full justify-start gap-2 text-sm font-medium",
            "bg-[var(--ai-sidebar-hover)] hover:bg-[var(--ai-sidebar-active)]",
            "text-[var(--ai-sidebar-fg)] border border-[var(--ai-sidebar-border)]",
            "shadow-none",
            collapsed ? "px-0 justify-center" : "",
          ].join(" ")}
          variant="ghost"
        >
          <Plus className="h-4 w-4 shrink-0" />
          {!collapsed && <span>New Chat</span>}
        </Button>
      </div>

      {/* Search */}
      {!collapsed && (
        <div className="px-2 pb-2">
          <div className="relative">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[var(--ai-sidebar-muted)]" />
            <Input
              placeholder="Search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className={[
                "pl-8 h-8 text-xs",
                "bg-[var(--ai-sidebar-hover)] border-[var(--ai-sidebar-border)]",
                "text-[var(--ai-sidebar-fg)] placeholder:text-[var(--ai-sidebar-muted)]",
                "focus-visible:ring-1 focus-visible:ring-primary",
              ].join(" ")}
            />
          </div>
        </div>
      )}

      {/* Primary Nav */}
      <nav className="px-2 space-y-0.5">
        {NAV_ITEMS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => onViewChange(id)}
            className={[
              "w-full flex items-center gap-2.5 px-2.5 py-2 rounded-md text-sm transition-colors",
              collapsed ? "justify-center" : "",
              activeView === id
                ? "bg-[var(--ai-sidebar-active)] text-[var(--ai-sidebar-fg)] font-medium"
                : "text-[var(--ai-sidebar-muted)] hover:bg-[var(--ai-sidebar-hover)] hover:text-[var(--ai-sidebar-fg)]",
            ].join(" ")}
          >
            <Icon className="h-4 w-4 shrink-0" />
            {!collapsed && <span>{label}</span>}
          </button>
        ))}

        {/* Notes */}
        {!collapsed && (
          <button
            className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-md text-sm text-[var(--ai-sidebar-muted)] hover:bg-[var(--ai-sidebar-hover)] hover:text-[var(--ai-sidebar-fg)] transition-colors"
          >
            <FileText className="h-4 w-4 shrink-0" />
            <span>Notes</span>
          </button>
        )}

        {/* Workspace */}
        {!collapsed && (
          <button
            className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-md text-sm text-[var(--ai-sidebar-muted)] hover:bg-[var(--ai-sidebar-hover)] hover:text-[var(--ai-sidebar-fg)] transition-colors"
          >
            <Layers className="h-4 w-4 shrink-0" />
            <span>Workspace</span>
          </button>
        )}
      </nav>

      {/* Folders */}
      {!collapsed && (
        <div className="px-2 mt-2">
          <button
            onClick={() => setFoldersOpen(!foldersOpen)}
            className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-md text-xs font-semibold uppercase tracking-wider text-[var(--ai-sidebar-muted)] hover:text-[var(--ai-sidebar-fg)] transition-colors"
          >
            <span>Folders</span>
            {foldersOpen ? (
              <ChevronDown className="h-3 w-3" />
            ) : (
              <ChevronRight className="h-3 w-3" />
            )}
          </button>
          {foldersOpen && (
            <div className="mt-1 px-2 py-2 text-xs text-[var(--ai-sidebar-muted)] text-center">
              No folders yet
            </div>
          )}
        </div>
      )}

      {/* Chat History */}
      {!collapsed && (
        <div className="flex-1 overflow-y-auto px-2 mt-2 space-y-3">
          {groups.length === 0 && (
            <p className="text-xs text-[var(--ai-sidebar-muted)] text-center py-4">
              No chats yet
            </p>
          )}
          {groups.map((group) => (
            <div key={group.label}>
              <p className="px-2.5 pb-1 text-xs font-semibold uppercase tracking-wider text-[var(--ai-sidebar-muted)]">
                {group.label}
              </p>
              <div className="space-y-0.5">
                {group.items.map((thread) => (
                  <div
                    key={thread.id}
                    onMouseEnter={() => setHoveredThread(thread.id)}
                    onMouseLeave={() => setHoveredThread(null)}
                    className={[
                      "group relative flex items-center gap-1 px-2.5 py-2 rounded-md cursor-pointer transition-colors",
                      activeThreadId === thread.id
                        ? "bg-[var(--ai-sidebar-active)] text-[var(--ai-sidebar-fg)]"
                        : "text-[var(--ai-sidebar-muted)] hover:bg-[var(--ai-sidebar-hover)] hover:text-[var(--ai-sidebar-fg)]",
                    ].join(" ")}
                    onClick={() => {
                      onThreadSelect(thread.id)
                      onViewChange("chat")
                    }}
                  >
                    <span className="flex-1 text-xs truncate">{thread.title}</span>
                    {hoveredThread === thread.id && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation()
                          onDeleteThread(thread.id)
                        }}
                        className="shrink-0 p-0.5 rounded hover:text-red-400 transition-colors"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
      {collapsed && <div className="flex-1" />}

      {/* Bottom: Settings + Theme + User */}
      <div className="border-t border-[var(--ai-sidebar-border)] px-2 py-2 space-y-0.5">
        <button
          onClick={() => onViewChange("settings")}
          className={[
            "w-full flex items-center gap-2.5 px-2.5 py-2 rounded-md text-sm transition-colors",
            collapsed ? "justify-center" : "",
            activeView === "settings"
              ? "bg-[var(--ai-sidebar-active)] text-[var(--ai-sidebar-fg)]"
              : "text-[var(--ai-sidebar-muted)] hover:bg-[var(--ai-sidebar-hover)] hover:text-[var(--ai-sidebar-fg)]",
          ].join(" ")}
        >
          <Settings className="h-4 w-4 shrink-0" />
          {!collapsed && <span>Settings</span>}
        </button>

        <button
          onClick={onThemeToggle}
          className={[
            "w-full flex items-center gap-2.5 px-2.5 py-2 rounded-md text-sm transition-colors",
            collapsed ? "justify-center" : "",
            "text-[var(--ai-sidebar-muted)] hover:bg-[var(--ai-sidebar-hover)] hover:text-[var(--ai-sidebar-fg)]",
          ].join(" ")}
        >
          {theme === "dark" ? (
            <Sun className="h-4 w-4 shrink-0" />
          ) : (
            <Moon className="h-4 w-4 shrink-0" />
          )}
          {!collapsed && <span>{theme === "dark" ? "Light Mode" : "Dark Mode"}</span>}
        </button>

        {/* User */}
        <div
          className={[
            "flex items-center gap-2.5 px-2.5 py-2 rounded-md",
            collapsed ? "justify-center" : "",
          ].join(" ")}
        >
          <div className="w-7 h-7 rounded-full bg-primary flex items-center justify-center shrink-0">
            <span className="text-primary-foreground text-xs font-semibold">{initials}</span>
          </div>
          {!collapsed && (
            <div className="min-w-0">
              <p className="text-xs font-medium text-[var(--ai-sidebar-fg)] truncate">{user.name}</p>
              <p className="text-[11px] text-[var(--ai-sidebar-muted)] truncate">{user.email}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
