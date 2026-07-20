/**
 * Decision Rail
 *
 * The approval bridge between Truth → Twin Proposal → Human Judgment → Execution.
 * Replaces the HITL Tray with a prioritized, interactive vertical stream.
 *
 * Architecture:
 *   Decision Rail
 *       ├── Empty state ("Nothing needs your judgment")
 *       ├── Pending decisions (Assist ◐ items)
 *       ├── Each decision card:
 *       │   ├── Title (what the Twin is proposing)
 *       │   ├── Reasoning (why this matters)
 *       │   ├── Evidence (supporting data)
 *       │   ├── Recommendation (what to do)
 *       │   └── Action triad [Approve] [Edit] [Decline]
 *       └── Execution state (● quiet acknowledgment)
 *
 * The Twin authored the decision.
 * The user interacts with the decision.
 * That keeps the workspace centered on work.
 */
"use client";

import { useState, useCallback } from "react";
import {
  ChevronDown,
  ChevronRight,
  Check,
  X,
  Pencil,
  Clock,
  AlertTriangle,
  Sparkles,
  ExternalLink,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { Decision, EvidenceItem, WorkspaceOperation } from "@/lib/workspace/business-object";

// ─── Decision Card ───────────────────────────────────────────────────────────

interface DecisionCardProps {
  decision: Decision;
  onApprove: (decisionId: string) => void;
  onDecline: (decisionId: string) => void;
  onEdit?: (decisionId: string) => void;
}

function DecisionCard({ decision, onApprove, onDecline, onEdit }: DecisionCardProps) {
  const [expanded, setExpanded] = useState(false);
  const [executing, setExecuting] = useState(false);

  const handleApprove = useCallback(() => {
    setExecuting(true);
    // Quiet execution — no celebration, just acknowledgment
    setTimeout(() => {
      onApprove(decision.id);
      setExecuting(false);
    }, 1500);
  }, [decision.id, onApprove]);

  if (executing) {
    return (
      <div className="rounded-xl border border-green-500/30 bg-green-500/5 p-4">
        <div className="flex items-center gap-2 text-green-500">
          <div className="h-4 w-4 rounded-full border-2 border-green-500 border-t-transparent animate-spin" />
          <span className="text-sm">Executing…</span>
        </div>
        <p className="text-xs text-muted-foreground mt-2">
          Syncing to providers. The result will appear in your timeline.
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-primary/20 bg-primary/5 transition-all duration-300">
      {/* Header */}
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full p-4 flex items-start justify-between text-left"
      >
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <Sparkles className="h-3.5 w-3.5 text-primary shrink-0" />
            <p className="text-sm font-medium text-foreground truncate">{decision.title}</p>
          </div>
          <p className="text-xs text-muted-foreground line-clamp-2">{decision.reasoning}</p>
        </div>
        <div className="flex items-center gap-2 ml-3">
          {decision.expiresAt && (
            <span className="text-[10px] text-muted-foreground flex items-center gap-1">
              <Clock className="h-3 w-3" />
              {new Date(decision.expiresAt).toLocaleDateString()}
            </span>
          )}
          {expanded ? (
            <ChevronDown className="h-4 w-4 text-muted-foreground shrink-0" />
          ) : (
            <ChevronRight className="h-4 w-4 text-muted-foreground shrink-0" />
          )}
        </div>
      </button>

      {/* Expanded content */}
      {expanded && (
        <div className="px-4 pb-4 space-y-3 border-t border-primary/10">
          {/* Recommendation */}
          {decision.recommendation && (
            <div className="mt-3 rounded-lg bg-background p-3">
              <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-1">
                Recommendation
              </p>
              <p className="text-sm text-foreground">{decision.recommendation}</p>
            </div>
          )}

          {/* Evidence */}
          {decision.evidence.length > 0 && (
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-2">
                Evidence
              </p>
              <div className="space-y-1.5">
                {decision.evidence.map((ev) => (
                  <EvidenceRow key={ev.id} evidence={ev} />
                ))}
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-2 pt-2">
            <button
              onClick={handleApprove}
              className="flex-1 flex items-center justify-center gap-1.5 rounded-lg bg-primary px-3 py-2 text-xs font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
            >
              <Check className="h-3.5 w-3.5" />
              Approve
            </button>
            {onEdit && (
              <button
                onClick={() => onEdit(decision.id)}
                className="flex items-center justify-center gap-1.5 rounded-lg border border-border px-3 py-2 text-xs font-medium hover:bg-muted transition-colors"
              >
                <Pencil className="h-3.5 w-3.5" />
                Edit
              </button>
            )}
            <button
              onClick={() => onDecline(decision.id)}
              className="flex items-center justify-center gap-1.5 rounded-lg border border-border px-3 py-2 text-xs font-medium hover:bg-muted transition-colors text-muted-foreground"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Evidence Row ────────────────────────────────────────────────────────────

function EvidenceRow({ evidence }: { evidence: EvidenceItem }) {
  const [showDetail, setShowDetail] = useState(false);

  return (
    <div
      className="group relative"
      onMouseEnter={() => setShowDetail(true)}
      onMouseLeave={() => setShowDetail(false)}
    >
      <div className="flex items-start gap-2 rounded-lg bg-muted/50 px-3 py-2">
        <AlertTriangle className="h-3 w-3 text-amber-500 shrink-0 mt-0.5" />
        <div className="flex-1 min-w-0">
          <p className="text-xs text-foreground line-clamp-2">{evidence.excerpt}</p>
          <p className="text-[10px] text-muted-foreground mt-1">
            {evidence.provider} · {evidence.capturedAt}
          </p>
        </div>
        {evidence.source && (
          <ExternalLink className="h-3 w-3 text-muted-foreground shrink-0 mt-0.5" />
        )}
      </div>

      {/* Detail overlay on hover */}
      {showDetail && evidence.source && (
        <div className="absolute left-0 top-full mt-1 z-50 w-80 rounded-xl border border-border bg-card p-3 shadow-xl">
          <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-1">
            Source
          </p>
          <p className="text-xs text-foreground break-all">{evidence.source}</p>
          <p className="text-[10px] text-muted-foreground mt-2">Captured: {evidence.capturedAt}</p>
          <p className="text-[10px] text-muted-foreground">Confidence: {evidence.confidence}%</p>
        </div>
      )}
    </div>
  );
}

// ─── Decision Rail ───────────────────────────────────────────────────────────

interface DecisionRailProps {
  decisions: Decision[];
  onApprove: (decisionId: string) => void;
  onDecline: (decisionId: string) => void;
  onEdit?: (decisionId: string) => void;
  className?: string;
}

export function DecisionRail({
  decisions,
  onApprove,
  onDecline,
  onEdit,
  className,
}: DecisionRailProps) {
  const pendingDecisions = decisions.filter((d) => d.status === "pending");

  return (
    <div className={cn("flex flex-col h-full", className)}>
      {/* Header */}
      <div className="px-4 py-3 border-b border-border">
        <h3 className="text-sm font-semibold text-foreground">Decisions</h3>
        <p className="text-xs text-muted-foreground mt-0.5">
          {pendingDecisions.length === 0
            ? "Nothing needs your judgment"
            : `${pendingDecisions.length} pending`}
        </p>
      </div>

      {/* Decision list */}
      <div className="flex-1 overflow-y-auto p-3 space-y-3">
        {pendingDecisions.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center py-8">
            <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center mb-3">
              <Check className="h-6 w-6 text-muted-foreground" />
            </div>
            <p className="text-sm text-muted-foreground">All clear</p>
            <p className="text-xs text-muted-foreground mt-1">
              The Twin is watching. Nothing needs your judgment right now.
            </p>
          </div>
        ) : (
          pendingDecisions.map((decision) => (
            <DecisionCard
              key={decision.id}
              decision={decision}
              onApprove={onApprove}
              onDecline={onDecline}
              onEdit={onEdit}
            />
          ))
        )}
      </div>
    </div>
  );
}
