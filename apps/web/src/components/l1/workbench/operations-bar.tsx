/**
 * Operations Bar — Primary interaction surface for entity views.
 *
 * Renders available workspace operations as icon buttons.
 * Provider-agnostic: user sees "Call", "Email", "WhatsApp" — never "Twilio", "Gmail", "Meta".
 *
 * Architecture:
 *   Operations Bar → useWorkspaceOperations() → resolves capabilities → executes via plan
 */
"use client";

import { useState, useCallback } from "react";
import {
  Phone,
  Video,
  Mail,
  MessageCircle,
  MessageSquare,
  Hash,
  Calendar,
  UserPlus,
  Share2,
  Eye,
  CheckSquare,
  Bell,
  Clock,
  Bookmark,
  Upload,
  Paperclip,
  FileText,
  Download,
  TrendingUp,
  Ticket,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Brain,
  BarChart,
  PenTool,
  Lightbulb,
  MoreHorizontal,
  Loader2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  useWorkspaceOperations,
  type ResolvedOperation,
} from "@/lib/operations/use-workspace-operations";
import { useActiveContext } from "@/components/l1/workbench/active-context-provider";
import {
  prepareWorkbenchCapability,
  approveWorkbenchCapabilityPlan,
  type WorkbenchCapabilityPlan,
} from "@/lib/workbench-capabilities-client";

// ─── Icon Map ────────────────────────────────────────────────────────────────

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  Phone,
  Video,
  Mail,
  MessageCircle,
  MessageSquare,
  Hash,
  Calendar,
  UserPlus,
  Share2,
  Eye,
  CheckSquare,
  Bell,
  Clock,
  Bookmark,
  Upload,
  Paperclip,
  FileText,
  Download,
  TrendingUp,
  Ticket,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Brain,
  BarChart,
  PenTool,
  Lightbulb,
};

function getIcon(iconName: string) {
  return ICON_MAP[iconName] || MoreHorizontal;
}

// ─── Types ───────────────────────────────────────────────────────────────────

type OperationPhase = "idle" | "preparing" | "ready" | "approving" | "executed";

interface OperationsBarProps {
  className?: string;
  /** Maximum operations to show before "More..." */
  maxVisible?: number;
  /** Whether to show operation labels */
  showLabels?: boolean;
  /** Size variant */
  size?: "sm" | "md" | "lg";
}

// ─── Operation Button ────────────────────────────────────────────────────────

function OperationButton({
  operation,
  size,
  onExecute,
}: {
  operation: ResolvedOperation;
  size: "sm" | "md" | "lg";
  onExecute: (op: ResolvedOperation) => void;
}) {
  const Icon = getIcon(operation.icon);

  const sizeClasses = {
    sm: "h-7 w-7 text-xs",
    md: "h-9 w-9 text-sm",
    lg: "h-11 w-11 text-base",
  };

  return (
    <button
      onClick={() => onExecute(operation)}
      disabled={!operation.available}
      title={operation.available ? operation.label : operation.unavailableReason}
      className={cn(
        "flex items-center justify-center rounded-xl border transition-all",
        "hover:shadow-md active:scale-95",
        operation.available
          ? "border-border bg-card hover:border-primary/40 hover:bg-primary/5 text-foreground"
          : "border-border/50 bg-muted/30 text-muted-foreground cursor-not-allowed opacity-50",
        sizeClasses[size]
      )}
    >
      <Icon className="h-4 w-4" />
    </button>
  );
}

// ─── Operation Label Button ──────────────────────────────────────────────────

function OperationLabelButton({
  operation,
  onExecute,
}: {
  operation: ResolvedOperation;
  onExecute: (op: ResolvedOperation) => void;
}) {
  const Icon = getIcon(operation.icon);

  return (
    <button
      onClick={() => onExecute(operation)}
      disabled={!operation.available}
      title={operation.available ? undefined : operation.unavailableReason}
      className={cn(
        "flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-all",
        "hover:shadow-sm active:scale-[0.98]",
        operation.available
          ? "border-border bg-card hover:border-primary/40 hover:bg-primary/5 text-foreground"
          : "border-border/50 bg-muted/30 text-muted-foreground cursor-not-allowed opacity-50"
      )}
    >
      <Icon className="h-3.5 w-3.5" />
      <span>{operation.label}</span>
      {operation.provider && (
        <span className="text-[10px] text-muted-foreground ml-0.5">via {operation.provider}</span>
      )}
    </button>
  );
}

// ─── Execution Modal ─────────────────────────────────────────────────────────

function ExecutionModal({
  operation,
  phase,
  plan,
  error,
  onClose,
  onPrepare,
  onApprove,
}: {
  operation: ResolvedOperation;
  phase: OperationPhase;
  plan: WorkbenchCapabilityPlan | null;
  error: string | null;
  onClose: () => void;
  onPrepare: () => void;
  onApprove: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-xl">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold">{operation.label}</h3>
          <button onClick={onClose} className="rounded-lg p-1 hover:bg-muted transition-colors">
            <XCircle className="h-5 w-5" />
          </button>
        </div>

        {phase === "idle" && (
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Execute {operation.label} for the current entity?
            </p>
            {operation.provider && (
              <p className="text-xs text-muted-foreground">Provider: {operation.provider}</p>
            )}
            <button
              onClick={onPrepare}
              className="w-full rounded-xl bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
            >
              Prepare Plan
            </button>
          </div>
        )}

        {phase === "preparing" && (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-6 w-6 animate-spin text-primary" />
          </div>
        )}

        {phase === "ready" && plan && (
          <div className="space-y-4">
            <div className="rounded-xl bg-muted/50 p-4">
              <p className="text-xs font-medium text-muted-foreground mb-2">Review Plan</p>
              <div className="space-y-1">
                {Object.entries(plan.review).map(([key, value]) => (
                  <div key={key} className="flex justify-between text-sm">
                    <span className="text-muted-foreground">{key}</span>
                    <span className="font-medium">
                      {typeof value === "object" ? JSON.stringify(value) : String(value)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
            <p className="text-xs text-muted-foreground">
              Provider: {plan.provider} · Risk: {plan.risk}
            </p>
            <button
              onClick={onApprove}
              className="w-full rounded-xl bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
            >
              Approve & Execute
            </button>
          </div>
        )}

        {phase === "approving" && (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-6 w-6 animate-spin text-primary" />
          </div>
        )}

        {phase === "executed" && (
          <div className="text-center py-8">
            <CheckCircle className="h-12 w-12 text-green-500 mx-auto mb-4" />
            <p className="text-sm font-medium">Operation executed</p>
            <button
              onClick={onClose}
              className="mt-4 rounded-xl bg-muted px-4 py-2 text-sm font-medium hover:bg-muted/80 transition-colors"
            >
              Close
            </button>
          </div>
        )}

        {error && (
          <div className="mt-4 rounded-xl bg-destructive/10 p-3 text-sm text-destructive">
            {error}
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Operations Bar ──────────────────────────────────────────────────────────

export function OperationsBar({
  className,
  maxVisible = 8,
  showLabels = false,
  size = "md",
}: OperationsBarProps) {
  const { operations, quickActions, loading } = useWorkspaceOperations();
  const { context, latestEvent, publishContext } = useActiveContext();
  const [selectedOp, setSelectedOp] = useState<ResolvedOperation | null>(null);
  const [phase, setPhase] = useState<OperationPhase>("idle");
  const [plan, setPlan] = useState<WorkbenchCapabilityPlan | null>(null);
  const [error, setError] = useState<string | null>(null);

  const visibleOps = quickActions.slice(0, maxVisible);
  const overflowOps = quickActions.slice(maxVisible);

  const handleExecute = useCallback((op: ResolvedOperation) => {
    if (!op.available) return;
    setSelectedOp(op);
    setPhase("idle");
    setPlan(null);
    setError(null);
  }, []);

  const handlePrepare = useCallback(async () => {
    if (!selectedOp?.capabilityId) return;
    setPhase("preparing");
    setError(null);

    publishContext({
      route: latestEvent.route,
      viewId: latestEvent.viewId,
      contextType: latestEvent.contextType || context.entity?.type,
      contextId: latestEvent.contextId || context.contextId,
      entityType: latestEvent.entityType || context.entity?.type,
      entityId: latestEvent.entityId || context.entity?.id,
      workId: latestEvent.workId || context.work?.id,
      eventType: "capability.considered",
      metadata: { operationId: selectedOp.id, capabilityId: selectedOp.capabilityId },
    });

    try {
      const result = await prepareWorkbenchCapability(selectedOp.capabilityId, {});
      setPlan(result.plan);
      setPhase("ready");
    } catch (err) {
      setError("Failed to prepare plan");
      setPhase("idle");
    }
  }, [selectedOp, publishContext, latestEvent, context]);

  const handleApprove = useCallback(async () => {
    if (!plan) return;
    setPhase("approving");
    setError(null);

    try {
      await approveWorkbenchCapabilityPlan(plan.id);
      setPhase("executed");

      publishContext({
        route: latestEvent.route,
        viewId: latestEvent.viewId,
        contextType: latestEvent.contextType || context.entity?.type,
        contextId: latestEvent.contextId || context.contextId,
        entityType: latestEvent.entityType || context.entity?.type,
        entityId: latestEvent.entityId || context.entity?.id,
        workId: latestEvent.workId || context.work?.id,
        eventType: "work.completed",
        metadata: { operationId: selectedOp?.id, planId: plan.id },
      });
    } catch (err) {
      setError("Provider did not confirm the action");
      setPhase("ready");
    }
  }, [plan, selectedOp, publishContext, latestEvent, context]);

  if (loading) {
    return (
      <div className={cn("flex items-center gap-1.5", className)}>
        <div className="h-9 w-9 rounded-xl bg-muted animate-pulse" />
        <div className="h-9 w-9 rounded-xl bg-muted animate-pulse" />
        <div className="h-9 w-9 rounded-xl bg-muted animate-pulse" />
      </div>
    );
  }

  if (visibleOps.length === 0) {
    return null;
  }

  return (
    <>
      <div
        className={cn("flex items-center gap-1.5 flex-wrap", className)}
        role="toolbar"
        aria-label="Workspace operations"
      >
        {showLabels
          ? visibleOps.map((op) => (
              <OperationLabelButton key={op.id} operation={op} onExecute={handleExecute} />
            ))
          : visibleOps.map((op) => (
              <OperationButton key={op.id} operation={op} size={size} onExecute={handleExecute} />
            ))}

        {overflowOps.length > 0 && (
          <div className="relative group">
            <button
              className={cn(
                "flex items-center justify-center rounded-xl border border-border bg-card text-muted-foreground hover:bg-muted transition-all",
                size === "sm" && "h-7 w-7 text-xs",
                size === "md" && "h-9 w-9 text-sm",
                size === "lg" && "h-11 w-11 text-base"
              )}
            >
              <MoreHorizontal className="h-4 w-4" />
            </button>
            <div className="absolute top-full left-0 mt-1 hidden group-hover:block z-50">
              <div className="rounded-xl border border-border bg-card p-2 shadow-xl min-w-[160px]">
                {overflowOps.map((op) => {
                  const Icon = getIcon(op.icon);
                  return (
                    <button
                      key={op.id}
                      onClick={() => handleExecute(op)}
                      className="flex items-center gap-2 w-full rounded-lg px-2 py-1.5 text-sm hover:bg-muted transition-colors"
                    >
                      <Icon className="h-4 w-4" />
                      <span>{op.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>

      {selectedOp && (
        <ExecutionModal
          operation={selectedOp}
          phase={phase}
          plan={plan}
          error={error}
          onClose={() => setSelectedOp(null)}
          onPrepare={handlePrepare}
          onApprove={handleApprove}
        />
      )}
    </>
  );
}
