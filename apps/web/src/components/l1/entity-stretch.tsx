/**
 * Entity Stretch — Canonical UI Pattern for IntegrateWise
 *
 * The Entity Stretch is a single horizontal row that carries the complete 6-beat cognitive loop:
 *   1. See: entity state + signals (human visibility)
 *   2. Think: Twin analyzes the context
 *   3. Understand: Twin grounds reasoning against Spine + Memory with citations
 *   4. Validate: Twin checks governance rules
 *   5. React/Act: Human commits action in place
 *   6. Update: System traces the result back to permanent Spine
 *
 * This pattern is reused for all 30 sections (CRM/Leads, Tasks, Knowledge, etc.).
 * One visual language, one execution model, infinite reuse.
 */

import React, { useState } from "react";
import { ChevronRight, CheckCircle2, AlertTriangle, Brain, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/components/ui/utils";

export interface EntityStretchProps {
  /**
   * SECTION 1: SEE & OBTAIN (Left)
   * Entity state, signals, and human-visible data
   */
  see: {
    id: string;
    title: string;
    description?: string;
    signals?: string[]; // Activity, risk, or change indicators
    state: "active" | "pending" | "risk" | "complete";
    stateLabel: string;
  };

  /**
   * SECTION 2: READ (Middle)
   * Twin's think→understand→validate loop with citations
   */
  read: {
    thinking: string; // Twin's analysis
    understanding: string; // Grounded reasoning against Spine/Memory
    citations?: Array<{ label: string; source: string }>; // Where Twin sourced the data
    validationStatus: "passed" | "warning" | "blocked"; // Governance check
    validationMessage: string;
  };

  /**
   * SECTION 3: ACT (Right)
   * Human-committed actions tied to section verbs
   */
  act: {
    primaryAction: {
      label: string;
      icon?: React.ReactNode;
      onClick: () => void;
      disabled?: boolean;
      loading?: boolean;
    };
    secondaryActions?: Array<{
      label: string;
      onClick: () => void;
      variant?: "outline" | "ghost";
    }>;
  };

  /**
   * SECTION 4: TRACE (Footer)
   * Shows the permanent record after action commits
   */
  trace?: {
    lastAction?: string;
    timestamp?: string;
    actor?: string;
    approvalToken?: string; // x-approval-token displayed for governance
  };

  /** Optional custom className for the stretch container */
  className?: string;
}

export const EntityStretch = React.forwardRef<HTMLDivElement, EntityStretchProps>(
  ({ see, read, act, trace, className }, ref) => {
    const [isActing, setIsActing] = useState(false);
    const [expandedSection, setExpandedSection] = useState<"see" | "read" | "act" | null>(null);

    const stateColorMap = {
      active: "bg-iw-forest/10 border-iw-forest/20",
      pending: "bg-iw-gold/10 border-iw-gold/20",
      risk: "bg-iw-red/10 border-iw-red/20",
      complete: "bg-iw-forest/5 border-iw-forest/10",
    };

    const stateIconMap = {
      active: <Zap className="h-4 w-4 text-iw-forest" />,
      pending: <AlertTriangle className="h-4 w-4 text-iw-gold" />,
      risk: <AlertTriangle className="h-4 w-4 text-iw-red" />,
      complete: <CheckCircle2 className="h-4 w-4 text-iw-forest" />,
    };

    const validationColorMap = {
      passed: "bg-iw-forest/5 text-iw-forest border-iw-forest/20",
      warning: "bg-iw-gold/5 text-iw-gold border-iw-gold/20",
      blocked: "bg-iw-red/5 text-iw-red border-iw-red/20",
    };

    const handlePrimaryAction = async () => {
      setIsActing(true);
      try {
        await act.primaryAction.onClick();
      } finally {
        setIsActing(false);
      }
    };

    return (
      <div
        ref={ref}
        className={cn(
          "flex flex-col gap-3 p-6 rounded-lg border",
          stateColorMap[see.state],
          "transition-all duration-200",
          "hover:shadow-md",
          className
        )}
      >
        {/* ─── Row: See | Read | Act (Horizontal Stretch) ─── */}
        <div className="flex gap-8">
          {/* SECTION 1: SEE & OBTAIN (Left) */}
          <div className="flex-1 min-w-0">
            <div className="flex items-start gap-3 mb-2">
              {stateIconMap[see.state]}
              <div className="flex-1 min-w-0">
                <h3 className="font-dm-serif text-base font-semibold text-iw-ink truncate">
                  {see.title}
                </h3>
                {see.description && (
                  <p className="text-sm text-iw-ink-muted truncate">{see.description}</p>
                )}
              </div>
            </div>
            {see.signals && see.signals.length > 0 && (
              <div className="flex gap-2 flex-wrap mt-2">
                {see.signals.slice(0, 2).map((signal, i) => (
                  <Badge key={i} variant="outline" className="text-xs">
                    {signal}
                  </Badge>
                ))}
                {see.signals.length > 2 && (
                  <Badge variant="ghost" className="text-xs">
                    +{see.signals.length - 2} more
                  </Badge>
                )}
              </div>
            )}
          </div>

          {/* SECTION 2: READ (Middle) */}
          <div className="flex-1 min-w-0">
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Brain className="h-4 w-4 text-iw-forest-mid flex-shrink-0" />
                <p className="text-xs font-medium text-iw-ink-muted uppercase tracking-wide">
                  Twin Reasoning
                </p>
              </div>
              <p className="text-sm text-iw-ink leading-relaxed">{read.thinking}</p>
              <div className="text-xs text-iw-ink-muted pt-1">{read.understanding}</div>
              {read.citations && read.citations.length > 0 && (
                <div className="text-xs text-iw-gold pt-2 space-y-1">
                  {read.citations.map((c, i) => (
                    <div key={i}>
                      <span className="font-medium">{c.label}:</span> {c.source}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* SECTION 3: ACT (Right) */}
          <div className="flex-shrink-0 flex flex-col gap-2 items-end">
            <div
              className={cn(
                "text-xs font-medium px-2 py-1 rounded border",
                validationColorMap[read.validationStatus]
              )}
            >
              {read.validationMessage}
            </div>
            <Button
              onClick={handlePrimaryAction}
              disabled={act.primaryAction.disabled || isActing || read.validationStatus === "blocked"}
              size="sm"
              className={cn(
                "whitespace-nowrap",
                read.validationStatus === "blocked" && "opacity-50 cursor-not-allowed"
              )}
            >
              {isActing ? (
                <span className="animate-spin">◌</span>
              ) : (
                act.primaryAction.icon || <ChevronRight className="h-4 w-4" />
              )}
              {act.primaryAction.label}
            </Button>
            {act.secondaryActions && act.secondaryActions.length > 0 && (
              <div className="text-xs space-y-1">
                {act.secondaryActions.map((action, i) => (
                  <button
                    key={i}
                    onClick={action.onClick}
                    className="block text-iw-gold hover:underline"
                  >
                    {action.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* ─── Section 4: TRACE (Footer) ─── */}
        {trace && (
          <div className="pt-3 border-t border-iw-rule/20 flex items-center justify-between text-xs text-iw-ink-muted">
            <div className="space-x-2">
              {trace.lastAction && <span>Last: {trace.lastAction}</span>}
              {trace.actor && <span>by {trace.actor}</span>}
              {trace.timestamp && <span>{trace.timestamp}</span>}
            </div>
            {trace.approvalToken && (
              <code className="bg-iw-paper-deep px-2 py-1 rounded font-mono text-xs">
                {trace.approvalToken.slice(0, 16)}...
              </code>
            )}
          </div>
        )}
      </div>
    );
  }
);

EntityStretch.displayName = "EntityStretch";
