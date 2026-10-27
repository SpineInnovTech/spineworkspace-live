"use client";

/**
 * Role-aware Workbench ribbon (GOAL · EVIDENCE · CONTROL) — shared across
 * all 13 domain Workbench / Canvas surfaces (Sidebar IA v3).
 */

import type { GoalsCanvasSlice } from "@spineworkspace/context-contracts";
import { cn } from "@/lib/utils";
import { ShieldCheck, Target, Link2 } from "lucide-react";
import { useGoalsContext } from "@/lib/hooks/use-goals-context";

export interface WorkbenchScopedContextRibbonProps {
  /** When DomainViewShell already assembled context:fetch, pass slice through — no second fetch. */
  goalsContext?: GoalsCanvasSlice | null;
  accountId?: string;
  domainLabel?: string;
  className?: string;
}

function primaryEvaluation(slice: GoalsCanvasSlice) {
  return slice.evaluations[0];
}

export function WorkbenchScopedContextRibbon({
  goalsContext,
  accountId,
  domainLabel,
  className,
}: WorkbenchScopedContextRibbonProps) {
  const fetched = useGoalsContext(accountId, goalsContext ?? undefined);
  const slice =
    goalsContext ??
    (fetched.status === "ok" ? fetched.data : null);

  const top = slice ? primaryEvaluation(slice) : undefined;
  const profile = slice?.operating_profile_ref;

  const goalLabel =
    top?.goal_title ??
    (profile
      ? "Prepare next step"
      : "Configure operating profile");
  const goalDetail =
    top?.explanation ??
    slice?.coverage_explanation ??
    (profile
      ? `${domainLabel ? `${domainLabel} · ` : ""}Scoped goals from governed Spine context`
      : "Goals stay unmeasurable until an owner sets product vs services profile.");

  const evidenceLabel = top?.missing_requirements?.length
    ? `Missing: ${top.missing_requirements.join(", ")}`
    : slice?.evaluations.length
      ? "Linked sources"
      : "Connect metric bindings";

  const controlLabel =
    top?.result === "achieved"
      ? "Verified progress"
      : top?.result
        ? top.result.replace(/_/g, " ")
        : profile
          ? "Awaiting review"
          : "Owner setup required";

  return (
    <section
      className={cn(
        "grid auto-cols-[85%] grid-flow-col gap-3 overflow-x-auto overscroll-x-contain snap-x snap-mandatory pb-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:auto-cols-auto sm:grid-flow-row sm:grid-cols-3 sm:overflow-visible sm:pb-0",
        className
      )}
      data-testid="workbench-scoped-context-ribbon"
      aria-label="Workbench goal context"
      tabIndex={0}
    >
      <RibbonCard
        icon={Target}
        kicker="Goal"
        title={goalLabel}
        detail={goalDetail}
      />
      <RibbonCard
        icon={Link2}
        kicker="Evidence"
        title={evidenceLabel}
        detail={
          top?.progress != null
            ? `${Math.round(top.progress * 100)}% deterministic progress`
            : "Freshness and coverage follow authorized bindings — not fabricated."
        }
      />
      <RibbonCard
        icon={ShieldCheck}
        kicker="Control"
        title={controlLabel}
        detail="Same scoped context · human approval before execution"
      />
    </section>
  );
}

function RibbonCard({
  icon: Icon,
  kicker,
  title,
  detail,
}: {
  icon: typeof Target;
  kicker: string;
  title: string;
  detail: string;
}) {
  return (
    <div className="snap-start rounded-xl border border-[#E8E8E9] bg-card px-4 py-3 shadow-xs dark:border-border">
      <p className="text-[10px] font-semibold uppercase tracking-wider text-[#6B7C93] dark:text-muted-foreground">
        {kicker}
      </p>
      <div className="mt-1.5 flex items-start gap-2">
        <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-[#EAF4FF] text-[#0176D3] dark:bg-primary/15 dark:text-primary">
          <Icon className="size-3.5" aria-hidden />
        </span>
        <div className="min-w-0">
          <p className="text-sm font-semibold text-[#032D60] dark:text-foreground">{title}</p>
          <p className="mt-0.5 text-xs leading-relaxed text-[#425466] dark:text-muted-foreground">
            {detail}
          </p>
        </div>
      </div>
    </div>
  );
}
