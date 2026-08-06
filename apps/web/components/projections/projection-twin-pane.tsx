"use client"

import { useState } from "react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { Check, ChevronRight, Edit2, Link2, Sparkles, ThumbsDown, X, AlertCircle } from "lucide-react"
import type { ProjectionKind } from "@/lib/projections"
import type { SelectedEntity } from "@/components/projections/projection-shell"
import { useMemoryRead, useMemoryPropose } from "@/lib/mcp-pool/hooks"

// ─── Entity context injected by specialized workbenches ──────────────────────
// Generic workbenches leave this undefined — the Twin pane falls back to
// its default view-scoped reasoning.

export interface TwinEntityContext {
  /** One-line summary of why the selected item matters right now. */
  situation: string
  /** Pre-drafted reply or document text the Twin proposes (optional). */
  draftContent?: string
  /** Label for the primary action button. */
  proposedActionLabel: string
  /** Descriptive sentence of what the action does. */
  proposedActionDetail: string
  /** 0–100 confidence score. */
  confidence: number
  /** Related records to surface as quick links. */
  linkedContext?: { id: string; name: string; type: string }[]
}

interface ProjectionTwinPaneProps {
  entity: string
  projection: ProjectionKind
  selected?: SelectedEntity | null
  /** Optional rich context injected by specialized workbenches. */
  entityContext?: TwinEntityContext | null
  onClose: () => void
}

export function ProjectionTwinPane({
  entity,
  projection,
  selected,
  entityContext,
  onClose,
}: ProjectionTwinPaneProps) {
  const [actionState, setActionState] = useState<"idle" | "accepted" | "dismissed">("idle")
  const subject = selected?.title ?? `Current ${entity.replaceAll("_", " ")} view`

  // Read user-scoped memory from MCP Pool for Twin context
  const { data: userMemory } = useMemoryRead(
    { scope: 'user', category: 'twin_context' },
    { revalidate: false }
  )

  // Hook for proposing actions back through governance
  const { propose: proposeAction } = useMemoryPropose()

  // Decide whether to render rich context (from workbench) or generic fallback
  const ctx = entityContext
  
  // Handle action acceptance through governance gate
  const handleAcceptAction = async () => {
    try {
      if (ctx) {
        await proposeAction({
          scope: 'user',
          category: 'action_accepted',
          data: {
            action: ctx.proposedActionLabel,
            entity: selected?.id,
            entityType: selected?.type,
            confidence: ctx.confidence,
            timestamp: new Date().toISOString(),
          },
          reasoning: `User accepted Twin proposal: ${ctx.proposedActionLabel}`,
          confidence: Math.min(ctx.confidence / 100, 1),
        })
      }
      setActionState("accepted")
    } catch (error) {
      console.error("[v0] Error accepting action:", error)
    }
  }

  return (
    <aside className="hidden w-[280px] flex-shrink-0 overflow-y-auto border-l border-border bg-card/70 lg:block">
      {/* Header */}
      <div className="sticky top-0 flex items-center justify-between border-b border-border bg-card px-4 py-3">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <Sparkles className="h-3.5 w-3.5" />
          </div>
          <div>
            <p className="text-sm font-semibold">Twin</p>
            <p className="text-[11px] text-muted-foreground">Context projected from Spine</p>
          </div>
        </div>
        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={onClose} aria-label="Close Twin panel">
          <X className="h-3.5 w-3.5" />
        </Button>
      </div>

      <div className="flex flex-col gap-5 p-4">
        {/* In focus */}
        <section>
          <div className="mb-2 flex items-center justify-between">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">In focus</p>
            <Badge variant="outline" className="text-[10px] capitalize">{projection}</Badge>
          </div>
          <div className="rounded-lg border border-border bg-background p-3">
            <p className="text-sm font-semibold">{subject}</p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              {selected?.subtitle ?? `Showing the information and actions relevant to this ${entity.replaceAll("_", " ")}.`}
            </p>
            {selected && (
              <div className="mt-2 flex items-center gap-1 text-xs font-medium text-primary">
                <Link2 className="h-3 w-3" />
                {selected.type} · {selected.id}
              </div>
            )}
          </div>
        </section>

        {/* Situation */}
        <section>
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
            {ctx ? "Why this matters now" : "View context"}
          </p>
          <p className="text-sm leading-relaxed text-foreground/85">
            {ctx
              ? ctx.situation
              : "Two linked records changed since your last visit. One decision is waiting on your input and the nearest milestone is this week."}
          </p>
        </section>

        <Separator />

        {/* Linked context */}
        <section>
          <div className="mb-2 flex items-center justify-between">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Linked context</p>
            <span className="text-[10px] text-muted-foreground">
              {ctx?.linkedContext ? `${ctx.linkedContext.length} records` : "4 records"}
            </span>
          </div>
          <div className="flex flex-col gap-1">
            {(
              ctx?.linkedContext ?? [
                { id: "r1", name: "Q3 operating plan", type: "Document" },
                { id: "r2", name: "Customer signal summary", type: "Report" },
                { id: "r3", name: "Open decision · D-104", type: "Decision" },
                { id: "r4", name: "Revenue forecast", type: "Report" },
              ]
            ).map((record) => (
              <button
                key={record.id}
                className="flex items-center justify-between rounded-md px-2 py-2 text-left text-sm hover:bg-muted"
              >
                <span className="truncate">{record.name}</span>
                <div className="flex items-center gap-1.5 flex-shrink-0">
                  <Badge variant="outline" className="text-[10px]">{record.type}</Badge>
                  <ChevronRight className="h-3.5 w-3.5 text-muted-foreground" />
                </div>
              </button>
            ))}
          </div>
        </section>

        <Separator />

        {/* Proposed next action */}
        <section>
          <div className="mb-2 flex items-center justify-between">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Proposed next action</p>
            {ctx && (
              <span className="text-[10px] text-primary/80">{ctx.confidence}% confident</span>
            )}
          </div>
          <div className="rounded-lg border border-primary/25 bg-primary/5 p-3">
            <p className="text-sm font-semibold">
              {ctx ? ctx.proposedActionLabel : "Review and unblock the open decision"}
            </p>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
              {ctx
                ? ctx.proposedActionDetail
                : "Twin connected the latest meeting note, pipeline movement, and owner availability to prepare this action."}
            </p>

            {actionState === "accepted" && (
              <div className="mt-3 flex items-center justify-center gap-1.5 rounded-md bg-emerald-500/10 px-3 py-2 text-xs font-medium text-emerald-400">
                <Check className="h-3.5 w-3.5" /> Action accepted
              </div>
            )}
            {actionState === "dismissed" && (
              <div className="mt-3 flex items-center justify-center gap-1.5 rounded-md bg-muted px-3 py-2 text-xs font-medium text-muted-foreground">
                Dismissed — Twin will learn from this
              </div>
            )}
            {actionState === "idle" && (
              <div className="mt-3 flex gap-2">
                <Button size="sm" className="flex-1 gap-1.5" onClick={handleAcceptAction}>
                  <Check className="h-3.5 w-3.5" />
                  Accept
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="gap-1"
                  onClick={() => {}}
                  title="Edit proposed action"
                >
                  <Edit2 className="h-3.5 w-3.5" />
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  className="gap-1 text-muted-foreground"
                  onClick={() => setActionState("dismissed")}
                  title="Dismiss"
                >
                  <ThumbsDown className="h-3.5 w-3.5" />
                </Button>
              </div>
            )}
          </div>
        </section>

        {/* Draft content preview (optional — shown when workbench provides one) */}
        {ctx?.draftContent && (
          <>
            <Separator />
            <section>
              <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Draft content</p>
              <div className="rounded-lg border border-border bg-background p-3">
                <p className="whitespace-pre-line text-xs leading-relaxed text-foreground/80 line-clamp-6">
                  {ctx.draftContent}
                </p>
              </div>
            </section>
          </>
        )}
      </div>
    </aside>
  )
}
