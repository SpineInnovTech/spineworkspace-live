"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { ArrowRight, GitBranch, CheckCircle2, Lock, Cpu } from "lucide-react"

interface BridgeStage {
  id: string
  label: string
  detail: string
  duration: number
}

const STAGES: BridgeStage[] = [
  { id: "session", label: "Session established", detail: "Stack Auth token resolved", duration: 600 },
  { id: "identity", label: "Identity resolved", detail: "User → Org → Team → Role → Policies", duration: 900 },
  { id: "apps", label: "Application scope determined", detail: "Allowed connectors enumerated", duration: 700 },
  { id: "context", label: "Context window constructed", detail: "Memory scope + role context packaged", duration: 800 },
  { id: "broker", label: "Bridge ready", detail: "IW Bridge is the sole ingress to the Spine", duration: 500 },
]

interface Props {
  user: { name: string; email: string }
  org: { name: string; slug: string; role: string }
  connectedApps: string[]
  onComplete: () => void
}

export function IWBridgeScreen({ user, org, connectedApps, onComplete }: Props) {
  const [currentStage, setCurrentStage] = useState(-1)
  const [completedStages, setCompletedStages] = useState<string[]>([])
  const [done, setDone] = useState(false)

  useEffect(() => {
    let cancelled = false

    const run = async () => {
      await new Promise((r) => setTimeout(r, 400))
      for (let i = 0; i < STAGES.length; i++) {
        if (cancelled) return
        setCurrentStage(i)
        await new Promise((r) => setTimeout(r, STAGES[i].duration))
        if (cancelled) return
        setCompletedStages((prev) => [...prev, STAGES[i].id])
      }
      if (!cancelled) {
        setCurrentStage(-1)
        setDone(true)
      }
    }

    run()
    return () => { cancelled = true }
  }, [])

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-8 h-8 rounded-lg bg-[#2563eb]/10 border border-[#2563eb]/20 flex items-center justify-center">
            <GitBranch className="w-4 h-4 text-[#2563eb]" />
          </div>
          <span className="text-xs font-medium text-[#2563eb] uppercase tracking-wider">IW Bridge</span>
        </div>
        <h1 className="text-2xl font-semibold text-white">Establishing trust layer</h1>
        <p className="text-[#71717a] text-sm leading-relaxed">
          The IW Bridge is the only surface that can speak to both AI and the Spine. It is resolving your identity, role, and allowed applications now.
        </p>
      </div>

      {/* Identity summary */}
      <div className="p-4 rounded-lg bg-[#111111] border border-[#1a1a1a] space-y-3">
        <div className="text-xs text-[#52525b] uppercase tracking-wider mb-2">Session Context</div>
        <div className="grid grid-cols-2 gap-x-6 gap-y-2 text-sm">
          <div>
            <span className="text-[#52525b]">User</span>
            <div className="text-white font-medium mt-0.5">{user.name || "—"}</div>
          </div>
          <div>
            <span className="text-[#52525b]">Org</span>
            <div className="text-white font-medium mt-0.5">{org.name || "—"}</div>
          </div>
          <div>
            <span className="text-[#52525b]">Role</span>
            <div className="text-white font-medium mt-0.5 capitalize">{org.role}</div>
          </div>
          <div>
            <span className="text-[#52525b]">Apps</span>
            <div className="text-white font-medium mt-0.5">
              {connectedApps.length} connected
            </div>
          </div>
        </div>
      </div>

      {/* Bridge stages */}
      <div className="space-y-2">
        {STAGES.map((stage, i) => {
          const isDone = completedStages.includes(stage.id)
          const isActive = currentStage === i

          return (
            <div
              key={stage.id}
              className={[
                "flex items-start gap-3 p-3 rounded-lg transition-all",
                isDone ? "bg-[#10b981]/5 border border-[#10b981]/15" : isActive ? "bg-[#2563eb]/5 border border-[#2563eb]/20" : "border border-transparent",
              ].join(" ")}
            >
              <div className="mt-0.5 shrink-0">
                {isDone ? (
                  <CheckCircle2 className="w-4 h-4 text-[#10b981]" />
                ) : isActive ? (
                  <span className="w-4 h-4 border-2 border-[#3f3f46] border-t-[#2563eb] rounded-full animate-spin block" />
                ) : (
                  <div className="w-4 h-4 rounded-full border border-[#27272a]" />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className={["text-sm font-medium", isDone ? "text-white" : isActive ? "text-white" : "text-[#3f3f46]"].join(" ")}>
                  {stage.label}
                </div>
                <div className={["text-xs mt-0.5", isDone ? "text-[#10b981]/70" : isActive ? "text-[#2563eb]/70" : "text-[#27272a]"].join(" ")}>
                  {stage.detail}
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {done && (
        <div className="space-y-4">
          <div className="flex items-center gap-3 p-3 rounded-lg bg-[#10b981]/10 border border-[#10b981]/20">
            <Lock className="w-4 h-4 text-[#10b981] shrink-0" />
            <div>
              <div className="text-sm font-medium text-white">Bridge ready</div>
              <div className="text-xs text-[#10b981]/80 mt-0.5">
                All AI interactions and connector data will route through this governed layer
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 p-3 rounded-lg bg-[#111111] border border-[#1a1a1a]">
            <Cpu className="w-4 h-4 text-[#52525b] shrink-0" />
            <div className="text-xs text-[#52525b]">
              <span className="text-[#71717a]">Doctrine: </span>
              ChatGPT will never hydrate the Spine directly — all data flows through the Bridge.
            </div>
          </div>

          <Button
            onClick={onComplete}
            className="w-full h-11 bg-[#2563eb] hover:bg-[#1d4ed8] text-white font-medium"
          >
            Initialize Spine
            <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        </div>
      )}
    </div>
  )
}
