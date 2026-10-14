"use client";

/**
 * Twin Work Graph
 *
 * Visualizes the multi-agent task execution DAG coordinated by Spine Twin.
 * Displays step dependencies, assigned specialized agent roles, governance policies,
 * and cryptographic execution receipts.
 */

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Workflow,
  CheckCircle2,
  Clock,
  ShieldCheck,
  ArrowDown,
  AlertCircle,
  ExternalLink,
} from "lucide-react";
import type { TwinPlanStep } from "@spineworkspace/contracts";

export interface TwinWorkGraphProps {
  steps: TwinPlanStep[];
  onApproveStep?: (stepId: string) => void;
  onRejectStep?: (stepId: string) => void;
  className?: string;
}

export function TwinWorkGraph({ steps, onApproveStep, onRejectStep, className }: TwinWorkGraphProps) {
  return (
    <div className={cn("space-y-4", className)} data-testid="twin-work-graph">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Workflow className="h-4 w-4 text-indigo-500" />
          <h3 className="text-sm font-bold text-foreground">Multi-Agent Execution DAG</h3>
        </div>
        <span className="text-xs text-muted-foreground">{steps.length} Sequenced Tasks</span>
      </div>

      {steps.length === 0 ? (
        <div
          className="p-8 text-center text-xs text-muted-foreground border border-dashed rounded-xl bg-muted/10"
          data-testid="zero-fabrication-dag-empty"
        >
          No active multi-agent execution steps in DAG (Rule R11: Zero fabrication). Assign a goal above or select an entity from Workbench to orchestrate specialized agents.
        </div>
      ) : (
        <div className="space-y-3">
        {steps.map((step, idx) => {
          const isCompleted = step.status === "completed";
          const isAwaiting = step.status === "awaiting_approval";
          const isRunning = step.status === "running";
          const isFailed = step.status === "failed";

          return (
            <div key={step.id} className="relative">
              {idx > 0 && (
                <div className="flex justify-center -my-1 py-1">
                  <ArrowDown className="h-3.5 w-3.5 text-muted-foreground/40" />
                </div>
              )}

              <div
                className={cn(
                  "rounded-xl border p-4 transition-all duration-200",
                  isCompleted && "border-emerald-500/30 bg-emerald-500/5",
                  isAwaiting && "border-amber-500/40 bg-amber-500/5 ring-1 ring-amber-500/30",
                  isRunning && "border-indigo-500/40 bg-indigo-500/5",
                  isFailed && "border-destructive/40 bg-destructive/5 ring-1 ring-destructive/20",
                  !isCompleted && !isAwaiting && !isRunning && !isFailed && "border-border/60 bg-card/40 opacity-70"
                )}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div className="mt-0.5">
                      {isCompleted ? (
                        <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                      ) : isAwaiting ? (
                        <ShieldCheck className="h-4 w-4 text-amber-500 shrink-0" />
                      ) : isFailed ? (
                        <AlertCircle className="h-4 w-4 text-destructive shrink-0" />
                      ) : (
                        <Clock className="h-4 w-4 text-muted-foreground shrink-0" />
                      )}
                    </div>

                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm text-foreground">
                          Step {step.stepNumber}: {step.title}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                        <Badge variant="outline" className="font-mono text-[10px] py-0 px-1.5">
                          @{step.assignedAgent}
                        </Badge>

                        {step.policyRef && (
                          <span className="text-[11px] font-mono text-muted-foreground">
                            Policy: {step.policyRef}
                          </span>
                        )}

                        {step.actionRef && (
                          <span className="text-[11px] font-mono text-muted-foreground">
                            Action: {step.actionRef}
                          </span>
                        )}
                      </div>

                      {step.outputSummary && (
                        <p className="mt-2 text-xs text-foreground/90 bg-background/80 rounded-lg p-2.5 border border-border/40">
                          {step.outputSummary}
                        </p>
                      )}

                      {step.receiptId && (
                        <div className="mt-2 inline-flex items-center gap-1.5 rounded-md bg-emerald-500/10 px-2 py-1 text-[11px] font-mono text-emerald-700 dark:text-emerald-300">
                          <ShieldCheck className="h-3 w-3" />
                          <span>Receipt: {step.receiptId}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="shrink-0 flex items-center gap-2">
                    <Badge
                      variant="secondary"
                      className={cn(
                        "text-xs capitalize font-medium",
                        isCompleted && "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
                        isAwaiting && "bg-amber-500/10 text-amber-700 dark:text-amber-300",
                        isRunning && "bg-indigo-500/10 text-indigo-700 dark:text-indigo-300",
                        isFailed && "bg-destructive/10 text-destructive font-medium"
                      )}
                    >
                      {step.status.replace("_", " ")}
                    </Badge>

                    {isAwaiting && (
                      <div className="flex items-center gap-1.5">
                        {onRejectStep && (
                          <Button
                            variant="outline"
                            size="sm"
                            className="h-7 text-xs border-destructive/40 text-destructive hover:bg-destructive/10 font-medium"
                            onClick={() => onRejectStep(step.id)}
                          >
                            Reject
                          </Button>
                        )}
                        {onApproveStep && (
                          <Button
                            size="sm"
                            className="h-7 text-xs bg-amber-600 hover:bg-amber-700 text-white font-medium"
                            onClick={() => onApproveStep(step.id)}
                          >
                            Approve & Execute
                          </Button>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
        </div>
      )}
    </div>
  );
}
