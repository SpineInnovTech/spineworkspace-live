/**
 * Twin Inline Intervention
 *
 * Renders Twin's cognitive output directly in the user's active canvas.
 * No separate panel. No routing away from work. Twin is resident
 * in the cognitive runtime of the Workbench.
 *
 * Intervention types map to the OODA grammar:
 *   NOTICE  — something changed that matters
 *   EXPLAIN — why it changed, with evidence
 *   RELATE  — what is connected
 *   PREPARE — draft, brief, summary, comparison
 *   SUGGEST — one primary next action
 *   PROPOSE — governed execution plan requiring approval
 */
"use client";

import { useMemo } from "react";
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  ClipboardList,
  FileText,
  HelpCircle,
  Lightbulb,
  MessageCircleQuestion,
  Shield,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import {
  InterventionLevel,
  resolveInterventionLevel,
  type SignalMetadata,
} from "@/components/l2/cognitive/intervention-levels";

// ─── Types ───────────────────────────────────────────────────────────────────

export type InterventionKind =
  | "notice"
  | "explain"
  | "relate"
  | "prepare"
  | "suggest"
  | "propose";

export interface TwinIntervention {
  id: string;
  kind: InterventionKind;
  title: string;
  body: string;
  confidence?: number;
  evidence?: string[];
  action?: {
    label: string;
    onAction: () => void;
  };
  secondaryAction?: {
    label: string;
    onAction: () => void;
  };
  metadata?: SignalMetadata;
}

// ─── Kind Config ─────────────────────────────────────────────────────────────

const KIND_CONFIG: Record<
  InterventionKind,
  {
    label: string;
    icon: typeof Sparkles;
    color: string;
    bgColor: string;
    borderColor: string;
  }
> = {
  notice: {
    label: "Twin noticed",
    icon: AlertTriangle,
    color: "text-amber-600",
    bgColor: "bg-amber-50",
    borderColor: "border-amber-200",
  },
  explain: {
    label: "Why this matters",
    icon: HelpCircle,
    color: "text-blue-600",
    bgColor: "bg-blue-50",
    borderColor: "border-blue-200",
  },
  relate: {
    label: "Related",
    icon: BookOpen,
    color: "text-indigo-600",
    bgColor: "bg-indigo-50",
    borderColor: "border-indigo-200",
  },
  prepare: {
    label: "Prepared for you",
    icon: FileText,
    color: "text-violet-600",
    bgColor: "bg-violet-50",
    borderColor: "border-violet-200",
  },
  suggest: {
    label: "Suggested next step",
    icon: Lightbulb,
    color: "text-emerald-600",
    bgColor: "bg-emerald-50",
    borderColor: "border-emerald-200",
  },
  propose: {
    label: "Ready for your review",
    icon: Shield,
    color: "text-orange-600",
    bgColor: "bg-orange-50",
    borderColor: "border-orange-200",
  },
};

// ─── Intervention Card ───────────────────────────────────────────────────────

function InterventionCard({ intervention }: { intervention: TwinIntervention }) {
  const config = KIND_CONFIG[intervention.kind];
  const Icon = config.icon;

  // Resolve intervention level from metadata if present
  const level = intervention.metadata
    ? resolveInterventionLevel(intervention.metadata)
    : null;

  return (
    <div
      className={`rounded-xl border ${config.borderColor} ${config.bgColor} p-4 transition-all`}
    >
      <div className="flex items-start gap-3">
        <span className={`mt-0.5 rounded-md p-1.5 ${config.color} bg-white/60`}>
          <Icon className="w-4 h-4" />
        </span>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className={`text-xs font-medium ${config.color}`}>
              {config.label}
            </span>
            {level && level.level >= InterventionLevel.ATTENTION && (
              <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[10px] font-medium text-amber-600 bg-amber-100 border border-amber-200">
                <span className="w-1 h-1 rounded-full bg-amber-500 animate-pulse" />
                Attention
              </span>
            )}
          </div>
          <p className="mt-1 text-sm font-medium text-foreground">{intervention.title}</p>
          <p className="mt-0.5 text-sm text-muted-foreground text-pretty">{intervention.body}</p>

          {/* Evidence */}
          {intervention.evidence && intervention.evidence.length > 0 && (
            <div className="mt-2 space-y-1">
              {intervention.evidence.map((e, i) => (
                <p key={i} className="text-xs text-muted-foreground flex items-start gap-1.5">
                  <span className="text-muted-foreground/50">•</span>
                  {e}
                </p>
              ))}
            </div>
          )}

          {/* Actions */}
          {(intervention.action || intervention.secondaryAction) && (
            <div className="mt-3 flex items-center gap-2">
              {intervention.action && (
                <button
                  type="button"
                  onClick={intervention.action.onAction}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground hover:opacity-90 transition-opacity"
                >
                  {intervention.action.label}
                </button>
              )}
              {intervention.secondaryAction && (
                <button
                  type="button"
                  onClick={intervention.secondaryAction.onAction}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-3 py-1.5 text-xs font-medium text-foreground hover:bg-muted transition-colors"
                >
                  {intervention.secondaryAction.label}
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Inline Intervention List ────────────────────────────────────────────────

export function TwinInlineInterventions({
  interventions,
}: {
  interventions: TwinIntervention[];
}) {
  if (!interventions || interventions.length === 0) return null;

  return (
    <div className="space-y-3">
      {interventions.map((intervention) => (
        <InterventionCard key={intervention.id} intervention={intervention} />
      ))}
    </div>
  );
}

// ─── Single Intervention Slot ────────────────────────────────────────────────

export function TwinInterventionSlot({
  intervention,
  className,
}: {
  intervention: TwinIntervention | null;
  className?: string;
}) {
  if (!intervention) return null;

  return (
    <div className={className}>
      <InterventionCard intervention={intervention} />
    </div>
  );
}
