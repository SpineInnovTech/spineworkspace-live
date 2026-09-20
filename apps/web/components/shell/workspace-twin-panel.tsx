"use client";

// Workspace Twin Panel — the contextual right panel that surfaces Twin
// observations, recommendations, and signals inside the canonical shell.
// Reads from the TwinContext (twinState, placement, surface) and the
// projection profile via useDepartment.
//
// The Twin is silent by default (interactionPolicy.twinState === "silent").
// When twinState === "material_signal", the panel renders a contextual
// surface with evidence, signals, and Twin recommendations for the active
// surface.
//
// This panel does NOT execute actions — it surfaces observations. Actions
// flow through the OODA bar (workspace-ooda-bar.tsx) and the per-view
// ContextActionSlot, governed by the Capability Resolver.

import {
  Sparkles,
  ChevronRight,
  X,
  Minus,
  Plus,
  Activity,
  AlertTriangle,
  Lightbulb,
} from "lucide-react";
import { useTwin } from "@/lib/twin-context";
import { useDepartment } from "@/components/providers/department-provider";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { TWIN_CONTEXT_EVENT } from "@/lib/twin-handoff";
import { useEffect, useState } from "react";

interface TwinObservation {
  id: string;
  kind: "signal" | "recommendation" | "evidence";
  label: string;
  detail: string;
  confidence: number;
}

const SURFACE_OBSERVATIONS: Record<string, TwinObservation[]> = {
  home: [
    {
      id: "obs-home-1",
      kind: "signal",
      label: "Pipeline gap: $380k",
      detail:
        "Q3 target at risk — 3 deals need attention. Bravo Industries is the most recoverable.",
      confidence: 82,
    },
    {
      id: "obs-home-2",
      kind: "recommendation",
      label: "Schedule exec review",
      detail: "Bravo, Delta, and Summit deals need exec alignment before Friday board prep.",
      confidence: 78,
    },
    {
      id: "obs-home-3",
      kind: "evidence",
      label: "CloudMatrix churn pattern",
      detail: "Usage down 34% matches 3 of last 5 churned accounts at this stage.",
      confidence: 88,
    },
  ],
  inbox: [
    {
      id: "obs-inbox-1",
      kind: "signal",
      label: "Acme renewal at risk",
      detail: "SLA sign-off pending, 8 days since last contact — close to churn threshold.",
      confidence: 91,
    },
    {
      id: "obs-inbox-2",
      kind: "recommendation",
      label: "Draft reply ready",
      detail: "Twin prepared a reply confirming $480k/yr 3-year structure for Sarah Kimura.",
      confidence: 91,
    },
  ],
};

const KIND_META: Record<
  TwinObservation["kind"],
  { icon: typeof Activity; label: string; color: string }
> = {
  signal: { icon: AlertTriangle, label: "Signal", color: "text-amber-400" },
  recommendation: { icon: Lightbulb, label: "Recommendation", color: "text-primary" },
  evidence: { icon: Activity, label: "Evidence", color: "text-blue-400" },
};

export function WorkspaceTwinPanel({ className }: { className?: string }) {
  const twin = useTwin();
  const { department } = useDepartment();

  // Listen for twin-context events from the AI Workbench handoff
  const [handoffContext, setHandoffContext] = useState<Record<string, unknown> | null>(null);
  useEffect(() => {
    if (typeof window === "undefined") return;
    const handler = (event: Event) => {
      const detail = (event as CustomEvent).detail as Record<string, unknown>;
      setHandoffContext(detail);
    };
    window.addEventListener(TWIN_CONTEXT_EVENT, handler);
    return () => window.removeEventListener(TWIN_CONTEXT_EVENT, handler);
  }, []);

  if (twin.twinState === "silent") return null;
  if (!twin.active) return null;

  const surface = twin.surface ?? "home";
  const observations = SURFACE_OBSERVATIONS[surface] ?? SURFACE_OBSERVATIONS.home;

  return (
    <aside
      data-testid="workspace-twin-panel"
      className={cn(
        "flex flex-col border-l border-border bg-card/60 backdrop-blur-sm",
        twin.minimized ? "w-12" : "w-80",
        className
      )}
      aria-label="Twin contextual panel"
    >
      {/* Header */}
      <div className="flex items-center justify-between border-b border-border px-3 py-2">
        {!twin.minimized && (
          <div className="flex items-center gap-2">
            <div className="flex h-6 w-6 items-center justify-center rounded bg-primary/20">
              <Sparkles className="h-3.5 w-3.5 text-primary" />
            </div>
            <div className="flex flex-col">
              <span className="text-xs font-semibold text-foreground">Twin</span>
              <span className="text-[10px] text-muted-foreground">
                {twin.twinState === "material_signal" ? "Active" : "Silent"} ·{" "}
                {department?.name ?? "—"}
              </span>
            </div>
          </div>
        )}
        <div className="flex items-center gap-0.5">
          <Button
            variant="ghost"
            size="icon"
            className="h-6 w-6"
            onClick={twin.onToggleMinimize}
            aria-label={twin.minimized ? "Expand Twin panel" : "Minimize Twin panel"}
          >
            {twin.minimized ? <Plus className="h-3.5 w-3.5" /> : <Minus className="h-3.5 w-3.5" />}
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-6 w-6"
            onClick={twin.onToggle}
            aria-label="Close Twin panel"
          >
            <X className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>

      {!twin.minimized && (
        <>
          {/* Observations */}
          <div className="flex-1 overflow-y-auto p-3 space-y-2">
            {observations.map((obs) => {
              const meta = KIND_META[obs.kind];
              const Icon = meta.icon;
              return (
                <div
                  key={obs.id}
                  className="rounded-lg border border-border bg-background p-3 space-y-1.5"
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={cn(
                        "flex items-center gap-1.5 text-[11px] font-medium",
                        meta.color
                      )}
                    >
                      <Icon className="h-3 w-3" />
                      {meta.label}
                    </span>
                    <Badge variant="outline" className="px-1.5 py-0 text-[9px]">
                      {obs.confidence}%
                    </Badge>
                  </div>
                  <p className="text-sm font-medium text-foreground">{obs.label}</p>
                  <p className="text-xs leading-relaxed text-muted-foreground">{obs.detail}</p>
                </div>
              );
            })}

            {/* Handoff context indicator */}
            {handoffContext && (
              <div className="rounded-lg border border-primary/25 bg-primary/5 p-3">
                <p className="text-[11px] font-medium text-primary">AI Workbench handoff active</p>
                <p className="mt-0.5 text-[10px] text-muted-foreground">
                  Context dispatched to Twin runtime.
                </p>
              </div>
            )}

            {observations.length === 0 && !handoffContext && (
              <div className="flex flex-col items-center justify-center gap-2 py-12">
                <Sparkles className="h-6 w-6 text-muted-foreground/40" />
                <p className="text-xs text-muted-foreground">No active observations</p>
              </div>
            )}
          </div>

          {/* Footer — open AI Workbench */}
          <div className="border-t border-border p-3">
            <Button
              variant="outline"
              size="sm"
              className="w-full gap-1.5 text-xs"
              onClick={() => twin.onOpen?.()}
              disabled={!twin.onOpen}
            >
              <Sparkles className="h-3.5 w-3.5" />
              Open AI Workbench
              <ChevronRight className="h-3.5 w-3.5" />
            </Button>
          </div>
        </>
      )}
    </aside>
  );
}
