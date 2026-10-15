"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import {
  Bot,
  Brain,
  CheckCircle2,
  Clock,
  Sparkles,
  ArrowRight,
  FileText,
  ShieldCheck,
  Play,
  RotateCw,
  Layers,
  FileCode,
  Download,
  ExternalLink,
  ChevronRight,
  AlertCircle,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";

export interface TwinModeProps {
  onOpenCanvas?: () => void;
  className?: string;
}

interface PlanStep {
  id: string;
  title: string;
  status: "completed" | "in_progress" | "pending";
}

const STEPS: PlanStep[] = [
  { id: "s1", title: "Context collected from CRM, documents and tickets", status: "completed" },
  { id: "s2", title: "Renewal risks analyzed", status: "completed" },
  { id: "s3", title: "Expansion opportunities identified", status: "completed" },
  { id: "s4", title: "Preparing intervention plan", status: "in_progress" },
  { id: "s5", title: "Awaiting your review and approval", status: "pending" },
];

const ARTIFACTS = [
  { id: "art-1", title: "Renewal Analysis", pages: "12 pages", status: "Final", type: "pdf" },
  { id: "art-2", title: "Risk Assessment", pages: "6 pages", status: "Final", type: "pdf" },
  { id: "art-3", title: "Intervention Plan", pages: "Draft", status: "Review Required", type: "doc" },
  { id: "art-4", title: "Executive Summary", pages: "Draft", status: "Draft", type: "doc" },
];

const AGENT_ACTIVITIES = [
  {
    agent: "Context Assembly Agent",
    action: "Collected account context from CRM & tickets",
    time: "2m ago",
    status: "done",
  },
  {
    agent: "Account Success Agent",
    action: "Analyzed customer health score & usage drop",
    time: "5m ago",
    status: "done",
  },
  {
    agent: "Knowledge Agent",
    action: "Retrieved contract documents & Clause 14.2",
    time: "8m ago",
    status: "done",
  },
  {
    agent: "Evaluation Agent",
    action: "Validated SLA compliance & expansion capacity",
    time: "12m ago",
    status: "done",
  },
];

export function TwinMode({ onOpenCanvas, className }: TwinModeProps) {
  const [steps, setSteps] = useState<PlanStep[]>(STEPS);
  const [reviewDialogOpen, setReviewDialogOpen] = useState(false);
  const [isApproved, setIsApproved] = useState(false);

  const completedCount = steps.filter((s) => s.status === "completed").length;
  const progressPercent = Math.round((completedCount / steps.length) * 100);

  const handleApprovePlan = () => {
    setIsApproved(true);
    setSteps((prev) =>
      prev.map((s) =>
        s.id === "s4" || s.id === "s5" ? { ...s, status: "completed" } : s
      )
    );
    setReviewDialogOpen(false);
  };

  return (
    <div
      className={cn("space-y-6 p-6 max-w-7xl mx-auto w-full", className)}
      data-testid="twin-mode"
    >
      {/* ── Title Bar ── */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-border/80">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold tracking-tight text-foreground">
              Renewal Planning — Active Work
            </h1>
            <Badge
              variant="outline"
              className={cn(
                "text-xs font-semibold px-2.5 py-0.5",
                isApproved
                  ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/20"
                  : "bg-indigo-500/10 text-indigo-600 border-indigo-500/20"
              )}
            >
              {isApproved ? "Approved & Completed" : "In Progress"}
            </Badge>
          </div>
          <p className="text-xs text-muted-foreground mt-0.5">
            AI coordination, plans, agent work and artifacts
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={onOpenCanvas}
            className="h-8 text-xs font-medium gap-1.5"
            data-testid="btn-open-canvas-from-twin"
          >
            <FileText className="size-3.5 text-primary" />
            <span>Open in Canvas</span>
          </Button>

          <Button
            size="sm"
            onClick={() => setReviewDialogOpen(true)}
            className="h-8 text-xs font-medium gap-1.5 bg-primary text-primary-foreground shadow-xs"
            data-testid="btn-review-plan"
          >
            <ShieldCheck className="size-3.5" />
            <span>{isApproved ? "View Receipt" : "Review Plan"}</span>
          </Button>
        </div>
      </div>

      {/* ── Two Column Layout (2/3 Active Work + 1/3 Agent Activity) ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column (2/3): Goal, Plan Progress, Steps & Artifacts */}
        <div className="lg:col-span-2 space-y-6">
          {/* Active Work Card */}
          <Card className="p-6 bg-card/70 border-border/80 shadow-xs space-y-6">
            {/* Goal Callout */}
            <div className="p-4 rounded-xl border border-indigo-500/20 bg-indigo-50/30 dark:bg-indigo-950/20 space-y-1">
              <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 flex items-center gap-1.5">
                <Brain className="size-3.5" />
                <span>Work Goal</span>
              </span>
              <p className="text-sm font-semibold text-foreground">
                Analyze renewal risks for Acme Corp and prepare an intervention plan.
              </p>
            </div>

            {/* Progress Bar */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-medium">
                <span className="text-muted-foreground">Progress</span>
                <span className="text-foreground font-bold">
                  {completedCount} / {steps.length} completed ({progressPercent}%)
                </span>
              </div>
              <Progress value={progressPercent} className="h-2" />
            </div>

            {/* Structured Plan Checklist */}
            <div className="space-y-2.5">
              <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Execution Steps
              </span>
              <div className="space-y-2">
                {steps.map((step) => {
                  const isDone = step.status === "completed";
                  const isCurrent = step.status === "in_progress";
                  return (
                    <div
                      key={step.id}
                      className={cn(
                        "flex items-center gap-3 p-3 rounded-lg border transition-all text-xs",
                        isDone && "bg-muted/30 border-border/60 text-foreground",
                        isCurrent && "bg-indigo-50/40 dark:bg-indigo-950/20 border-indigo-500/40 text-foreground ring-1 ring-indigo-500/30",
                        step.status === "pending" && "bg-muted/10 border-border/40 text-muted-foreground"
                      )}
                    >
                      <div className="shrink-0">
                        {isDone ? (
                          <CheckCircle2 className="size-4 text-emerald-600" />
                        ) : isCurrent ? (
                          <RotateCw className="size-4 text-indigo-600 animate-spin" />
                        ) : (
                          <div className="size-4 rounded-full border border-muted-foreground/40" />
                        )}
                      </div>
                      <span className={cn("font-medium flex-1", isDone && "line-through text-muted-foreground")}>
                        {step.title}
                      </span>
                      {isCurrent && (
                        <Badge variant="outline" className="text-[10px] bg-indigo-500/10 text-indigo-600 border-indigo-500/20">
                          Active
                        </Badge>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-border/60">
              <Button
                size="sm"
                onClick={() => setReviewDialogOpen(true)}
                className="h-8 text-xs font-medium gap-1.5 bg-primary text-primary-foreground"
              >
                <ShieldCheck className="size-3.5" />
                <span>Review Plan</span>
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={onOpenCanvas}
                className="h-8 text-xs font-medium gap-1.5 text-primary"
              >
                <FileText className="size-3.5" />
                <span>Open in Canvas</span>
              </Button>
            </div>
          </Card>

          {/* Artifacts List */}
          <Card className="p-5 bg-card/60 border-border/80 shadow-xs">
            <h3 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-1.5">
              <FileCode className="size-4 text-primary" />
              <span>Generated Artifacts</span>
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              {ARTIFACTS.map((art) => (
                <div
                  key={art.id}
                  className="p-3 rounded-lg border border-border/80 bg-muted/30 flex items-center justify-between hover:bg-muted/50 transition-colors"
                >
                  <div className="flex items-center gap-2.5">
                    <FileText className="size-4 text-indigo-500" />
                    <div>
                      <p className="font-semibold text-foreground">{art.title}</p>
                      <p className="text-[11px] text-muted-foreground">{art.pages}</p>
                    </div>
                  </div>
                  <Badge
                    variant="outline"
                    className={cn(
                      "text-[10px] font-medium",
                      art.status === "Final" && "bg-emerald-500/10 text-emerald-600 border-emerald-500/20",
                      art.status === "Review Required" && "bg-amber-500/10 text-amber-600 border-amber-500/20",
                      art.status === "Draft" && "bg-muted text-muted-foreground"
                    )}
                  >
                    {art.status}
                  </Badge>
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* Right Column (1/3): Agent Activity Stream */}
        <div className="space-y-6">
          <Card className="p-4 bg-card/60 border-border/80 shadow-xs">
            <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5 mb-3">
              <Bot className="size-3.5 text-indigo-500" />
              <span>Agent Activity</span>
            </h3>
            <div className="space-y-3 text-xs">
              {AGENT_ACTIVITIES.map((act) => (
                <div key={act.agent} className="p-2.5 rounded-lg bg-muted/40 space-y-1">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-bold text-indigo-600 dark:text-indigo-400">
                      {act.agent}
                    </span>
                    <span className="text-muted-foreground">{act.time}</span>
                  </div>
                  <p className="text-foreground text-[11px] leading-relaxed">{act.action}</p>
                  <div className="flex items-center gap-1 text-[10px] text-emerald-600 font-medium">
                    <CheckCircle2 className="size-2.5" />
                    <span>Completed</span>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>

      {/* Governed Review Dialog */}
      <Dialog open={reviewDialogOpen} onOpenChange={setReviewDialogOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-base">
              <ShieldCheck className="size-5 text-indigo-500" />
              <span>Governed Review: Renewal Plan Intervention</span>
            </DialogTitle>
            <DialogDescription className="text-xs">
              Review and authorize the intervention playbook for Acme Corp ($1.2M ARR).
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3 py-2 text-xs">
            <div className="p-3 rounded-lg border border-border bg-muted/30 space-y-2">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Target Account:</span>
                <span className="font-semibold text-foreground">Acme Corp ($1.2M ARR)</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Action Type:</span>
                <span className="font-mono text-primary font-medium">customer_success.intervention</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Governance Boundary:</span>
                <span className="text-emerald-600 font-semibold">Policy G-2026: Approved</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Execution Receipt:</span>
                <span className="font-mono text-[11px] text-muted-foreground">
                  {isApproved ? "receipt_exe_9f82d1c04a7b" : "Pending Human Signoff"}
                </span>
              </div>
            </div>

            <p className="text-muted-foreground text-[11px]">
              Authorizing this step triggers the Context Assembly Agent to update the Canvas document and notify stakeholder Sarah Chen.
            </p>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" size="sm" onClick={() => setReviewDialogOpen(false)}>
              Cancel
            </Button>
            <Button
              size="sm"
              onClick={handleApprovePlan}
              className="bg-emerald-600 hover:bg-emerald-700 text-white"
            >
              <CheckCircle2 className="size-3.5 mr-1" />
              <span>Approve & Execute</span>
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
