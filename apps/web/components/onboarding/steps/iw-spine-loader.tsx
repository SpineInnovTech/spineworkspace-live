"use client"

import { useState, useEffect, useRef } from "react"
import { useRouter } from "next/navigation"
import { Database, Layers, Cpu, GitMerge, Zap, CheckCircle2 } from "lucide-react"

interface PipelineStage {
  id: string
  icon: React.ReactNode
  label: string
  sublabel: string
  lines: string[]
  duration: number
}

function buildStages(connectedApps: string[], orgName: string): PipelineStage[] {
  const appList = connectedApps.length > 0 ? connectedApps.join(", ") : "no apps connected yet"
  return [
    {
      id: "loader",
      icon: <Zap className="w-4 h-4" />,
      label: "Loader",
      sublabel: "Acquisition",
      lines: [
        `Initiating connector scan...`,
        `Sources: ${appList}`,
        `Fetching initial entity payloads...`,
        `Raw records queued for normalization.`,
      ],
      duration: 2800,
    },
    {
      id: "normalizer",
      icon: <GitMerge className="w-4 h-4" />,
      label: "Normalizer",
      sublabel: "Canonical Schema",
      lines: [
        "Applying canonical schema contracts...",
        "Resolving entity types: Account, Contact, Deal, Task...",
        "PII detection pass running...",
        "Identity deduplication at 0.80 confidence...",
        "Schema v1.0 validated. Records normalized.",
      ],
      duration: 3200,
    },
    {
      id: "spine",
      icon: <Database className="w-4 h-4" />,
      label: "Adaptive Spine",
      sublabel: "Truth Layer",
      lines: [
        "Opening Spine write channel...",
        "Hydrating canonical entity store...",
        `Org: ${orgName}`,
        "Entity360 foundation seeded.",
        "Spine is canonical. All records governed.",
      ],
      duration: 2600,
    },
    {
      id: "memory",
      icon: <Layers className="w-4 h-4" />,
      label: "Memory",
      sublabel: "Continuity",
      lines: [
        "Initializing personal memory scope...",
        "Timeline index created.",
        "Conversation store ready.",
        "Memory layer online.",
      ],
      duration: 1800,
    },
    {
      id: "workbench",
      icon: <Cpu className="w-4 h-4" />,
      label: "Workbench",
      sublabel: "Projection",
      lines: [
        "Building Workbench projections...",
        "Customer view ready.",
        "Projects & Tasks indexed.",
        "Dashboard loading...",
        "Your workspace is ready.",
      ],
      duration: 2000,
    },
  ]
}

interface StageState {
  status: "waiting" | "running" | "done"
  visibleLines: string[]
}

interface Props {
  connectedApps: string[]
  org: { name: string; slug: string; role: string }
}

export function IWSpineLoader({ connectedApps, org }: Props) {
  const router = useRouter()
  const stages = buildStages(connectedApps, org.name || "your organization")
  const [stageStates, setStageStates] = useState<StageState[]>(
    stages.map(() => ({ status: "waiting", visibleLines: [] }))
  )
  const [allDone, setAllDone] = useState(false)
  const [redirecting, setRedirecting] = useState(false)
  const activeRef = useRef(false)

  useEffect(() => {
    if (activeRef.current) return
    activeRef.current = true

    const run = async () => {
      for (let si = 0; si < stages.slice(0, -1).length + 1; si++) {
        const stage = stages[si]
        // Mark running
        setStageStates((prev) => {
          const next = [...prev]
          next[si] = { ...next[si], status: "running" }
          return next
        })

        const lineDelay = Math.floor(stage.duration / (stage.lines.length + 1))
        for (let li = 0; li < stage.lines.length; li++) {
          await new Promise((r) => setTimeout(r, lineDelay))
          setStageStates((prev) => {
            const next = [...prev]
            next[si] = {
              ...next[si],
              visibleLines: [...next[si].visibleLines, stage.lines[li]],
            }
            return next
          })
        }

        await new Promise((r) => setTimeout(r, lineDelay))
        setStageStates((prev) => {
          const next = [...prev]
          next[si] = { ...next[si], status: "done" }
          return next
        })
      }
      setAllDone(true)
    }

    run()
  }, [])

  useEffect(() => {
    if (!allDone) return
    const t = setTimeout(() => {
      setRedirecting(true)
      setTimeout(() => {
        router.push("/personal/home")
      }, 800)
    }, 1200)
    return () => clearTimeout(t)
  }, [allDone, router])

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-8 h-8 rounded-lg bg-[#2563eb]/10 border border-[#2563eb]/20 flex items-center justify-center">
            <Database className="w-4 h-4 text-[#2563eb]" />
          </div>
          <span className="text-xs font-medium text-[#2563eb] uppercase tracking-wider">Spine Initialization</span>
        </div>
        <h1 className="text-2xl font-semibold text-white">Hydrating your workspace</h1>
        <p className="text-[#71717a] text-sm leading-relaxed">
          Loader, Normalizer, Spine, Memory — each stage brings your canonical workspace to life.
        </p>
      </div>

      {/* Pipeline stages */}
      <div className="space-y-3">
        {stages.map((stage, si) => {
          const s = stageStates[si]
          const isDone = s.status === "done"
          const isRunning = s.status === "running"
          const isWaiting = s.status === "waiting"

          return (
            <div
              key={stage.id}
              className={[
                "rounded-lg border overflow-hidden transition-all",
                isDone
                  ? "border-[#10b981]/20 bg-[#10b981]/5"
                  : isRunning
                  ? "border-[#2563eb]/30 bg-[#2563eb]/5"
                  : "border-[#1a1a1a] bg-[#0d0d0d]",
              ].join(" ")}
            >
              {/* Stage header */}
              <div className="flex items-center gap-3 px-4 py-3">
                <div
                  className={[
                    "w-7 h-7 rounded-md flex items-center justify-center shrink-0 transition-all",
                    isDone
                      ? "bg-[#10b981]/20 text-[#10b981]"
                      : isRunning
                      ? "bg-[#2563eb]/20 text-[#2563eb]"
                      : "bg-[#1a1a1a] text-[#27272a]",
                  ].join(" ")}
                >
                  {isDone ? <CheckCircle2 className="w-4 h-4" /> : stage.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span
                      className={[
                        "text-sm font-semibold",
                        isDone ? "text-white" : isRunning ? "text-white" : "text-[#3f3f46]",
                      ].join(" ")}
                    >
                      {stage.label}
                    </span>
                    <span
                      className={[
                        "text-xs",
                        isDone ? "text-[#10b981]/60" : isRunning ? "text-[#2563eb]/60" : "text-[#27272a]",
                      ].join(" ")}
                    >
                      {stage.sublabel}
                    </span>
                  </div>
                </div>
                <div className="shrink-0">
                  {isRunning && (
                    <span className="w-4 h-4 border-2 border-[#3f3f46] border-t-[#2563eb] rounded-full animate-spin block" />
                  )}
                  {isDone && <CheckCircle2 className="w-4 h-4 text-[#10b981]" />}
                </div>
              </div>

              {/* Live output lines */}
              {(isRunning || isDone) && s.visibleLines.length > 0 && (
                <div className="px-4 pb-3 space-y-1 font-mono">
                  {s.visibleLines.map((line, li) => (
                    <div key={li} className="text-xs text-[#52525b] flex items-start gap-2">
                      <span className={isDone ? "text-[#10b981]/50" : "text-[#2563eb]/50"}>›</span>
                      <span>{line}</span>
                    </div>
                  ))}
                  {isRunning && (
                    <div className="text-xs text-[#2563eb]/50 flex items-center gap-1 mt-1">
                      <span className="animate-pulse">▌</span>
                    </div>
                  )}
                </div>
              )}
            </div>
          )
        })}
      </div>

      {/* Final ready state */}
      {allDone && (
        <div
          className={[
            "flex items-center gap-3 p-4 rounded-lg border transition-all",
            redirecting
              ? "border-[#10b981]/40 bg-[#10b981]/10"
              : "border-[#10b981]/20 bg-[#10b981]/5",
          ].join(" ")}
        >
          <CheckCircle2 className="w-5 h-5 text-[#10b981] shrink-0" />
          <div>
            <div className="text-sm font-semibold text-white">
              {redirecting ? "Opening your Workbench..." : "Workspace ready"}
            </div>
            <div className="text-xs text-[#10b981]/70 mt-0.5">
              Spine is hydrated. Memory initialized. Projecting to Workbench.
            </div>
          </div>
          {redirecting && (
            <span className="ml-auto w-4 h-4 border-2 border-[#10b981]/30 border-t-[#10b981] rounded-full animate-spin shrink-0" />
          )}
        </div>
      )}
    </div>
  )
}
