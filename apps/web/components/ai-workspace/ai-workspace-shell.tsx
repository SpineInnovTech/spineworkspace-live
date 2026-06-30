"use client"

import { useState, useCallback, useEffect } from "react"
import { AiWorkspaceSidebar, type WorkspaceView, type ChatThread } from "./ai-workspace-sidebar"
import { AiHomeView } from "./ai-home-view"
import { AiTwinChatView } from "./ai-twin-chat-view"
import {
  AiMemoryView,
  AiActionsView,
  AiConnectedAppsView,
  AiSettingsView,
} from "./ai-secondary-views"

interface AiWorkspaceShellProps {
  user: { name: string; email: string }
  defaultTheme?: "dark" | "light"
}

const SEED_THREADS: ChatThread[] = [
  {
    id: "t1",
    title: "Preserving Kids Art Ideas",
    updatedAt: new Date(Date.now() - 60000),
    preview: "How can I digitize and preserve my children...",
  },
  {
    id: "t2",
    title: "Q3 Enterprise Strategy",
    updatedAt: new Date(Date.now() - 3600000 * 2),
    preview: "Summarize the top risks in our enterprise pipeline",
  },
  {
    id: "t3",
    title: "Acme Corp Renewal Prep",
    updatedAt: new Date(Date.now() - 3600000 * 26),
    preview: "What are the key talking points for the renewal call?",
  },
  {
    id: "t4",
    title: "Weekly Spine Summary",
    updatedAt: new Date(Date.now() - 86400000 * 3),
    preview: "Give me a concise overview of this week",
  },
]

export function AiWorkspaceShell({ user, defaultTheme = "dark" }: AiWorkspaceShellProps) {
  const [activeView, setActiveView] = useState<WorkspaceView>("home")
  const [theme, setTheme] = useState<"dark" | "light">(defaultTheme)
  const [collapsed, setCollapsed] = useState(false)
  const [threads, setThreads] = useState<ChatThread[]>(SEED_THREADS)
  const [activeThreadId, setActiveThreadId] = useState<string | null>(null)

  // Apply dark/light class to the workspace wrapper (isolated from app theme)
  const handleNewChat = useCallback((prompt?: string) => {
    const newThread: ChatThread = {
      id: Date.now().toString(),
      title: prompt ? prompt.slice(0, 40) + (prompt.length > 40 ? "..." : "") : "New Chat",
      updatedAt: new Date(),
      preview: prompt ?? "Start of a new conversation",
    }
    setThreads((prev) => [newThread, ...prev])
    setActiveThreadId(newThread.id)
    setActiveView("chat")
  }, [])

  const handleDeleteThread = useCallback((id: string) => {
    setThreads((prev) => prev.filter((t) => t.id !== id))
    if (activeThreadId === id) {
      setActiveThreadId(null)
      setActiveView("home")
    }
  }, [activeThreadId])

  const activeThread = threads.find((t) => t.id === activeThreadId) ?? null

  return (
    <div
      data-ai-workspace
      data-theme={theme}
      className={[
        "flex h-screen w-full overflow-hidden font-sans",
        "ai-workspace-root",
        theme === "dark" ? "ai-dark" : "ai-light",
      ].join(" ")}
    >
      <AiWorkspaceSidebar
        activeView={activeView}
        onViewChange={setActiveView}
        theme={theme}
        onThemeToggle={() => setTheme((t) => (t === "dark" ? "light" : "dark"))}
        collapsed={collapsed}
        onCollapsedToggle={() => setCollapsed((c) => !c)}
        threads={threads}
        activeThreadId={activeThreadId}
        onThreadSelect={setActiveThreadId}
        onNewChat={handleNewChat}
        onDeleteThread={handleDeleteThread}
        user={user}
      />

      <main className="flex-1 flex flex-col min-w-0 bg-[var(--ai-bg)]">
        {activeView === "home" && (
          <AiHomeView
            user={user}
            recentThreads={threads}
            onNewChat={handleNewChat}
            onThreadSelect={(id) => setActiveThreadId(id)}
            onViewChange={setActiveView}
          />
        )}
        {activeView === "chat" && (
          <AiTwinChatView
            thread={activeThread}
            onUpdateThread={() => {}}
            onNewChat={handleNewChat}
            user={user}
          />
        )}
        {activeView === "memory" && <AiMemoryView />}
        {activeView === "actions" && <AiActionsView />}
        {activeView === "connected-apps" && <AiConnectedAppsView />}
        {activeView === "settings" && <AiSettingsView user={user} />}
      </main>
    </div>
  )
}
