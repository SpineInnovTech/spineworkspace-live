"use client";

import type { ReactNode } from "react";
import { Check, ShieldCheck } from "lucide-react";
import { PlatformBrandLink } from "@/components/brand/platform-brand-link";
import { cn } from "@/lib/utils";

export interface OnboardingShellStep {
  id: string;
  label: string;
  status: "complete" | "current" | "upcoming";
  onSelect?: () => void;
  disabled?: boolean;
}

/**
 * Resumable onboarding frame.
 * `entry` is the full-page shell used before the workbench (navy, work, ice).
 * `embedded` sits inside the workbench frame so setup does not add a second app.
 */
export function OnboardingShell({
  frame,
  steps,
  title,
  lede,
  contextTitle,
  contextPoints,
  children,
  footer,
  busy = false,
}: {
  frame: "entry" | "embedded";
  steps: OnboardingShellStep[];
  title: string;
  lede?: string;
  contextTitle: string;
  contextPoints: string[];
  children: ReactNode;
  footer?: ReactNode;
  busy?: boolean;
}) {
  const rail = (
    <nav aria-label="Setup steps">
      <ol
        className={cn(
          "flex w-full min-w-0 gap-2",
          frame === "entry"
            ? "flex-nowrap overflow-x-auto lg:flex-col lg:overflow-visible"
            : "flex-col",
        )}
      >
        {steps.map((step, index) => {
          const interactive = Boolean(step.onSelect);
          const marker = (
            <span
              aria-hidden="true"
              className={cn(
                "flex size-7 shrink-0 items-center justify-center rounded-lg text-xs",
                frame === "entry"
                  ? "bg-white/15"
                  : step.status === "current"
                    ? "bg-primary text-primary-foreground"
                    : "bg-background text-foreground",
              )}
            >
              {step.status === "complete" ? <Check className="size-3.5" /> : index + 1}
            </span>
          );
          const className = cn(
            "flex min-h-11 w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-sm motion-reduce:transition-none",
            "focus-visible:outline-2 focus-visible:outline-offset-2",
            frame === "entry"
              ? "focus-visible:outline-white"
              : "focus-visible:outline-ring",
            step.status === "current"
              ? frame === "entry"
                ? "bg-primary text-primary-foreground"
                : "border border-primary bg-[var(--iw-primary-soft,#EAF4FF)] font-medium text-foreground"
              : frame === "entry"
                ? "text-white/85 hover:bg-white/10"
                : "border border-transparent text-foreground hover:bg-background",
            interactive && !step.disabled ? "cursor-pointer transition-colors duration-200" : "cursor-default",
          );
          return (
            <li key={step.id} className={cn("min-w-0", frame === "entry" ? "w-44 shrink-0 lg:w-full" : "w-full")}>
              {interactive ? (
                <button
                  type="button"
                  className={className}
                  disabled={step.disabled}
                  aria-current={step.status === "current" ? "step" : undefined}
                  onClick={step.onSelect}
                >
                  {marker}
                  <span className="truncate">{step.label}</span>
                </button>
              ) : (
                <div className={className} aria-current={step.status === "current" ? "step" : undefined}>
                  {marker}
                  <span className="truncate">{step.label}</span>
                </div>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );

  const context = (
    <aside className={cn("text-sm leading-6 text-foreground", frame === "embedded" && "rounded-xl bg-[var(--iw-primary-soft,#EAF4FF)] p-5")}>
      <p className="font-medium text-[var(--iw-info-text,#1E40AF)]">{contextTitle}</p>
      <ul className="mt-4 space-y-3">
        {contextPoints.map((point) => (
          <li key={point}>{point}</li>
        ))}
      </ul>
    </aside>
  );

  const work = (
    <section aria-busy={busy || undefined} className="min-w-0">
      <h1 className="max-w-[22ch] text-3xl font-semibold tracking-tight text-balance text-foreground">{title}</h1>
      {lede ? <p className="mt-3 max-w-prose text-base leading-7 text-muted-foreground">{lede}</p> : null}
      <div className="mt-8">{children}</div>
      {footer ? <div className="mt-8">{footer}</div> : null}
    </section>
  );

  if (frame === "embedded") {
    return (
      <div className="workspace-setup-surface mx-auto grid w-full max-w-6xl gap-8 p-5 sm:p-8 lg:grid-cols-[15rem_minmax(0,1fr)_17rem] lg:items-start" data-testid="workspace-setup">
        <div className="lg:sticky lg:top-6">{rail}</div>
        {work}
        <div className="lg:sticky lg:top-6">{context}</div>
      </div>
    );
  }

  return (
    <main className="min-h-dvh bg-background text-foreground">
      <div className="mx-auto flex min-h-dvh max-w-[1440px] flex-col lg:flex-row">
        <div className="flex min-w-0 flex-col bg-[var(--iw-navy,#032D60)] px-5 py-6 text-white lg:w-72 lg:shrink-0 lg:px-6 lg:py-8">
          <PlatformBrandLink className="self-start" wordmarkClassName="text-white" />
          <p className="mt-8 hidden text-sm font-medium text-[#9BCFFF] lg:block">Workspace setup</p>
          <div className="mt-4 lg:mt-6 lg:flex-1">{rail}</div>
          <div className="mt-6 hidden items-start gap-2.5 rounded-xl border border-white/15 bg-white/5 p-3 lg:flex">
            <ShieldCheck aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-[#9BCFFF]" />
            <p className="text-sm leading-6 text-white/85">You approve what is shared. Nothing connects on its own.</p>
          </div>
        </div>
        <div className="flex min-w-0 flex-1 flex-col px-5 py-8 sm:px-10 lg:px-12 lg:py-10">
          <div className="mx-auto flex w-full max-w-xl flex-1 flex-col">{work}</div>
        </div>
        <div className="border-t border-border bg-[var(--iw-primary-soft,#EAF4FF)] px-5 py-6 lg:w-80 lg:shrink-0 lg:border-t-0 lg:border-l lg:px-8 lg:py-10">
          <div className="lg:sticky lg:top-10">{context}</div>
        </div>
      </div>
    </main>
  );
}
