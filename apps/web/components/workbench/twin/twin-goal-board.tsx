"use client";

/**
 * Twin Goal Board
 *
 * Visualizes active goals coordinated by Spine Twin, including completion status,
 * priority, entity anchors, and delegated executive authority.
 */

import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Target, Clock, ArrowRight, ShieldCheck, CheckCircle2, AlertTriangle } from "lucide-react";
import type { TwinGoal, TwinPlanStep } from "@spineworkspace/contracts";

export interface TwinGoalBoardProps {
  goal: TwinGoal;
  steps: TwinPlanStep[];
  className?: string;
}

export function TwinGoalBoard({ goal, steps, className }: TwinGoalBoardProps) {
  const completedSteps = steps.filter((s) => s.status === "completed").length;
  const totalSteps = steps.length;
  const progressPercent = totalSteps > 0 ? Math.round((completedSteps / totalSteps) * 100) : 0;

  return (
    <Card
      className={cn(
        "border border-indigo-500/20 bg-indigo-50/30 dark:bg-indigo-950/20 rounded-2xl overflow-hidden",
        className
      )}
      data-testid="twin-goal-board"
    >
      <CardContent className="p-5 space-y-4">
        {/* Top Header */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600/10 text-indigo-600 dark:text-indigo-400">
              <Target className="h-4 w-4" />
            </div>
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-indigo-900 dark:text-indigo-300">
                Active Goal & Objective
              </span>
              <p className="text-[11px] text-muted-foreground">{goal.owner}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Badge
              variant="outline"
              className={cn(
                "text-xs font-semibold uppercase px-2 py-0.5",
                goal.priority === "p0" && "border-rose-500/40 text-rose-600 dark:text-rose-400 bg-rose-50/50 dark:bg-rose-950/20",
                goal.priority === "p1" && "border-amber-500/40 text-amber-600 dark:text-amber-400 bg-amber-50/50 dark:bg-amber-950/20"
              )}
            >
              {goal.priority} Priority
            </Badge>

            <Badge variant="secondary" className="text-xs font-medium capitalize">
              {goal.status.replace("_", " ")}
            </Badge>
          </div>
        </div>

        {/* Goal Title & Description */}
        <div className="space-y-1.5">
          <h2 className="text-lg font-bold text-foreground leading-snug">{goal.title}</h2>
          <p className="text-xs text-muted-foreground leading-relaxed">{goal.description}</p>
        </div>

        {/* Progress Bar & Entity Anchor */}
        <div className="space-y-2 pt-1 border-t border-indigo-500/10">
          <div className="flex items-center justify-between text-xs">
            <div className="flex items-center gap-2">
              <span className="font-semibold text-foreground">Plan Execution Progress</span>
              <span className="text-muted-foreground">
                ({completedSteps} of {totalSteps} steps completed)
              </span>
            </div>
            <span className="font-bold text-indigo-600 dark:text-indigo-400">
              {progressPercent}%
            </span>
          </div>

          <div className="h-2 w-full rounded-full bg-indigo-200/50 dark:bg-indigo-900/50 overflow-hidden">
            <div
              className="h-full bg-indigo-600 dark:bg-indigo-400 transition-all duration-500 rounded-full"
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          <div className="flex items-center justify-between text-[11px] text-muted-foreground pt-1">
            <span className="font-mono">Anchor: {goal.targetEntityRef || "General Workspace"}</span>
            <span>Started: {goal.startedAt}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
