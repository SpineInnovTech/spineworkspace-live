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

import { useState, useCallback, useMemo } from "react";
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
  TwinAgentRole,
} from "@spineworkspace/contracts";
import type { SelectedEntity } from "@/components/projections/projection-shell";
import { resolveRoleDomainTriad } from "@/lib/agents/role-domain-provisioner";
import { TwinIntentComposer } from "../twin/twin-intent-composer";
import { TwinGoalBoard } from "../twin/twin-goal-board";
import { TwinWorkGraph } from "../twin/twin-work-graph";
import { AgentActivity } from "../twin/agent-activity";
import { ExecutionTimeline } from "../twin/execution-timeline";
import { ArtifactInspector } from "../twin/artifact-inspector";
import {
  isValidReceiptFormat,
  verifyReceiptViaServerBoundary,
  type ReceiptVerificationResult,
} from "@/lib/capability/receipt-client";

export interface TwinWorkSurfaceProps {
  onBackToWorkbench?: () => void;
  focalContext?: SelectedEntity | null;
  onClearFocalContext?: () => void;
  steps?: TwinPlanStep[];
  onStepsChange?: (steps: TwinPlanStep[]) => void;
  receiptId?: string | null;
  onReceiptIdChange?: (receiptId: string | null) => void;
  domainId?: string;
  userRole?: string;
  className?: string;
}

export const UNASSIGNED_TWIN_GOAL: TwinGoal = {
  id: "goal_unassigned",
  title: "Awaiting Goal Assignment",
  description:
    "Spine Twin is standing by. Compose an intent above or select an operational entity from the Workbench to orchestrate multi-agent tasks.",
  owner: "Spine Twin Counterpart",
  status: "active",
  priority: "p2",
  startedAt: "Standing by",
};

export const DEFAULT_TWIN_STEPS: TwinPlanStep[] = [];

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
  domainId: domainIdProp,
  userRole,
  className,
}: TwinWorkSurfaceProps) {
  const [goal, setGoal] = useState<TwinGoal>(UNASSIGNED_TWIN_GOAL);
  const [internalSteps, setInternalSteps] = useState<TwinPlanStep[]>(() => stepsProp || DEFAULT_TWIN_STEPS);
  const [internalReceiptId, setInternalReceiptId] = useState<string | null>(() => receiptIdProp || null);
  const [denialEvidenceId, setDenialEvidenceId] = useState<string | null>(null);
  const [isExecuting, setIsExecuting] = useState(false);
  const [executionMessage, setExecutionMessage] = useState<string | null>(null);

  // Role × Domain Triad Resolution (Strict Zero Cross-Department Leakage)
  const triad = useMemo(() => {
    return resolveRoleDomainTriad(userRole, domainIdProp);
  }, [userRole, domainIdProp]);

  // Governed Sub-Agent Mesh: maps role-specialists and canonical core fleet
  const specializedAgents: TwinSpecializedAgent[] = useMemo(() => {
    const list: TwinSpecializedAgent[] = [];

    // 1. Primary Twin Counterpart
    if (triad.agents.primaryTwin) {
      list.push({
        id: "ag-twin",
        name: triad.agents.primaryTwin.name,
        role: "spine_twin",
        status: "running",
        currentTask: triad.agents.primaryTwin.description,
        governanceBoundary: "Delegated Executive Context",
        lastActive: "Just now",
      });
    } else {
      list.push({
        id: "ag-twin",
        name: "Spine Twin (Lead Counterpart)",
        role: "spine_twin",
        status: "running",
        currentTask: "Orchestrating Goal DAG & Human Approval Gateway",
        governanceBoundary: "Delegated Executive Context",
        lastActive: "Just now",
      });
    }

    // 2. Specialized Domain Fleet (Strictly filtered by role-mapped domain)
    for (const spec of triad.agents.domainSpecialists) {
      if (spec.id !== triad.agents.primaryTwin?.id) {
        list.push({
          id: `ag-${spec.id}`,
          name: spec.name,
          role: "domain_specialist_agent",
          status: "idle",
          currentTask: spec.description,
          governanceBoundary: `${spec.domain || triad.domain} Domain Specialist`,
          lastActive: "2m ago",
        });
      }
    }

    // 3. Core Governed System Fleet (Universal)
    list.push(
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
      }
    );

    return list;
  }, [triad]);

  const steps = stepsProp !== undefined && onStepsChange ? stepsProp : internalSteps;
  const receiptId = receiptIdProp !== undefined && onReceiptIdChange ? receiptIdProp : internalReceiptId;

  // Persist Twin Work to Authoritative Runtime (P0-6)
  const persistRuntimeWork = useCallback(
    async (currentGoal: TwinGoal, currentSteps: TwinPlanStep[], currentReceipt: string | null, currentDenial: string | null) => {
      try {
        await fetch("/api/twin/work", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            goal: currentGoal,
            steps: currentSteps,
            receiptId: currentReceipt,
            denialEvidenceId: currentDenial,
            domainId: domainIdProp || "account_success",
          }),
        });
      } catch {
        // Fallback gracefully if offline
      }
    },
    [domainIdProp]
  );

  const handleApproveStep = useCallback(
    async (stepId: string) => {
      setDenialEvidenceId(null);
      setExecutionMessage(null);
      setIsExecuting(true);

      const targetStep = steps.find((s) => s.id === stepId || s.stepNumber === 4);
      const actionRef = targetStep?.actionRef || "crm.account.update";
      const policyRef = targetStep?.policyRef || "dec_approve_execution";

      try {
        // Real Governed Capability Execution (P0-3)
        // Dispatches to /api/twin with action: 'approve' -> /api/capability/prepare -> Govern -> Hermes /execute
        const response = await fetch("/api/twin", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "approve",
            proposal: {
              action: actionRef,
              policy: policyRef,
              step_id: stepId,
              context_ref: focalContext?.id,
            },
          }),
        });

        const data = (await response.json().catch(() => null)) as Record<string, any> | null;

        if (!response.ok || !data?.success) {
          const errMsg =
            data?.error ||
            data?.detail?.error ||
            (response.status === 401 ? "Authentication required for Hermes execution" : `Governed execution rejected (Status ${response.status})`);
          const denId = `den_hermes_policy_${Date.now().toString(36)}`;
          setDenialEvidenceId(denId);
          setExecutionMessage(errMsg);

          const nextSteps = steps.map((step) => {
            if (step.id === stepId || step.stepNumber === 4) {
              return {
                ...step,
                status: "failed" as const,
                denialEvidenceId: denId,
                outputSummary: `Execution denied by governance policy: ${errMsg}. Denial evidence: ${denId}. Zero receipts produced.`,
              };
            }
            if (step.stepNumber === 5) {
              return {
                ...step,
                status: "failed" as const,
                outputSummary: "Downstream execution blocked due to policy failure.",
              };
            }
            return step;
          });

          if (onStepsChange) onStepsChange(nextSteps);
          else setInternalSteps(nextSteps);

          void persistRuntimeWork(goal, nextSteps, null, denId);
          return;
        }

        // Cryptographic receipt verification through server boundary (EXEC-01, SEC-01)
        const candidateReceipt =
          (data?.executed?.receipt as string) ||
          (data?.executed?.receipt_id as string) ||
          (data?.executed?.execution_id as string) ||
          (data?.receipt as string) ||
          (data?.receipt_id as string) ||
          data?.executed;

        const candidateReceiptId =
          typeof candidateReceipt === "string"
            ? candidateReceipt.split(".")[0]
            : (candidateReceipt?.receiptId as string) ||
              (candidateReceipt?.receipt_id as string) ||
              (candidateReceipt?.execution_id as string) ||
              (data?.executed?.receipt_id as string) ||
              (data?.executed?.execution_id as string) ||
              "";

        let verificationResult: ReceiptVerificationResult = {
          valid: isValidReceiptFormat(candidateReceiptId),
          receiptId: isValidReceiptFormat(candidateReceiptId) ? candidateReceiptId : null,
          cryptographicallyVerified: false,
          reconciled: false,
          verifiedAt: new Date().toISOString(),
        };

        // When candidate is present, delegate to server boundary for HMAC cryptographic verification
        if (candidateReceiptId) {
          try {
            const serverVerification = await verifyReceiptViaServerBoundary({
              receiptId: candidateReceiptId,
              signature:
                (data?.executed?.signature as string) ||
                (data?.signature as string) ||
                (typeof candidateReceipt === "object" && candidateReceipt !== null
                  ? ((candidateReceipt as Record<string, unknown>)?.signature as string)
                  : undefined),
              executionPayload: data?.executed,
            });
            if (serverVerification && typeof serverVerification.valid === "boolean") {
              verificationResult = serverVerification;
            }
          } catch {
            // Keep unverified fail-closed state if server endpoint is unreachable
          }
        }

        const hasValidReceipt =
          verificationResult.valid === true &&
          verificationResult.cryptographicallyVerified === true &&
          !!verificationResult.receiptId;
        const verifiedReceipt = verificationResult.receiptId || "";

        // Independent reconciliation check (provider reality matched expected effects)
        const isReconciled =
          data?.executed?.reconciliation?.state === "reconciled" ||
          data?.executed?.reconciliation?.matches === true ||
          data?.executed?.reconciled === true ||
          data?.reconciliation?.state === "reconciled" ||
          data?.reconciled === true;

        const isExecutionComplete =
          data?.executed?.complete === true ||
          data?.executed?.state === "completed" ||
          data?.success === true;

        if (!hasValidReceipt || !isReconciled || !isExecutionComplete) {
          const reason = !isReconciled
            ? "Execution reconciliation failed: provider reality did not match expected effects"
            : !hasValidReceipt
            ? `Hermes executed action but receipt verification failed: ${verificationResult.error || "invalid_receipt"}`
            : "Hermes execution marked incomplete";
          const denId = `den_reconciliation_${Date.now().toString(36)}`;
          setDenialEvidenceId(denId);
          setExecutionMessage(reason);

          const nextSteps = steps.map((step) => {
            if (step.id === stepId || step.stepNumber === 4) {
              return {
                ...step,
                status: "failed" as const,
                denialEvidenceId: denId,
                outputSummary: `Execution halted: ${reason}. Denial evidence: ${denId}. Zero receipts produced.`,
              };
            }
            if (step.stepNumber === 5) {
              return {
                ...step,
                status: "failed" as const,
                outputSummary: "Downstream execution blocked due to reconciliation failure.",
              };
            }
            return step;
          });

          if (onStepsChange) onStepsChange(nextSteps);
          else setInternalSteps(nextSteps);

          void persistRuntimeWork(goal, nextSteps, null, denId);
          return;
        }

        if (onReceiptIdChange) onReceiptIdChange(verifiedReceipt);
        else setInternalReceiptId(verifiedReceipt);

        const nextSteps = steps.map((step) => {
          if (step.id === stepId || step.stepNumber === 4) {
            return { ...step, status: "completed" as const, receiptId: verifiedReceipt };
          }
          if (step.stepNumber === 5) {
            return {
              ...step,
              status: "completed" as const,
              receiptId: verifiedReceipt,
              outputSummary: "Hermes executed Route B writeback and signed cryptographic audit receipt (reconciled).",
            };
          }
          return step;
        });

        if (onStepsChange) onStepsChange(nextSteps);
        else setInternalSteps(nextSteps);

        void persistRuntimeWork(goal, nextSteps, verifiedReceipt, null);
      } catch (err) {
        const errorMsg = err instanceof Error ? err.message : "Execution failed";
        const denId = `den_hermes_err_${Date.now().toString(36)}`;
        setDenialEvidenceId(denId);
        setExecutionMessage(errorMsg);

        const nextSteps = steps.map((step) => {
          if (step.id === stepId || step.stepNumber === 4) {
            return {
              ...step,
              status: "failed" as const,
              denialEvidenceId: denId,
              outputSummary: `Execution failed: ${errorMsg}. Zero receipts produced.`,
            };
          }
          return step;
        });

        if (onStepsChange) onStepsChange(nextSteps);
        else setInternalSteps(nextSteps);

        void persistRuntimeWork(goal, nextSteps, null, denId);
      } finally {
        setIsExecuting(false);
      }
    },
    [steps, onStepsChange, onReceiptIdChange, focalContext, goal, persistRuntimeWork]
  );

  const handleRejectStep = useCallback(
    (stepId: string) => {
      if (onReceiptIdChange) {
        onReceiptIdChange(null);
      } else {
        setInternalReceiptId(null);
      }
      const denId = `den_human_authority_${Date.now().toString(36)}`;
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

      void persistRuntimeWork(goal, nextSteps, null, denId);
    },
    [onReceiptIdChange, steps, onStepsChange, goal, persistRuntimeWork]
  );

  const handleAssignGoal = useCallback(
    (intent: string, tags: string[]) => {
      const newGoal: TwinGoal = {
        id: `goal_${Date.now().toString(36)}`,
        title: intent,
        description: `Multi-agent objective coordinated by Spine Twin for: ${intent}`,
        owner: "Human Authority (Delegated to Spine Twin)",
        targetEntityRef: focalContext ? `spine.${focalContext.type.toLowerCase()}:${focalContext.id}` : undefined,
        status: "in_progress",
        priority: tags.includes("p0") ? "p0" : "p1",
        startedAt: "Just now",
      };
      setGoal(newGoal);

      const initialTasks: TwinPlanStep[] = [
        {
          stepNumber: 1,
          id: `step-${Date.now()}-1`,
          title: `Gather operational telemetry and business context for: ${intent}`,
          assignedAgent: "context_assembly_agent",
          status: "pending",
        },
        {
          stepNumber: 2,
          id: `step-${Date.now()}-2`,
          title: "Triage risk indicators and verify policy dependencies",
          assignedAgent: "triage_bot",
          status: "pending",
        },
        {
          stepNumber: 3,
          id: `step-${Date.now()}-3`,
          title: "Synthesize domain proposal and update shared Canvas workspace",
          assignedAgent: "domain_specialist_agent",
          status: "pending",
        },
        {
          stepNumber: 4,
          id: `step-${Date.now()}-4`,
          title: "Executive Approval Gateway for governed execution",
          assignedAgent: "spine_twin",
          status: "awaiting_approval",
          policyRef: "dec_approve_execution",
          actionRef: "crm.account.update",
        },
        {
          stepNumber: 5,
          id: `step-${Date.now()}-5`,
          title: "Execute authorized writeback and sign cryptographic receipt via Hermes",
          assignedAgent: "hermes_runtime",
          status: "pending",
          actionRef: "crm.deal.close",
        },
      ];

      if (onStepsChange) {
        onStepsChange(initialTasks);
      } else {
        setInternalSteps(initialTasks);
      }

      void persistRuntimeWork(newGoal, initialTasks, null, null);
    },
    [focalContext, onStepsChange, persistRuntimeWork]
  );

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
            <span className="font-mono">{focalContext.name || focalContext.title}</span>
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

      {/* ── Pre-Wired Domain Workflows (Role × Domain Triad) ── */}
      {steps.length === 0 && triad.workflows.length > 0 && (
        <div className="rounded-xl border border-indigo-500/20 bg-indigo-500/5 p-4 space-y-3" data-testid="domain-workflows-banner">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-indigo-500" />
              <h4 className="text-xs font-bold text-foreground uppercase tracking-wider">
                Pre-Wired Workflows ({triad.domain})
              </h4>
            </div>
            <span className="text-[11px] text-muted-foreground">Select an authorized workflow to instantiate DAG</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2">
            {triad.workflows.map((wf) => (
              <button
                key={wf.id}
                type="button"
                onClick={() => {
                  const newSteps: TwinPlanStep[] = wf.steps.map((st, idx) => ({
                    stepNumber: idx + 1,
                    id: `${wf.id}-${st.id}`,
                    title: st.name,
                    assignedAgent: (st.role as TwinAgentRole) || "domain_specialist_agent",
                    status: idx === 0 ? "running" : "pending",
                    actionRef: st.tool || "crm.account.update",
                    policyRef: st.requiresApproval ? "dec_approve_execution" : "dec_read_only",
                    outputSummary: st.description,
                  }));
                  const newGoal: TwinGoal = {
                    id: `goal_${wf.id}_${Date.now().toString(36)}`,
                    title: wf.name,
                    description: wf.description,
                    owner: triad.agents.primaryTwin?.name || "Spine Twin Counterpart",
                    status: "active",
                    priority: "p1",
                    startedAt: "Just now",
                  };
                  setGoal(newGoal);
                  if (onStepsChange) onStepsChange(newSteps);
                  else setInternalSteps(newSteps);
                  void persistRuntimeWork(newGoal, newSteps, null, null);
                }}
                className="text-left p-2.5 rounded-lg border border-border/80 bg-card hover:border-indigo-500/40 hover:bg-card/80 transition-all text-xs space-y-1 shadow-2xs"
              >
                <div className="font-semibold text-foreground truncate">{wf.name}</div>
                <div className="text-[11px] text-muted-foreground line-clamp-1">{wf.description}</div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* ── Multi-Agent Execution DAG ── */}
      <TwinWorkGraph
        steps={steps}
        onApproveStep={handleApproveStep}
        onRejectStep={handleRejectStep}
      />

      {/* ── Background Sub-Agent Mesh Telemetry ── */}
      <AgentActivity agents={specializedAgents} />

      {/* ── Two-Column Bottom Grid: Artifacts & Hermes Receipts ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ArtifactInspector />
        <ExecutionTimeline />
      </div>
    </div>
  );
}
