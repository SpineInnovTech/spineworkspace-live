"use client"

/**
 * TwinWorkbench
 *
 * Full-screen slide-over panel for the IntegrateWise Twin Workbench.
 * Covers all 12 departments × 11 industries.
 *
 * Each department gets its own capability surface (capabilities vary by dept).
 * Industry context filters which data models, benchmarks, and connectors apply.
 *
 * Architecture: this component is a projection-independent surface.
 * It is invoked from any application projection's shell via the TwinWorkbenchTrigger.
 * It speaks to the backend via lib/shared/services independently.
 */

import { useState } from "react"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"
import { cn } from "@/lib/utils"
import {
  TrendingUp,
  Megaphone,
  HeartHandshake,
  Layers,
  Code2,
  Settings2,
  DollarSign,
  Users,
  Scale,
  BarChart3,
  Handshake,
  Crown,
  MessageSquare,
  Brain,
  Zap,
  GitBranch,
  Eye,
  Database,
  Bot,
  ChevronRight,
  Sparkles,
  ArrowRight,
} from "lucide-react"
import type { Department, Industry } from "@/lib/shared/types"
import { DEPARTMENTS, INDUSTRIES } from "@/lib/shared/types"

// ─── Department icon map ───────────────────────────────────────────────────────

const DEPT_ICONS: Record<Department, React.ElementType> = {
  SALES: TrendingUp,
  MARKETING: Megaphone,
  CUSTOMER_SUCCESS: HeartHandshake,
  PRODUCT: Layers,
  ENGINEERING: Code2,
  OPERATIONS: Settings2,
  FINANCE: DollarSign,
  HR: Users,
  LEGAL: Scale,
  DATA: BarChart3,
  PARTNERSHIPS: Handshake,
  EXECUTIVE: Crown,
}

// ─── Capability groups (same across all departments, depth varies) ────────────

interface Capability {
  id: string
  label: string
  description: string
  status: "available" | "beta" | "coming_soon"
}

interface CapabilityGroup {
  id: string
  label: string
  icon: React.ElementType
  capabilities: Capability[]
}

function buildCapabilities(dept: Department, industry: Industry): CapabilityGroup[] {
  const deptLabel = DEPARTMENTS[dept].label
  const industryLabel = INDUSTRIES[industry].label

  return [
    {
      id: "chat",
      label: "AI Chat",
      icon: MessageSquare,
      capabilities: [
        { id: "dept-assistant", label: `${deptLabel} Assistant`, description: `Contextual AI tuned for ${deptLabel} workflows`, status: "available" },
        { id: "industry-context", label: `${industryLabel} Context`, description: `Benchmarks, terminology and norms for ${industryLabel}`, status: "available" },
        { id: "cross-dept", label: "Cross-dept queries", description: "Ask questions that span multiple departments", status: "available" },
        { id: "doc-qa", label: "Document Q&A", description: "Ask questions on uploaded contracts, reports, policies", status: "beta" },
      ],
    },
    {
      id: "memory",
      label: "Memory",
      icon: Brain,
      capabilities: [
        { id: "entity-memory", label: "Entity memory", description: "Persisted facts about accounts, people, deals", status: "available" },
        { id: "decision-log", label: "Decision log", description: "Records of strategic decisions and their rationale", status: "available" },
        { id: "context-window", label: "Context window", description: "Manage what context gets sent to the AI", status: "beta" },
      ],
    },
    {
      id: "agents",
      label: "Agents",
      icon: Bot,
      capabilities: [
        { id: "sync-agent", label: "Sync agent", description: "Keeps connectors in sync on a schedule", status: "available" },
        { id: "alert-agent", label: "Alert agent", description: `Monitors ${deptLabel} KPIs and fires alerts`, status: "available" },
        { id: "research-agent", label: "Research agent", description: `Deep research on ${industryLabel} trends and competitors`, status: "beta" },
        { id: "workflow-agent", label: "Workflow agent", description: "Orchestrates multi-step automations end-to-end", status: "coming_soon" },
      ],
    },
    {
      id: "skills",
      label: "Skills",
      icon: Zap,
      capabilities: [
        { id: "dept-skills", label: `${deptLabel} skills`, description: `Pre-built capability modules for ${deptLabel}`, status: "available" },
        { id: "custom-skills", label: "Custom skills", description: "Build and publish your own reusable skills", status: "beta" },
        { id: "skill-marketplace", label: "Skill marketplace", description: "Browse community skills for your team", status: "coming_soon" },
      ],
    },
    {
      id: "workflows",
      label: "Workflows",
      icon: GitBranch,
      capabilities: [
        { id: "trigger-builder", label: "Trigger builder", description: "Define when and how automations fire", status: "available" },
        { id: "action-library", label: "Action library", description: "Pre-built actions across all connected integrations", status: "available" },
        { id: "approval-flows", label: "Approval flows", description: "Human-in-the-loop decision gates", status: "beta" },
      ],
    },
    {
      id: "models",
      label: "Models",
      icon: Database,
      capabilities: [
        { id: "byom", label: "BYOM", description: "Bring your own model (OpenAI, Anthropic, Groq, local)", status: "available" },
        { id: "model-router", label: "Model router", description: "Route requests to the best model per task type", status: "beta" },
        { id: "fine-tune", label: "Fine-tuning", description: `Fine-tune a model on your ${deptLabel} data`, status: "coming_soon" },
      ],
    },
    {
      id: "observability",
      label: "Observability",
      icon: Eye,
      capabilities: [
        { id: "trace-log", label: "Trace log", description: "Full trace of every AI call and tool execution", status: "available" },
        { id: "cost-tracker", label: "Cost tracker", description: "Token costs per department, user and workflow", status: "available" },
        { id: "quality-scores", label: "Quality scores", description: "Ground-truth evaluations of AI output quality", status: "beta" },
      ],
    },
  ]
}

// ─── Status badge ─────────────────────────────────────────────────────────────

function StatusBadge({ status }: { status: Capability["status"] }) {
  if (status === "available") return null
  return (
    <Badge
      variant="outline"
      className={cn(
        "text-[10px] font-medium px-1.5 py-0",
        status === "beta" && "border-amber-300 text-amber-700 bg-amber-50",
        status === "coming_soon" && "border-muted text-muted-foreground"
      )}
    >
      {status === "beta" ? "Beta" : "Soon"}
    </Badge>
  )
}

// ─── Main component ───────────────────────────────────────────────────────────

interface TwinWorkbenchProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  defaultDepartment?: Department
  defaultIndustry?: Industry
}

export function TwinWorkbench({
  open,
  onOpenChange,
  defaultDepartment = "OPERATIONS",
  defaultIndustry = "SAAS",
}: TwinWorkbenchProps) {
  const [activeDept, setActiveDept] = useState<Department>(defaultDepartment)
  const [activeIndustry, setActiveIndustry] = useState<Industry>(defaultIndustry)
  const [activeGroup, setActiveGroup] = useState<string>("chat")

  const deptInfo = DEPARTMENTS[activeDept]
  const groups = buildCapabilities(activeDept, activeIndustry)
  const currentGroup = groups.find((g) => g.id === activeGroup) ?? groups[0]
  const DeptIcon = DEPT_ICONS[activeDept]

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className="w-full sm:max-w-3xl p-0 flex flex-col"
        style={{ "--tw-bg-opacity": "1" } as React.CSSProperties}
      >
        {/* Header */}
        <SheetHeader className="px-6 py-4 border-b border-border flex-shrink-0">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div
                className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
                style={{ backgroundColor: `color-mix(in oklch, ${deptInfo.color} 15%, transparent)` }}
              >
                <DeptIcon className="w-4 h-4" style={{ color: deptInfo.color }} />
              </div>
              <div>
                <SheetTitle className="text-base font-semibold leading-tight">
                  Twin Workbench
                </SheetTitle>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {deptInfo.label} · {INDUSTRIES[activeIndustry].label}
                </p>
              </div>
            </div>

            {/* Industry selector */}
            <Select value={activeIndustry} onValueChange={(v) => setActiveIndustry(v as Industry)}>
              <SelectTrigger className="w-40 h-8 text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {(Object.keys(INDUSTRIES) as Industry[]).map((ind) => (
                  <SelectItem key={ind} value={ind} className="text-xs">
                    {INDUSTRIES[ind].label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </SheetHeader>

        <div className="flex flex-1 overflow-hidden">
          {/* Left: Department tabs (12) */}
          <div className="w-44 flex-shrink-0 border-r border-border flex flex-col">
            <div className="px-3 py-2.5 border-b border-border">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                Department
              </p>
            </div>
            <ScrollArea className="flex-1">
              <div className="py-1">
                {(Object.keys(DEPARTMENTS) as Department[]).map((dept) => {
                  const Icon = DEPT_ICONS[dept]
                  const info = DEPARTMENTS[dept]
                  const isActive = dept === activeDept
                  return (
                    <button
                      key={dept}
                      onClick={() => setActiveDept(dept)}
                      className={cn(
                        "w-full flex items-center gap-2.5 px-3 py-2 text-left text-xs transition-colors",
                        isActive
                          ? "bg-primary/8 text-primary font-medium"
                          : "text-muted-foreground hover:text-foreground hover:bg-muted/60"
                      )}
                    >
                      <Icon
                        className="w-3.5 h-3.5 flex-shrink-0"
                        style={{ color: isActive ? info.color : undefined }}
                      />
                      <span className="truncate">{info.label}</span>
                    </button>
                  )
                })}
              </div>
            </ScrollArea>
          </div>

          {/* Center: Capability groups */}
          <div className="w-36 flex-shrink-0 border-r border-border flex flex-col">
            <div className="px-3 py-2.5 border-b border-border">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                Capability
              </p>
            </div>
            <ScrollArea className="flex-1">
              <div className="py-1">
                {groups.map((group) => {
                  const Icon = group.icon
                  const isActive = group.id === activeGroup
                  return (
                    <button
                      key={group.id}
                      onClick={() => setActiveGroup(group.id)}
                      className={cn(
                        "w-full flex items-center gap-2 px-3 py-2 text-left text-xs transition-colors",
                        isActive
                          ? "bg-primary/8 text-primary font-medium"
                          : "text-muted-foreground hover:text-foreground hover:bg-muted/60"
                      )}
                    >
                      <Icon className="w-3.5 h-3.5 flex-shrink-0" />
                      <span className="truncate">{group.label}</span>
                    </button>
                  )
                })}
              </div>
            </ScrollArea>
          </div>

          {/* Right: Capability detail */}
          <div className="flex-1 flex flex-col overflow-hidden">
            <div className="px-5 py-3 border-b border-border flex items-center gap-2 flex-shrink-0">
              {currentGroup && (
                <>
                  <currentGroup.icon className="w-4 h-4 text-muted-foreground" />
                  <span className="text-sm font-medium">{currentGroup.label}</span>
                  <Separator orientation="vertical" className="h-4" />
                  <span className="text-xs text-muted-foreground">
                    {deptInfo.label} · {INDUSTRIES[activeIndustry].label}
                  </span>
                </>
              )}
            </div>
            <ScrollArea className="flex-1">
              <div className="p-5 space-y-3">
                {currentGroup?.capabilities.map((cap) => (
                  <div
                    key={cap.id}
                    className={cn(
                      "rounded-lg border border-border p-4 transition-colors",
                      cap.status === "coming_soon"
                        ? "opacity-50 cursor-not-allowed"
                        : "hover:border-primary/30 cursor-pointer hover:bg-primary/4"
                    )}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-sm font-medium text-foreground">{cap.label}</span>
                          <StatusBadge status={cap.status} />
                        </div>
                        <p className="text-xs text-muted-foreground leading-relaxed">
                          {cap.description}
                        </p>
                      </div>
                      {cap.status !== "coming_soon" && (
                        <ChevronRight className="w-4 h-4 text-muted-foreground flex-shrink-0 mt-0.5" />
                      )}
                    </div>
                  </div>
                ))}

                <Separator className="my-4" />

                {/* Department × Industry matrix context */}
                <div className="rounded-lg bg-muted/40 border border-border p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Sparkles className="w-3.5 h-3.5 text-primary" />
                    <span className="text-xs font-medium text-foreground">Active context</span>
                  </div>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    All capabilities are tuned for{" "}
                    <strong className="text-foreground">{deptInfo.label}</strong> in{" "}
                    <strong className="text-foreground">{INDUSTRIES[activeIndustry].label}</strong>.
                    Switch department or industry above to re-contextualize.
                  </p>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="mt-3 h-7 text-xs text-primary hover:text-primary hover:bg-primary/8 px-2"
                  >
                    Open in full workbench
                    <ArrowRight className="w-3 h-3 ml-1" />
                  </Button>
                </div>
              </div>
            </ScrollArea>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  )
}
