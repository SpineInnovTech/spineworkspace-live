/**
 * Living Business Object
 *
 * The core UI primitive of the IntegrateWise workspace.
 * Renders a business object with attention states, workspace operations, and decisions.
 *
 * This is NOT a database record view.
 * This is a living, breathing workspace object that evolves as the Twin operates.
 *
 * Architecture:
 *   Living Business Object
 *       ├── Header (name, type, attention state)
 *       ├── Operations (workspace actions)
 *       ├── Fields (truth vs belief)
 *       ├── Decisions (decision rail items)
 *       ├── Timeline (intent-grouped history)
 *       └── Evidence (inline provenance)
 */
"use client";

import { useState, useCallback } from "react";
import {
  Phone,
  Video,
  Mail,
  MessageCircle,
  Calendar,
  UserPlus,
  Share2,
  Brain,
  Lightbulb,
  MoreHorizontal,
  ChevronRight,
  Lock,
  Sparkles,
  Clock,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type {
  BusinessObject,
  BusinessObjectField,
  WorkspaceOperation,
  Decision,
  AttentionState,
  TimelineEntry,
  EvidenceItem,
} from "@/lib/workspace/business-object";
import { attentionStateIndicator, attentionStateLabel } from "@/lib/workspace/business-object";

// ─── Icon Map ────────────────────────────────────────────────────────────────

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  Phone,
  Video,
  Mail,
  MessageCircle,
  Calendar,
  UserPlus,
  Share2,
  Brain,
  Lightbulb,
  MoreHorizontal,
  Lock,
  Sparkles,
  Clock,
};

function getIcon(name: string) {
  return ICON_MAP[name] || MoreHorizontal;
}

// ─── Attention State Styling ─────────────────────────────────────────────────

const ATTENTION_STYLES: Record<
  AttentionState,
  {
    border: string;
    bg: string;
    indicator: string;
    label: string;
  }
> = {
  observe: {
    border: "border-border",
    bg: "bg-card",
    indicator: "text-muted-foreground",
    label: "text-muted-foreground",
  },
  assist: {
    border: "border-primary/30",
    bg: "bg-primary/5",
    indicator: "text-primary",
    label: "text-primary",
  },
  execute: {
    border: "border-green-500/30",
    bg: "bg-green-500/5",
    indicator: "text-green-500",
    label: "text-green-500",
  },
};

// ─── Field Rendering ─────────────────────────────────────────────────────────

function FieldRenderer({ field }: { field: BusinessObjectField }) {
  const [showEvidence, setShowEvidence] = useState(false);
  const isTruth = field.origin === "spine";
  const isLowConfidence = field.confidence !== null && field.confidence < 70;

  return (
    <div
      className="group relative"
      onMouseEnter={() => field.evidence?.length && setShowEvidence(true)}
      onMouseLeave={() => setShowEvidence(false)}
    >
      <div className="flex items-baseline gap-2">
        <span className="text-xs text-muted-foreground w-24 shrink-0">{field.label}</span>
        <span
          className={cn(
            "text-sm",
            isTruth ? "font-medium text-foreground" : "text-foreground",
            isLowConfidence && "opacity-40 underline decoration-dashed"
          )}
        >
          {typeof field.value === "object"
            ? JSON.stringify(field.value)
            : String(field.value ?? "—")}
        </span>
        {isTruth ? (
          <Lock className="h-3 w-3 text-muted-foreground opacity-50" />
        ) : field.confidence !== null ? (
          <span className="text-[10px] text-muted-foreground">{field.confidence}%</span>
        ) : null}
      </div>

      {/* Evidence-backed hover overlay */}
      {showEvidence && field.evidence?.length && (
        <div className="absolute left-0 top-full mt-1 z-50 w-96 rounded-xl border border-border bg-card p-3 shadow-xl">
          <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-2">
            Evidence
          </p>
          {field.evidence.map((ev) => (
            <div key={ev.id} className="mb-2 last:mb-0">
              <p className="text-xs text-foreground">{ev.excerpt}</p>
              <p className="text-[10px] text-muted-foreground mt-1">
                {ev.provider} · {ev.source} · {ev.capturedAt}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Operation Button ────────────────────────────────────────────────────────

function OperationButton({
  operation,
  onExecute,
}: {
  operation: WorkspaceOperation;
  onExecute: (op: WorkspaceOperation) => void;
}) {
  const Icon = getIcon(operation.icon);

  return (
    <button
      onClick={() => onExecute(operation)}
      disabled={!operation.available}
      title={operation.label}
      className={cn(
        "flex flex-col items-center gap-1 rounded-xl border px-3 py-2 text-xs transition-all",
        "hover:shadow-md active:scale-95",
        operation.available
          ? "border-border bg-card hover:border-primary/30 hover:bg-primary/5 text-foreground"
          : "border-border/50 bg-muted/30 text-muted-foreground cursor-not-allowed opacity-50"
      )}
    >
      <Icon className="h-4 w-4" />
      <span>{operation.label}</span>
    </button>
  );
}

// ─── Decision Card ───────────────────────────────────────────────────────────

function DecisionCard({
  decision,
  onApprove,
  onDecline,
}: {
  decision: Decision;
  onApprove: (id: string) => void;
  onDecline: (id: string) => void;
}) {
  if (decision.status !== "pending") return null;

  return (
    <div className="rounded-xl border border-primary/20 bg-primary/5 p-4 space-y-3">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-foreground">{decision.title}</p>
          <p className="text-xs text-muted-foreground mt-1">{decision.reasoning}</p>
        </div>
        <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full">
          Needs Judgment
        </span>
      </div>

      {decision.recommendation && (
        <div className="rounded-lg bg-background p-3">
          <p className="text-xs font-medium text-muted-foreground mb-1">Recommendation</p>
          <p className="text-sm text-foreground">{decision.recommendation}</p>
        </div>
      )}

      {decision.evidence.length > 0 && (
        <div className="space-y-1">
          <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
            Evidence
          </p>
          {decision.evidence.map((ev) => (
            <p key={ev.id} className="text-xs text-muted-foreground">
              {ev.excerpt} <span className="text-[10px]">({ev.provider})</span>
            </p>
          ))}
        </div>
      )}

      <div className="flex gap-2">
        <button
          onClick={() => onApprove(decision.id)}
          className="flex-1 rounded-lg bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
        >
          Approve
        </button>
        <button
          onClick={() => onDecline(decision.id)}
          className="rounded-lg border border-border px-3 py-1.5 text-xs font-medium hover:bg-muted transition-colors"
        >
          Decline
        </button>
      </div>
    </div>
  );
}

// ─── Timeline Entry ──────────────────────────────────────────────────────────

function TimelineEntryCard({ entry }: { entry: TimelineEntry }) {
  const actorColors: Record<string, string> = {
    user: "text-foreground",
    twin: "text-primary",
    system: "text-muted-foreground",
    connector: "text-muted-foreground",
  };

  return (
    <div className="flex gap-3 py-2">
      <div className="w-1 rounded-full bg-border shrink-0" />
      <div className="flex-1 min-w-0">
        <div className="flex items-baseline gap-2">
          <span className={cn("text-xs font-medium", actorColors[entry.actor])}>
            {entry.actor === "twin" ? "Twin" : entry.actor}
          </span>
          <span className="text-xs text-foreground">{entry.action}</span>
        </div>
        <p className="text-[10px] text-muted-foreground mt-0.5">
          {entry.intent} · {new Date(entry.timestamp).toLocaleString()}
        </p>
      </div>
    </div>
  );
}

// ─── Living Business Object ──────────────────────────────────────────────────

interface LivingBusinessObjectProps {
  businessObject: BusinessObject;
  onOperationExecute?: (operation: WorkspaceOperation) => void;
  onDecisionApprove?: (decisionId: string) => void;
  onDecisionDecline?: (decisionId: string) => void;
  className?: string;
}

export function LivingBusinessObject({
  businessObject,
  onOperationExecute,
  onDecisionApprove,
  onDecisionDecline,
  className,
}: LivingBusinessObjectProps) {
  const [expanded, setExpanded] = useState(false);
  const [activeTab, setActiveTab] = useState<"info" | "timeline" | "decisions">("info");

  const { attentionState } = businessObject;
  const styles = ATTENTION_STYLES[attentionState];
  const indicator = attentionStateIndicator(attentionState);
  const label = attentionStateLabel(attentionState);
  const pendingDecisions = businessObject.decisions.filter((d) => d.status === "pending");

  const handleExecute = useCallback(
    (op: WorkspaceOperation) => {
      onOperationExecute?.(op);
    },
    [onOperationExecute]
  );

  return (
    <div
      className={cn(
        "rounded-2xl border transition-all duration-500",
        styles.border,
        styles.bg,
        className
      )}
    >
      {/* Header */}
      <div className="p-4 flex items-start justify-between">
        <div className="flex items-center gap-3">
          <span className={cn("text-lg", styles.indicator)}>{indicator}</span>
          <div>
            <h3 className="text-base font-semibold text-foreground">{businessObject.name}</h3>
            <p className={cn("text-xs", styles.label)}>
              {businessObject.type.charAt(0).toUpperCase() + businessObject.type.slice(1)} · {label}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {pendingDecisions.length > 0 && (
            <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full">
              {pendingDecisions.length} decision{pendingDecisions.length > 1 ? "s" : ""}
            </span>
          )}
          <button
            onClick={() => setExpanded(!expanded)}
            className="rounded-lg p-1 hover:bg-muted transition-colors"
          >
            <ChevronRight className={cn("h-4 w-4 transition-transform", expanded && "rotate-90")} />
          </button>
        </div>
      </div>

      {/* Workspace Operations — always visible */}
      <div className="px-4 pb-3">
        <div className="flex flex-wrap gap-1.5">
          {businessObject.operations
            .filter((op) => op.available)
            .slice(0, 8)
            .map((op) => (
              <OperationButton key={op.id} operation={op} onExecute={handleExecute} />
            ))}
        </div>
      </div>

      {/* Expanded content */}
      {expanded && (
        <div className="border-t border-border">
          {/* Tabs */}
          <div className="flex gap-1 px-4 pt-3">
            {(["info", "timeline", "decisions"] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={cn(
                  "px-3 py-1 text-xs rounded-lg transition-colors",
                  activeTab === tab
                    ? "bg-primary/10 text-primary font-medium"
                    : "text-muted-foreground hover:bg-muted"
                )}
              >
                {tab === "info" && "Information"}
                {tab === "timeline" && `Timeline (${businessObject.timeline.length})`}
                {tab === "decisions" && `Decisions (${pendingDecisions.length})`}
              </button>
            ))}
          </div>

          {/* Tab content */}
          <div className="p-4 space-y-3">
            {activeTab === "info" && (
              <>
                {businessObject.fields.map((field) => (
                  <FieldRenderer key={field.id} field={field} />
                ))}
                {businessObject.twin && businessObject.twin.observations.length > 0 && (
                  <div className="mt-4 pt-3 border-t border-border">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-2">
                      Twin Observations
                    </p>
                    {businessObject.twin.observations.map((obs, i) => (
                      <p key={i} className="text-xs text-foreground flex items-start gap-2">
                        <Sparkles className="h-3 w-3 text-primary shrink-0 mt-0.5" />
                        {obs}
                      </p>
                    ))}
                  </div>
                )}
              </>
            )}

            {activeTab === "timeline" && (
              <div className="space-y-1">
                {businessObject.timeline.map((entry) => (
                  <TimelineEntryCard key={entry.id} entry={entry} />
                ))}
                {businessObject.timeline.length === 0 && (
                  <p className="text-xs text-muted-foreground text-center py-4">
                    No timeline entries yet
                  </p>
                )}
              </div>
            )}

            {activeTab === "decisions" && (
              <div className="space-y-3">
                {pendingDecisions.map((decision) => (
                  <DecisionCard
                    key={decision.id}
                    decision={decision}
                    onApprove={onDecisionApprove || (() => {})}
                    onDecline={onDecisionDecline || (() => {})}
                  />
                ))}
                {pendingDecisions.length === 0 && (
                  <p className="text-xs text-muted-foreground text-center py-4">
                    No pending decisions
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
