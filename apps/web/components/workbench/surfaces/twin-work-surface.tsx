"use client";

/**
 * Twin Work Surface (S3 — Full Working Mode)
 *
 * Full operating surface for Spine Twin.
 * "Spine Twin is not a sidebar assistant; it is the user's primary AI interaction
 * and coordination counterpart operating in its own full workspace surface."
 *
 * Coordinates specialized sub-agents (Spine Schema Agent, Adaptive Autotuner,
 * Domain Specialist Agent, Triage Bot, Context Assembly & Discovery, Hermes)
 * through structured work contracts, goal tracking, execution DAG, artifact inspection,
 * and cryptographic Hermes execution receipts.
 */

import { useState, useCallback } from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Bot,
  Brain,
  ShieldCheck,
  Target,
  ArrowLeft,
  Sparkles,
  Layers,
  Database,
  FileText,
} from "lucide-react";
import type {
  TwinGoal,
  TwinPlanStep,
  TwinSpecializedAgent,
  TwinBusinessContextItem,
} from "@spineworkspace/contracts";
import type { SelectedEntity } from "@/components/projections/projection-shell";
import { TwinIntentComposer } from "../twin/twin-intent-composer";
import { TwinGoalBoard } from "../twin/twin-goal-board";
import { TwinWorkGraph } from "../twin/twin-work-graph";
import { AgentActivity } from "../twin/agent-activity";
import { ExecutionTimeline } from "../twin/execution-timeline";
import { ArtifactInspector } from "../twin/artifact-inspector";

export interface TwinWorkSurfaceProps {
  onBackToWorkbench?: () => void;
  focalContext?: SelectedEntity | null;
  onClearFocalContext?: () => void;
  steps?: TwinPlanStep[];
  onStepsChange?: (steps: TwinPlanStep[]) => void;
  receiptId?: string | null;
  onReceiptIdChange?: (receiptId: string | null) => void;
  className?: string;
}

const DEFAULT_GOAL: TwinGoal = {
  id: "goal_renewal_acme_2026",
  title: "Analyze Customer Renewal Exposure & Prepare Governed Extension",
  description:
    "Assemble Acme Corp account telemetry, resolve Clause 14.2 data sovereignty prerequisites, draft commercial schedule, and submit for governed Hermes execution.",
  owner: "Human Authority (Delegated to Spine Twin)",
  targetEntityRef: "account:acme_corp",
  status: "in_progress",
  priority: "p0",
  startedAt: "15 minutes ago",
};

export const DEFAULT_TWIN_STEPS: TwinPlanStep[] = [
  {
    stepNumber: 1,
    id: "step-1",
    title: "Gather account telemetry & contractual context from Spine Fabric",
    assignedAgent: "context_assembly_agent",
    status: "completed",
    outputSummary: "Assembled 14 operational records across Salesforce, Stripe, and Zendesk via active context bundle.",
  },
  {
    stepNumber: 2,
    id: "step-2",
    title: "Identify contract renewal risks & clause dependencies",
    assignedAgent: "triage_bot",
    status: "completed",
    outputSummary: "Clause 14.2 sovereignty clause tagged. No unmitigated payment risks identified.",
  },
  {
    stepNumber: 3,
    id: "step-3",
    title: "Prepare 24-Month renewal intervention proposal & update Canvas document",
    assignedAgent: "domain_specialist_agent",
    status: "completed",
    outputSummary: "Generated 24-month renewal addendum and synchronized live table projection.",
  },
  {
    stepNumber: 4,
    id: "step-4",
    title: "Request human executive approval for Route B execution",
    assignedAgent: "spine_twin",
    status: "awaiting_approval",
    policyRef: "dec_approve_24m_renewal",
    actionRef: "crm.account.update",
  },
  {
    stepNumber: 5,
    id: "step-5",
    title: "Execute authorized contract signing & receipt chaining via Hermes",
    assignedAgent: "hermes_runtime",
    status: "pending",
    actionRef: "crm.deal.close",
  },
];

const SPECIALIZED_AGENTS: TwinSpecializedAgent[] = [
  {
    id: "ag-twin",
    name: "Spine Twin (Lead Counterpart)",
    role: "spine_twin",
    status: "running",
    currentTask: "Orchestrating Renewal Goal DAG & Human Approval Gateway",
    governanceBoundary: "Delegated Executive Context",
    lastActive: "Just now",
  },
  {
    id: "ag-schema",
    name: "Spine Schema Agent",
    role: "spine_schema_agent",
    status: "idle",
    currentTask: "Validating BridgeKeys & Neon relational foreign keys",
    governanceBoundary: "Schema Canon & Projection Contracts",
    lastActive: "2m ago",
  },
  {
    id: "ag-autotune",
    name: "Adaptive Autotuner",
    role: "adaptive_autotuner",
    status: "idle",
    currentTask: "Monitoring Route A vs Route B latency & cost tradeoffs",
    governanceBoundary: "Execution Path Optimization",
    lastActive: "4m ago",
  },
  {
    id: "ag-triage",
    name: "Triage Bot",
    role: "triage_bot",
    status: "idle",
    currentTask: "Ranking incoming telemetry signals against KPI thresholds",
    governanceBoundary: "Signal Priority Matrix",
    lastActive: "1m ago",
  },
  {
    id: "ag-assembly",
    name: "Context Assembly & Discovery Agent",
    role: "context_assembly_agent",
    status: "idle",
    currentTask: "Synthesizing multimodal R2 documents and vector embeddings",
    governanceBoundary: "Permitted Host Estate Scope",
    lastActive: "3m ago",
  },
  {
    id: "ag-hermes",
    name: "Hermes Execution Runtime",
    role: "hermes_runtime",
    status: "idle",
    currentTask: "Standing by for cryptographic Route B execution receipt signing",
    governanceBoundary: "Governed Capability Enforcement",
    lastActive: "5m ago",
  },
];

export function TwinWorkSurface({
  onBackToWorkbench,
  focalContext,
  onClearFocalContext,
  steps: stepsProp,
  onStepsChange,
  receiptId: receiptIdProp,
  onReceiptIdChange,
  className,
}: TwinWorkSurfaceProps) {
  const [goal, setGoal] = useState<TwinGoal>(DEFAULT_GOAL);
  const [internalSteps, setInternalSteps] = useState<TwinPlanStep[]>(DEFAULT_TWIN_STEPS);
  const [internalReceiptId, setInternalReceiptId] = useState<string | null>(null);
  const [denialEvidenceId, setDenialEvidenceId] = useState<string | null>(null);

  const steps = stepsProp !== undefined ? stepsProp : internalSteps;
  const receiptId = receiptIdProp !== undefined ? receiptIdProp : internalReceiptId;

  const handleApproveStep = useCallback(
    (stepId: string) => {
      setDenialEvidenceId(null);
      const rcp = receiptId || `rcp_hermes_twin_${Date.now().toString(36)}`;
      if (onReceiptIdChange) {
        onReceiptIdChange(rcp);
      } else {
        setInternalReceiptId(rcp);
      }

      const nextSteps = steps.map((step) => {
        if (step.id === stepId || step.stepNumber === 4) {
          return { ...step, status: "completed" as const, receiptId: rcp };
        }
        if (step.stepNumber === 5) {
          return {
            ...step,
            status: "completed" as const,
            receiptId: rcp,
            outputSummary: "Hermes executed Route B writeback and chained cryptographic audit receipt.",
          };
        }
        return step;
      });

      if (onStepsChange) {
        onStepsChange(nextSteps);
      } else {
        setInternalSteps(nextSteps);
      }
    },
    [receiptId, onReceiptIdChange, steps, onStepsChange]
  );

  const handleRejectStep = useCallback(
    (stepId: string) => {
      if (onReceiptIdChange) {
        onReceiptIdChange(null);
      } else {
        setInternalReceiptId(null);
      }
      const denId = `den_hermes_policy_${Date.now().toString(36)}`;
      setDenialEvidenceId(denId);

      const nextSteps = steps.map((step) => {
        if (step.id === stepId || step.stepNumber === 4) {
          return {
            ...step,
            status: "failed" as const,
            denialEvidenceId: denId,
            outputSummary: `Execution denied by human authority. Denial evidence logged: ${denId}. Downstream execution blocked.`,
          };
        }
        if (step.stepNumber === 5) {
          return {
            ...step,
            status: "failed" as const,
            outputSummary: "Blocked due to rejection of prerequisite Step 4.",
          };
        }
        return step;
      });

      if (onStepsChange) {
        onStepsChange(nextSteps);
      } else {
        setInternalSteps(nextSteps);
      }
    },
    [onReceiptIdChange, steps, onStepsChange]
  );

  const handleAssignGoal = useCallback((intent: string, tags: string[]) => {
    setGoal((prev) => ({
      ...prev,
      title: intent,
      startedAt: "Just now",
      status: "in_progress",
    }));
  }, []);

  return (
    <div
      className={cn("flex flex-col space-y-6 p-6 max-w-7xl mx-auto w-full", className)}
      data-testid="twin-work-surface"
    >
      {/* ── Surface Header ── */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border/80 pb-4">
        <div className="flex items-center gap-3">
          {onBackToWorkbench && (
            <Button
              variant="outline"
              size="sm"
              className="h-8 text-xs flex items-center gap-1.5"
              onClick={onBackToWorkbench}
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to Workbench</span>
            </Button>
          )}

          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-bold tracking-tight text-foreground">
                Spine Twin AI Counterpart
              </h2>
              <Badge variant="secondary" className="text-xs font-semibold bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20">
                S3 Spine Twin Surface
              </Badge>
            </div>
            <p className="text-xs text-muted-foreground mt-0.5">
              Governed multi-agent orchestration, context synthesis, and verifiable Hermes execution.
            </p>
          </div>
        </div>

        {/* Focal Context Badge if passed from S1 or S2 */}
        {focalContext && (
          <div className="flex items-center gap-2 bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-500/30 rounded-xl px-3 py-1.5 text-xs text-indigo-900 dark:text-indigo-200">
            <span className="font-semibold">Focal Context:</span>
            <span className="font-mono">{focalContext.name}</span>
            <Badge variant="outline" className="text-[10px] py-0 px-1 font-mono">
              {focalContext.type}
            </Badge>
            {onClearFocalContext && (
              <button
                type="button"
                aria-label="Clear focal context"
                className="ml-1 text-muted-foreground hover:text-foreground text-sm font-bold"
                onClick={onClearFocalContext}
              >
                ×
              </button>
            )}
          </div>
        )}
      </div>

      {/* ── Intent Composer ── */}
      <TwinIntentComposer
        onAssignGoal={handleAssignGoal}
        focalContextRef={focalContext ? `spine.${focalContext.type.toLowerCase()}:${focalContext.id}` : undefined}
      />

      {/* ── Active Goal Board ── */}
      <TwinGoalBoard goal={goal} steps={steps} />

      {/* ── Denial Audit Evidence Banner ── */}
      {denialEvidenceId && (
        <div
          className="flex items-center justify-between p-3.5 rounded-xl border border-destructive/40 bg-destructive/10 text-destructive text-xs"
          data-testid="denial-audit-banner"
        >
          <div className="flex items-center gap-2">
            <span className="font-bold">Execution Denied & Audited:</span>
            <span>Zero write receipts produced. Downstream tasks blocked.</span>
          </div>
          <span className="font-mono text-[11px] font-semibold">{denialEvidenceId}</span>
        </div>
      )}

      {/* ── Multi-Agent Execution DAG ── */}
      <TwinWorkGraph
        steps={steps}
        onApproveStep={handleApproveStep}
        onRejectStep={handleRejectStep}
      />

      {/* ── Background Sub-Agent Mesh Telemetry ── */}
      <AgentActivity agents={SPECIALIZED_AGENTS} />

      {/* ── Two-Column Bottom Grid: Artifacts & Hermes Receipts ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ArtifactInspector />
        <ExecutionTimeline />
      </div>
    </div>
  );
}
