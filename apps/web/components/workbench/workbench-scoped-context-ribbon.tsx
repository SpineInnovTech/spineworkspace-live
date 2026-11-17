"use client";

/**
 * Role-aware Workbench ribbon (GOAL · EVIDENCE · CONTROL) — shared across
 * all 13 domain Workbench / Canvas surfaces (Sidebar IA v3).
 */

import type { GoalsCanvasSlice } from "@spineworkspace/context-contracts";
import Link from "next/link";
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

const SETUP_STEPS = [
  { title: "Set your business profile", body: "An owner chooses the business model and goals for your team.", href: "/workspace/setup", action: "Review setup" },
  { title: "Connect your sources", body: "Bring in the account records and measures your team needs.", href: "/workspace/setup#setup-connection", action: "Set up connections" },
  { title: "Confirm owners and access", body: "Check who can review the work and approve the next step.", href: "/workspace/settings", action: "Review workspace settings" },
] as const satisfies readonly { title: string; body: string; href: string; action: string }[];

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

  if (!profile) return <section aria-label="Set up your workspace" data-testid="workbench-scoped-context-ribbon" className={cn("space-y-3", className)}>
    <h2 className="text-base font-semibold">Get your workspace ready</h2>
    <ol className="grid gap-3 sm:grid-cols-3">
      {SETUP_STEPS.map((step, index) => <li key={step.title} className="rounded-xl border border-border bg-card p-4">
        <p className="text-xs font-medium text-muted-foreground">Step {index + 1}</p>
        <h3 className="mt-2 text-sm font-semibold">{step.title}</h3>
        <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{step.body}</p>
        <Link href={step.href} className="mt-3 inline-flex min-h-11 items-center text-sm font-medium text-primary underline-offset-4 hover:underline">{step.action}</Link>
      </li>)}
    </ol>
  </section>;

  const goalLabel =
    top?.goal_title ??
    (profile
      ? "Prepare next step"
      : "Configure operating profile");
  const goalDetail =
    top?.explanation ??
    slice?.coverage_explanation ??
    (profile
      ? `${domainLabel ? `${domainLabel} · ` : ""}Goals for your team’s current work`
      : "Goals stay unmeasurable until an owner sets product vs services profile.");

  const evidenceLabel = top?.missing_requirements?.length
    ? `Missing: ${top.missing_requirements.join(", ")}`
    : slice?.evaluations.length
      ? "Linked sources"
      : "Connect your measures";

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
            : "Measures appear when the connected source provides them."
        }
      />
      <RibbonCard
        icon={ShieldCheck}
        kicker="Control"
        title={controlLabel}
        detail="Your approval is required before an action runs."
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
      <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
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
