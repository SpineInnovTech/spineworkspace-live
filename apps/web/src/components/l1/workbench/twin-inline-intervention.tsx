/**
 * Placement-aware rendering for grounded Continuity Bridge output.
 *
 * This is intentionally a Workbench composition primitive, not a Twin panel.
 * The Bridge declares semantic placement and the product chooses the visual
 * form at that place in the person's work.
 */
"use client";

import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  FileText,
  Lightbulb,
  Link2,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import type {
  TwinIntervention,
  TwinInterventionAction,
  TwinInterventionKind,
  TwinInterventionPriority,
} from "@integratewise/types";
import { CanonicalTwinControls } from "./canonical-twin-controls";

export type {
  TwinIntervention,
  TwinInterventionAction,
  TwinInterventionKind,
  TwinInterventionPriority,
} from "@integratewise/types";

type InterventionConfig = {
  label: string;
  icon: typeof Sparkles;
  accent: string;
  iconSurface: string;
};

const KIND_CONFIG: Record<TwinInterventionKind, InterventionConfig> = {
  NOTICE: {
    label: "Notice",
    icon: AlertTriangle,
    accent: "text-iw-gold",
    iconSurface: "bg-iw-gold-pale",
  },
  PREPARED: {
    label: "Prepared",
    icon: CheckCircle2,
    accent: "text-iw-forest-mid",
    iconSurface: "bg-primary/10",
  },
  EXPLANATION: {
    label: "Why this matters",
    icon: Lightbulb,
    accent: "text-iw-forest-mid",
    iconSurface: "bg-primary/10",
  },
  RELATED: {
    label: "Related context",
    icon: Link2,
    accent: "text-iw-forest-mid",
    iconSurface: "bg-primary/10",
  },
  RISK: {
    label: "Review risk",
    icon: AlertTriangle,
    accent: "text-iw-gold",
    iconSurface: "bg-iw-gold-pale",
  },
  OPPORTUNITY: {
    label: "Opportunity",
    icon: Sparkles,
    accent: "text-iw-forest-mid",
    iconSurface: "bg-primary/10",
  },
  NEXT_STEP: {
    label: "Next step",
    icon: Lightbulb,
    accent: "text-iw-forest-mid",
    iconSurface: "bg-primary/10",
  },
  DRAFT: {
    label: "Draft ready",
    icon: FileText,
    accent: "text-iw-forest-mid",
    iconSurface: "bg-primary/10",
  },
  PLAN_READY: {
    label: "Plan ready for review",
    icon: ShieldCheck,
    accent: "text-iw-gold",
    iconSurface: "bg-iw-gold-pale",
  },
};

const PRIORITY_RANK: Record<TwinInterventionPriority, number> = {
  REQUIRES_ATTENTION: 0,
  PROMINENT: 1,
  INLINE: 2,
  BACKGROUND: 3,
};

function compareInterventions(a: TwinIntervention, b: TwinIntervention): number {
  const priority = PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority];
  if (priority !== 0) return priority;
  if (a.kind === "PLAN_READY" && b.kind !== "PLAN_READY") return -1;
  if (b.kind === "PLAN_READY" && a.kind !== "PLAN_READY") return 1;
  return a.generatedAt > b.generatedAt ? -1 : 1;
}

/** Enforce product density: one prominent item, two inline items, one next step. */
export function selectVisibleInterventions(
  interventions: TwinIntervention[],
  maxItems?: number
): TwinIntervention[] {
  const sorted = [...interventions].sort(compareInterventions);
  const selected: TwinIntervention[] = [];
  let prominent = 0;
  let inline = 0;
  let nextStep = 0;

  for (const intervention of sorted) {
    if (maxItems && selected.length >= maxItems) break;
    if (intervention.kind === "NEXT_STEP" && nextStep >= 1) continue;
    if (intervention.priority === "PROMINENT" || intervention.priority === "REQUIRES_ATTENTION") {
      if (prominent >= 1) continue;
      prominent += 1;
    }
    if (intervention.priority === "INLINE") {
      if (inline >= 2) continue;
      inline += 1;
    }
    if (intervention.kind === "NEXT_STEP") nextStep += 1;
    selected.push(intervention);
  }

  return selected;
}

function EvidenceLine({ intervention }: { intervention: TwinIntervention }) {
  const labels = intervention.evidenceRefs
    .map((reference) => reference.label || reference.source)
    .filter((label): label is string => Boolean(label))
    .slice(0, 2);

  if (labels.length === 0) return null;

  return (
    <p className="mt-3 border-t border-border/70 pt-3 text-xs leading-5 text-muted-foreground">
      Based on {labels.join(" · ")}
      {intervention.evidenceRefs.some((reference) => reference.freshness === "STALE") && (
        <span className="ml-1 text-iw-gold">· some context may be stale</span>
      )}
    </p>
  );
}

function InterventionCard({
  intervention,
  onAction,
}: {
  intervention: TwinIntervention;
  onAction?: (action: TwinInterventionAction, intervention: TwinIntervention) => void;
}) {
  const config = KIND_CONFIG[intervention.kind];
  const Icon = config.icon;
  // Approval has one canonical home: the contextual Twin control grammar below.
  // It must never appear as a generic card-level "Run" equivalent.
  const visibleActions = intervention.actions.filter((action) => action.verb !== "APPROVE");
  const primary = visibleActions.find(
    (action) => action.style !== "SECONDARY" && action.style !== "QUIET"
  );
  const secondary = visibleActions.find((action) => action.style === "SECONDARY");

  if (intervention.priority === "BACKGROUND") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background/70 px-2.5 py-1 text-xs font-medium text-muted-foreground">
        <Icon className={`h-3.5 w-3.5 ${config.accent}`} />
        {intervention.title}
      </span>
    );
  }

  return (
    <article className="relative overflow-hidden rounded-2xl border border-border bg-card/80 p-4 shadow-[0_1px_0_rgba(12,12,12,0.04)]">
      <span className={`absolute inset-y-0 left-0 w-1 ${config.iconSurface}`} aria-hidden />
      <div className="flex items-start gap-3">
        <span
          className={`mt-0.5 rounded-xl p-2 ${config.accent} ${config.iconSurface}`}
          aria-hidden
        >
          <Icon className="h-4 w-4" />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className={`text-[10px] font-bold uppercase tracking-[0.12em] ${config.accent}`}>
              {config.label}
            </span>
            {intervention.priority === "REQUIRES_ATTENTION" && (
              <span className="rounded-full border border-iw-gold/30 bg-iw-gold-pale px-2 py-0.5 text-[10px] font-bold text-iw-gold">
                Attention
              </span>
            )}
          </div>
          <h3 className="mt-1.5 text-sm font-semibold leading-5 text-foreground">
            {intervention.title}
          </h3>
          <p className="mt-1 text-sm leading-5 text-muted-foreground text-pretty">
            {intervention.summary}
          </p>
          <EvidenceLine intervention={intervention} />
          {intervention.uncertainty && (
            <p className="mt-2 text-xs leading-5 text-muted-foreground">
              {intervention.uncertainty}
            </p>
          )}
          {onAction && (primary || secondary) && (
            <div className="mt-4 flex flex-wrap items-center gap-2">
              {primary && (
                <button
                  type="button"
                  onClick={() => onAction?.(primary, intervention)}
                  className="inline-flex min-h-9 items-center rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground transition-opacity hover:opacity-90"
                >
                  {primary.label}
                </button>
              )}
              {secondary && (
                <button
                  type="button"
                  onClick={() => onAction?.(secondary, intervention)}
                  className="inline-flex min-h-9 items-center rounded-lg border border-border bg-background/60 px-3 py-1.5 text-xs font-semibold text-foreground transition-colors hover:bg-muted"
                >
                  {secondary.label}
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </article>
  );
}

export function TwinInlineInterventions({
  interventions,
  maxItems,
  onAction,
  showCanonicalControls = true,
}: {
  interventions: TwinIntervention[];
  maxItems?: number;
  onAction?: (action: TwinInterventionAction, intervention: TwinIntervention) => void;
  /** Keep the four human controls inline with grounded work; never a generic panel. */
  showCanonicalControls?: boolean;
}) {
  const visibleInterventions = selectVisibleInterventions(interventions, maxItems);
  if (visibleInterventions.length === 0) return null;

  return (
    <div className="space-y-3">
      {visibleInterventions.map((intervention) => (
        <InterventionCard
          key={intervention.interventionId}
          intervention={intervention}
          onAction={onAction}
        />
      ))}
      {showCanonicalControls && (
        <CanonicalTwinControls
          interventions={visibleInterventions}
          onInterventionAction={onAction}
        />
      )}
    </div>
  );
}

export function TwinInterventionSlot({
  intervention,
  className,
  onAction,
}: {
  intervention: TwinIntervention | null;
  className?: string;
  onAction?: (action: TwinInterventionAction, intervention: TwinIntervention) => void;
}) {
  if (!intervention) return null;
  return (
    <div className={className}>
      <TwinInlineInterventions interventions={[intervention]} maxItems={1} onAction={onAction} />
    </div>
  );
}
