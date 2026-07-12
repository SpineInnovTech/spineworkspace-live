"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Calendar,
  Check,
  CheckCircle2,
  Loader2,
  Lock,
  Plug,
  PlayCircle,
  Rocket,
  UserPlus,
  Zap,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { PageHeader, PageShell } from "@/components/patterns/page-header";
import { StatusBadge } from "@/components/patterns/status-badge";
import { seedActivationStages } from "@/lib/data/seed/activation";
import { activationStepStatusMeta } from "@/lib/status-tone";
import type { ActivationStage, ActivationStepStatus } from "@/lib/data/types";
import { cn } from "@/lib/utils";

const quickActions = [
  { icon: Plug, label: "Add Connection", href: "/integrations" },
  { icon: PlayCircle, label: "Run Pipeline Now", href: "/pipeline" },
  { icon: UserPlus, label: "Invite Team Members", href: "/settings" },
];

export default function ActivationBridgePage() {
  const router = useRouter();
  const [stages, setStages] = useState<ActivationStage[]>(seedActivationStages);
  const [activeStageId, setActiveStageId] = useState(
    seedActivationStages.find((s) => s.status === "in_progress")?.id ?? seedActivationStages[0].id
  );
  const [activating, setActivating] = useState(false);

  const completedStages = stages.filter((s) => s.status === "complete").length;
  const totalTasks = stages.reduce((sum, s) => sum + s.tasks.length, 0);
  const completedTasks = stages.reduce((sum, s) => sum + s.tasks.filter((t) => t.status === "complete").length, 0);
  const overallPercent = Math.round((completedTasks / totalTasks) * 100);
  const healthScore = Math.round(60 + overallPercent * 0.4);
  const allComplete = completedStages === stages.length;
  const activeStage = stages.find((s) => s.id === activeStageId) ?? stages[0];

  function completeTask(stageId: string, taskId: string) {
    setStages((prev) =>
      prev.map((stage) => {
        if (stage.id !== stageId) return stage;
        const tasks = stage.tasks.map((t) => (t.id === taskId ? { ...t, status: "complete" as ActivationStepStatus } : t));
        const stageComplete = tasks.every((t) => t.status === "complete");
        return { ...stage, tasks, status: stageComplete ? "complete" : "in_progress" };
      })
    );
  }

  async function handleActivate() {
    setActivating(true);
    await new Promise((r) => setTimeout(r, 900));
    setActivating(false);
    router.push("/workbench");
  }

  return (
    <PageShell>
      <PageHeader
        eyebrow="Configuration · Workspace Activation"
        title="Activation Bridge"
        description="Compiles your configuration, connections, and user context into an active workspace, hydrating stage by stage."
      />

      <Card className="p-6">
        <div className="flex flex-wrap items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="flex size-14 items-center justify-center rounded-full bg-primary/10 text-primary">
              <Zap className="size-6" />
            </div>
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Workspace status</p>
              <h2 className="text-lg font-semibold text-foreground">
                {allComplete ? "Ready to activate" : "Activation in progress"}
              </h2>
              <p className="text-sm text-muted-foreground">
                {allComplete ? "Every stage is complete." : "You're doing great! Complete the remaining stages to fully activate."}
              </p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Activation health score</p>
            <p className="text-3xl font-semibold text-primary">{healthScore}<span className="text-base text-muted-foreground">/100</span></p>
          </div>
        </div>
        <div className="mt-5 flex items-center gap-3">
          <Progress value={overallPercent} className="h-2 flex-1" />
          <span className="shrink-0 text-sm font-medium text-muted-foreground">{completedStages} of {stages.length} stages</span>
        </div>
      </Card>

      {/* Stage tracker */}
      <div className="overflow-x-auto pb-2">
        <div className="flex min-w-[720px] items-center gap-2">
          {stages.map((stage, i) => {
            const isActive = stage.id === activeStageId;
            const isLocked = stage.status === "pending" && stages.slice(0, i).some((s) => s.status !== "complete");
            return (
              <div key={stage.id} className="flex flex-1 items-center">
                <button
                  onClick={() => !isLocked && setActiveStageId(stage.id)}
                  className={cn(
                    "flex w-full flex-col gap-2 rounded-xl border-2 p-3 text-left transition-colors",
                    isActive ? "border-primary bg-primary/5" : "border-border bg-card hover:border-primary/30",
                    isLocked && "opacity-60"
                  )}
                >
                  <div
                    className={cn(
                      "flex size-7 items-center justify-center rounded-full text-xs font-semibold",
                      stage.status === "complete" && "bg-primary text-primary-foreground",
                      stage.status === "in_progress" && "bg-primary/15 text-primary ring-2 ring-primary/30",
                      stage.status === "pending" && "bg-muted text-muted-foreground"
                    )}
                  >
                    {stage.status === "complete" ? <Check className="size-3.5" /> : isLocked ? <Lock className="size-3" /> : i + 1}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-foreground">{i + 1}. {stage.label}</p>
                    <p className="text-xs text-muted-foreground">{stage.description}</p>
                  </div>
                </button>
                {i < stages.length - 1 && <div className={cn("mx-1 h-0.5 w-4 shrink-0", stage.status === "complete" ? "bg-primary" : "bg-border")} />}
              </div>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_320px]">
        <div className="space-y-6">
          <Card className="p-5">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold text-foreground">Current Stage: {activeStage.label}</h2>
              <StatusBadge label={activationStepStatusMeta[activeStage.status].label} tone={activationStepStatusMeta[activeStage.status].tone} />
            </div>
            <p className="mt-1 text-sm text-muted-foreground">{activeStage.guidance}</p>
            <div className="mt-4 space-y-2.5">
              {activeStage.tasks.map((task) => {
                const meta = activationStepStatusMeta[task.status];
                const canAct = task.status !== "complete";
                return (
                  <div key={task.id} className="flex items-center gap-3 rounded-xl border border-border px-4 py-3">
                    <div className={cn("flex size-7 shrink-0 items-center justify-center rounded-full", task.status === "complete" ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground")}>
                      {task.status === "complete" ? <Check className="size-3.5" /> : <span className="text-xs">•</span>}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-foreground">{task.title}</p>
                      <p className="text-xs text-muted-foreground">{task.description}</p>
                    </div>
                    <StatusBadge label={meta.label} tone={meta.tone} className="hidden sm:inline-flex" />
                    {canAct && (
                      <Button size="sm" variant="outline" onClick={() => completeTask(activeStage.id, task.id)} className="shrink-0">
                        Mark done
                      </Button>
                    )}
                  </div>
                );
              })}
            </div>
          </Card>

          <Card className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center">
            <div className="flex size-14 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <BookOpen className="size-6" />
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-foreground">Stage guidance</h3>
              <p className="mt-1 text-sm text-muted-foreground">Key areas to focus on in the {activeStage.label} stage:</p>
              <ul className="mt-2 space-y-1">
                {activeStage.focusAreas.map((area) => (
                  <li key={area} className="flex items-center gap-2 text-sm text-foreground">
                    <Check className="size-3.5 text-emerald-500" /> {area}
                  </li>
                ))}
              </ul>
            </div>
          </Card>
        </div>

        {/* Right rail */}
        <div className="space-y-4">
          <Card className="p-5">
            <h3 className="text-sm font-semibold text-foreground">Activation progress</h3>
            <div className="mt-3 flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Overall progress</span>
              <span className="font-medium text-foreground">{overallPercent}%</span>
            </div>
            <Progress value={overallPercent} className="mt-1.5 h-1.5" />
            <dl className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between"><dt className="text-muted-foreground">Stages completed</dt><dd className="font-medium text-foreground">{completedStages} / {stages.length}</dd></div>
              <div className="flex justify-between"><dt className="text-muted-foreground">Tasks completed</dt><dd className="font-medium text-foreground">{completedTasks} / {totalTasks}</dd></div>
            </dl>
          </Card>

          <Card className="p-5">
            <h3 className="text-sm font-semibold text-foreground">Quick actions</h3>
            <div className="mt-3 space-y-1">
              {quickActions.map((action) => (
                <Link key={action.label} href={action.href} className="flex items-center gap-3 rounded-lg px-2 py-2 text-sm text-foreground hover:bg-accent/50">
                  <action.icon className="size-4 text-primary" />
                  <span className="flex-1">{action.label}</span>
                  <ArrowRight className="size-3.5 text-muted-foreground" />
                </Link>
              ))}
            </div>
          </Card>

          <Card className="flex items-start gap-3 p-5">
            <Calendar className="mt-0.5 size-4 shrink-0 text-primary" />
            <div>
              <h3 className="text-sm font-semibold text-foreground">Need help with activation?</h3>
              <p className="mt-1 text-xs text-muted-foreground">Book a call with our team or explore the activation guide.</p>
            </div>
          </Card>
        </div>
      </div>

      <Card className="flex flex-col items-center gap-3 bg-primary/5 p-8 text-center">
        <div className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <Rocket className="size-5" />
        </div>
        <h2 className="text-lg font-semibold text-foreground">
          {allComplete ? "Your workspace is ready to activate" : "Complete every stage to activate"}
        </h2>
        <p className="max-w-md text-sm text-muted-foreground">
          Activating opens your User Workbench — the primary surface for daily operating work.
        </p>
        <Button size="lg" disabled={!allComplete || activating} onClick={handleActivate} className="gap-2">
          {activating ? <Loader2 className="size-4 animate-spin" /> : <Rocket className="size-4" />}
          {activating ? "Activating…" : "Activate Workspace"}
        </Button>
        {!allComplete && (
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <CheckCircle2 className="size-3.5" /> Complete every task above to unlock activation
          </div>
        )}
      </Card>
    </PageShell>
  );
}
