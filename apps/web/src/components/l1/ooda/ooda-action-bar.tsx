/**
 * OODA Action Bar — §14 / §13.3 Spec + Canonical Architecture
 *
 * The universal four-button grammar across every L1 User Workbench:
 *
 *   OBSERVE → Store in Spine
 *   ORIENT  → Retrieve context
 *   DECIDE  → Prepare an option
 *   ACT     → Approve an action plan
 *
 * Governing doctrine:
 * - Twin never receives a direct Act button
 * - “Approve action plan” approves an ExecutionPlan, not an AI message
 * - These 4 buttons are the interaction grammar, not domain-specific actions
 */

import { useState } from "react";
import {
  Save,
  MessageSquare,
  Brain,
  CheckCircle2,
  Shield,
  Loader2,
  ChevronDown,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

// ─── Types ───────────────────────────────────────────────────────────────────

export type OodaPhase = "OBSERVE" | "ORIENT" | "DECIDE" | "ACT";

export interface OodaAction {
  phase: OodaPhase;
  label: string;
  shortLabel: string;
  icon: React.ReactNode;
  description: string;
  disabled?: boolean;
  badge?: number;
}

export interface OodaActionBarProps {
  /** Available actions derived from active context + capability fabric */
  actions: OodaAction[];
  /** Called with the selected phase */
  onAction: (phase: OodaPhase) => void;
  /** Current execution state for ACT phase */
  executionState?: "idle" | "awaiting-approval" | "executing" | "completed" | "failed";
  className?: string;
}

// ─── Phase Metadata ──────────────────────────────────────────────────────────

const PHASE_CONFIG: Record<
  OodaPhase,
  {
    primaryColor: string;
    bgColor: string;
    borderColor: string;
    hoverBg: string;
    defaultIcon: React.ReactNode;
  }
> = {
  OBSERVE: {
    primaryColor: "text-[var(--iw-forest)]",
    bgColor: "bg-[var(--iw-forest)]/10",
    borderColor: "border-[var(--iw-forest)]/20",
    hoverBg: "hover:bg-[var(--iw-forest)]/15",
    defaultIcon: <Save className="w-4 h-4" />,
  },
  ORIENT: {
    primaryColor: "text-blue-600",
    bgColor: "bg-blue-50",
    borderColor: "border-blue-200",
    hoverBg: "hover:bg-blue-100",
    defaultIcon: <MessageSquare className="w-4 h-4" />,
  },
  DECIDE: {
    primaryColor: "text-amber-600",
    bgColor: "bg-amber-50",
    borderColor: "border-amber-200",
    hoverBg: "hover:bg-amber-100",
    defaultIcon: <Brain className="w-4 h-4" />,
  },
  ACT: {
    primaryColor: "text-violet-600",
    bgColor: "bg-violet-50",
    borderColor: "border-violet-200",
    hoverBg: "hover:bg-violet-100",
    defaultIcon: <CheckCircle2 className="w-4 h-4" />,
  },
};

// ─── Action Button ───────────────────────────────────────────────────────────

function OodaButton({ action, onClick, disabled }: { action: OodaAction; onClick: () => void; disabled?: boolean }) {
  const phaseConfig = PHASE_CONFIG[action.phase];

  return (
    <Button
      variant="outline"
      className={cn(
        "flex items-center gap-2 h-9 px-3 rounded-lg border transition-colors",
        phaseConfig.bgColor,
        phaseConfig.borderColor,
        phaseConfig.hoverBg,
        disabled && "opacity-50 cursor-not-allowed"
      )}
      onClick={onClick}
      disabled={disabled ?? action.disabled}
    >
      <span className={cn("flex-shrink-0", phaseConfig.primaryColor)}>{action.icon}</span>
      <span className="hidden sm:inline text-sm font-medium">{action.label}</span>
      <span className="sm:hidden text-sm font-medium">{action.shortLabel}</span>
      {action.badge !== undefined && action.badge > 0 && (
        <Badge
          variant="secondary"
          className="h-4 min-w-4 px-1 text-[10px] ml-1"
        >
          {action.badge}
        </Badge>
      )}
    </Button>
  );
}

// ─── Quick ACT Action ────────────────────────────────────────────────────────

function QuickActButton({ phase, onClick, executionState }: { phase: OodaPhase; onClick: () => void; executionState?: string }) {
  const config = PHASE_CONFIG[phase];

  if (executionState === "awaiting-approval") {
    return (
      <Button
        className="flex items-center gap-2 h-9 px-4 rounded-lg bg-violet-600 text-white hover:bg-violet-700"
        onClick={onClick}
      >
        <Shield className="w-4 h-4" />
        <span className="text-sm font-medium">Approve</span>
      </Button>
    );
  }

  if (executionState === "executing") {
    return (
      <Button disabled className="flex items-center gap-2 h-9 px-4 rounded-lg bg-violet-50 text-violet-600 border border-violet-200">
        <Loader2 className="w-4 h-4 animate-spin" />
        <span className="text-sm font-medium">Executing...</span>
      </Button>
    );
  }

  return (
    <Button
      variant="outline"
      className={cn(
        "flex items-center gap-2 h-9 px-4 rounded-lg border transition-colors",
        config.bgColor,
        config.borderColor,
        config.hoverBg
      )}
      onClick={onClick}
    >
      <CheckCircle2 className="w-4 h-4 text-violet-600" />
      <span className="text-sm font-medium">Approve action plan</span>
    </Button>
  );
}

// ─── Main Component ──────────────────────────────────────────────────────────

export function OodaActionBar({ actions, onAction, executionState = "idle", className }: OodaActionBarProps) {
  const actAction = actions.find((a) => a.phase === "ACT");
  const otherActions = actions.filter((a) => a.phase !== "ACT");

  return (
    <div
      className={cn(
        "flex items-center gap-2 p-2 rounded-xl bg-white border border-border shadow-sm",
        className
      )}
    >
      {/* OODA Label */}
      <span className="text-[10px] font-medium text-muted-foreground px-1 hidden md:inline">
        OODA
      </span>

      {/* Observe / Orient / Decide */}
      <div className="flex items-center gap-1.5">
        {otherActions.map((action) => (
          <OodaButton
            key={action.phase}
            action={action}
            onClick={() => onAction(action.phase)}
          />
        ))}
      </div>

      {/* Separator */}
      <div className="w-px h-6 bg-border mx-1" />

      {/* ACT — primary action */}
      {actAction && (
        <QuickActButton
          phase={actAction.phase}
          onClick={() => onAction(actAction.phase)}
          executionState={executionState}
        />
      )}

      {/* OODA mini status indicator */}
      <div className="hidden lg:flex items-center gap-1 ml-auto pl-2">
        {(["OBSERVE", "ORIENT", "DECIDE", "ACT"] as const).map((phase, i) => (
          <div key={phase} className="flex items-center gap-1">
            {i > 0 && <div className="w-4 h-px bg-border" />}
            <div
              className={cn(
                "w-1.5 h-1.5 rounded-full",
                actions.some((a) => a.phase === phase)
                  ? PHASE_CONFIG[phase].primaryColor.replace("text-", "bg-")
                  : "bg-gray-300"
              )}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
