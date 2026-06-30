"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { ArrowRight, Link2, Check } from "lucide-react"

interface App {
  id: string
  name: string
  desc: string
  category: "ai" | "crm" | "comms" | "project" | "productivity"
  logo: string
}

const APPS: App[] = [
  { id: "chatgpt", name: "ChatGPT", desc: "AI reasoning + context", category: "ai", logo: "C" },
  { id: "hubspot", name: "HubSpot", desc: "CRM, contacts, deals", category: "crm", logo: "H" },
  { id: "slack", name: "Slack", desc: "Team communications", category: "comms", logo: "S" },
  { id: "gmail", name: "Gmail", desc: "Email & threads", category: "productivity", logo: "G" },
  { id: "google-workspace", name: "Google Workspace", desc: "Docs, Drive, Calendar", category: "productivity", logo: "GW" },
  { id: "microsoft-365", name: "Microsoft 365", desc: "Teams, Outlook, SharePoint", category: "productivity", logo: "M" },
  { id: "jira", name: "Jira", desc: "Issues & sprints", category: "project", logo: "J" },
  { id: "notion", name: "Notion", desc: "Docs & knowledge base", category: "project", logo: "N" },
  { id: "github", name: "GitHub", desc: "Code & pull requests", category: "project", logo: "GH" },
]

const CATEGORY_COLORS: Record<App["category"], string> = {
  ai: "#2563eb",
  crm: "#10b981",
  comms: "#8b5cf6",
  project: "#f59e0b",
  productivity: "#3b82f6",
}

interface Props {
  connectedApps: string[]
  onComplete: (apps: string[]) => void
}

export function IWStepConnectApps({ connectedApps: initial, onComplete }: Props) {
  const [selected, setSelected] = useState<string[]>(initial)
  const [connecting, setConnecting] = useState<string | null>(null)

  const toggle = async (appId: string) => {
    if (selected.includes(appId)) {
      setSelected((prev) => prev.filter((a) => a !== appId))
      return
    }
    setConnecting(appId)
    await new Promise((r) => setTimeout(r, 700 + Math.random() * 400))
    setConnecting(null)
    setSelected((prev) => [...prev, appId])
  }

  const handleContinue = () => {
    onComplete(selected)
  }

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-8 h-8 rounded-lg bg-[#2563eb]/10 border border-[#2563eb]/20 flex items-center justify-center">
            <Link2 className="w-4 h-4 text-[#2563eb]" />
          </div>
          <span className="text-xs font-medium text-[#2563eb] uppercase tracking-wider">Connected Apps</span>
        </div>
        <h1 className="text-2xl font-semibold text-white">Connect your applications</h1>
        <p className="text-[#71717a] text-sm leading-relaxed">
          The IW Bridge will govern what these apps expose to AI and the Spine. You can always add more later.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-2">
        {APPS.map((app) => {
          const isSelected = selected.includes(app.id)
          const isConnecting = connecting === app.id
          const color = CATEGORY_COLORS[app.category]

          return (
            <button
              key={app.id}
              type="button"
              onClick={() => toggle(app.id)}
              disabled={!!connecting && !isSelected}
              className={[
                "flex items-center gap-3 p-3.5 rounded-lg border text-left transition-all",
                isSelected
                  ? "border-[#2563eb] bg-[#2563eb]/10"
                  : "border-[#27272a] bg-[#111111] hover:border-[#3f3f46]",
                connecting && connecting !== app.id ? "opacity-50 pointer-events-none" : "",
              ].join(" ")}
            >
              {/* Logo pill */}
              <div
                className="w-8 h-8 rounded-lg flex items-center justify-center text-white text-[10px] font-bold shrink-0"
                style={{ backgroundColor: color + "22", border: `1px solid ${color}44` }}
              >
                <span style={{ color }}>{app.logo}</span>
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium text-white">{app.name}</span>
                  <span
                    className="text-[10px] px-1.5 py-0.5 rounded font-medium uppercase"
                    style={{ color, background: color + "15" }}
                  >
                    {app.category}
                  </span>
                </div>
                <div className="text-xs text-[#52525b] mt-0.5">{app.desc}</div>
              </div>

              <div className="shrink-0 w-5 h-5">
                {isConnecting ? (
                  <span className="w-5 h-5 border-2 border-[#3f3f46] border-t-[#2563eb] rounded-full animate-spin block" />
                ) : isSelected ? (
                  <Check className="w-5 h-5 text-[#2563eb]" />
                ) : null}
              </div>
            </button>
          )
        })}
      </div>

      <div className="flex items-center justify-between pt-2">
        <span className="text-xs text-[#52525b]">
          {selected.length} app{selected.length !== 1 ? "s" : ""} selected
        </span>
        <Button
          onClick={handleContinue}
          className="bg-[#2563eb] hover:bg-[#1d4ed8] text-white font-medium h-10 px-5"
        >
          {selected.length === 0 ? "Skip for now" : "Continue"}
          <ArrowRight className="w-4 h-4 ml-2" />
        </Button>
      </div>
    </div>
  )
}
