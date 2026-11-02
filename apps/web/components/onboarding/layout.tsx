"use client";

import { ReactNode } from "react";
import { Check, ShieldCheck } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { PlatformBrandLink } from "@/components/brand/platform-brand-link";

export interface OnboardingStep {
  id: number;
  label: string;
  completed: boolean;
  current: boolean;
}

interface OnboardingLayoutProps {
  steps: OnboardingStep[];
  currentStep: number;
  children: ReactNode;
  onBack: () => void;
  onContinue: () => void;
  continueDisabled?: boolean;
  /** Present only on skippable steps — renders an explicit, honest Skip. */
  onSkip?: () => void;
  /** Navigates to an unlocked earlier step (by 1-based index) for review. */
  onStepEdit?: (step: number) => void;
}

export function OnboardingLayout({
  steps,
  currentStep,
  children,
  onBack,
  onContinue,
  continueDisabled = false,
  onSkip,
  onStepEdit,
}: OnboardingLayoutProps) {
  const showBack = currentStep > 1;
  const current = steps[currentStep - 1];
  const progress = Math.round(((currentStep - 1) / Math.max(steps.length - 1, 1)) * 100);

  return (
    <div className="min-h-dvh bg-background p-3 sm:p-6 lg:p-10">
      <div className="mx-auto flex min-h-[calc(100dvh-1.5rem)] max-w-6xl flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-sm sm:min-h-[calc(100dvh-3rem)] lg:min-h-[calc(100dvh-5rem)]">
        <header className="flex items-center justify-between gap-4 border-b border-border bg-muted/40 px-4 py-3 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <span aria-hidden="true" className="hidden items-center gap-1.5 sm:flex">
              <span className="size-2 rounded-full bg-muted-foreground/30" />
              <span className="size-2 rounded-full bg-muted-foreground/30" />
              <span className="size-2 rounded-full bg-primary" />
            </span>
            <p className="truncate text-xs font-medium text-muted-foreground">Spine Workspace · Workspace setup</p>
          </div>
          <span className="shrink-0 text-xs font-medium text-primary">
            Step {currentStep} of {steps.length}
          </span>
        </header>

        <div className="flex min-h-0 flex-1 flex-col md:flex-row">
          <aside className="hidden w-64 shrink-0 flex-col bg-[var(--iw-navy,#0A2540)] px-4 py-6 text-white md:flex">
            <PlatformBrandLink className="mb-8 px-2" wordmarkClassName="text-white" />
            <nav aria-label="Setup steps" className="flex-1">
              <ol className="space-y-1">
                {steps.map((step, idx) => {
                  const editable = Boolean(onStepEdit) && !step.current;
                  return (
                    <li key={step.id}>
                      <button
                        type="button"
                        onClick={() => onStepEdit?.(idx + 1)}
                        aria-label={onStepEdit ? `Edit ${step.label}` : undefined}
                        aria-current={step.current ? "step" : undefined}
                        className={cn(
                          "flex min-h-11 w-full items-center gap-3 rounded-lg px-3 text-left text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60",
                          step.current
                            ? "bg-primary font-medium text-primary-foreground"
                            : step.completed
                              ? "text-white/85 hover:bg-white/10"
                              : "text-white/55",
                          editable ? "cursor-pointer" : "cursor-default",
                        )}
                      >
                        <span
                          className={cn(
                            "flex size-6 shrink-0 items-center justify-center rounded-md text-xs",
                            step.current ? "bg-white/20" : step.completed ? "bg-primary/30 text-white" : "bg-white/5",
                          )}
                        >
                          {step.completed ? <Check aria-hidden="true" className="size-3.5" /> : idx + 1}
                        </span>
                        <span className="truncate">{step.label}</span>
                      </button>
                    </li>
                  );
                })}
              </ol>
            </nav>
            <div className="mt-6 flex items-start gap-2.5 rounded-lg border border-white/10 bg-white/5 p-3">
              <ShieldCheck aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-[#9BCFFF]" />
              <p className="text-xs leading-5 text-white/70">You choose what to share. Nothing connects without your approval.</p>
            </div>
          </aside>

          <main className="flex min-w-0 flex-1 flex-col bg-background">
            <div className="flex-1 px-4 py-6 sm:px-8 sm:py-8">
              <div className="mb-6 space-y-3">
                <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  {current?.label ?? "Getting set up"}
                </p>
                <h1 className="text-2xl font-semibold tracking-tight text-foreground text-balance">Workspace setup</h1>
                <div
                  className="h-1.5 w-full overflow-hidden rounded-full bg-muted md:hidden"
                  role="progressbar"
                  aria-label="Setup progress"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={progress}
                >
                  <div className="h-full rounded-full bg-primary transition-[width]" style={{ width: `${progress}%` }} />
                </div>
              </div>

              <div className="rounded-xl border border-border bg-card p-5 shadow-xs sm:p-7">{children}</div>
            </div>

            <footer className="flex items-center justify-between gap-3 border-t border-border bg-card px-4 py-4 sm:px-8">
              {showBack ? (
                <Button variant="ghost" onClick={onBack}>
                  Back
                </Button>
              ) : (
                <span />
              )}
              <div className="flex items-center gap-2">
                {onSkip && (
                  <Button variant="ghost" className="text-muted-foreground" onClick={onSkip}>
                    Skip for now
                  </Button>
                )}
                <Button onClick={onContinue} disabled={continueDisabled} className="min-w-32">
                  {currentStep === steps.length ? "Enter Workspace" : "Continue"}
                </Button>
              </div>
            </footer>
          </main>
        </div>
      </div>
    </div>
  );
}
