"use client";

import type { ReactNode } from "react";
import { ShieldQuestion } from "lucide-react";
import { cn } from "@/lib/utils";
import { Progress } from "@/components/ui/progress";
import { BrandMark } from "@/components/patterns/brand-mark";

export interface OnboardingStepMeta {
  id: string;
  title: string;
  subtitle: string;
}

interface OnboardingShellProps {
  steps: OnboardingStepMeta[];
  currentStepIndex: number;
  whyWeAsk?: string;
  rightPanel?: ReactNode;
  children: ReactNode;
  footer: ReactNode;
}

export function OnboardingShell({ steps, currentStepIndex, whyWeAsk, rightPanel, children, footer }: OnboardingShellProps) {
  const percent = Math.round(((currentStepIndex + 1) / steps.length) * 100);

  return (
    <div className="flex h-screen flex-col bg-background lg:flex-row">
      {/* Left rail: progress + steps */}
      <aside className="hidden w-72 shrink-0 flex-col overflow-y-auto border-r border-sidebar-border bg-sidebar px-6 py-8 lg:flex">
        <BrandMark size="sm" />

        <div className="mt-10">
          <div className="flex items-center justify-between text-sm font-semibold text-sidebar-foreground">
            <span>Onboarding Progress</span>
          </div>
          <p className="mt-1 text-xs text-sidebar-foreground/60">Step {currentStepIndex + 1} of {steps.length}</p>
          <div className="mt-2 flex items-center gap-2">
            <Progress value={percent} className="h-1.5" />
            <span className="text-xs font-medium text-sidebar-foreground/70">{percent}%</span>
          </div>
        </div>

        <ol className="mt-8 flex-1 space-y-0">
          {steps.map((step, i) => {
            const state = i < currentStepIndex ? "done" : i === currentStepIndex ? "active" : "upcoming";
            return (
              <li key={step.id} className="relative flex gap-3 pb-6 last:pb-0">
                {i < steps.length - 1 && (
                  <span
                    className={cn(
                      "absolute left-[13px] top-7 h-full w-0.5",
                      state === "done" ? "bg-primary" : "bg-sidebar-border"
                    )}
                  />
                )}
                <div
                  className={cn(
                    "flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold",
                    state === "done" && "bg-primary text-primary-foreground",
                    state === "active" && "bg-primary text-primary-foreground ring-4 ring-primary/15",
                    state === "upcoming" && "bg-sidebar-accent text-sidebar-foreground/50"
                  )}
                >
                  {state === "done" ? "✓" : i + 1}
                </div>
                <div className="pt-0.5">
                  <div
                    className={cn(
                      "text-sm font-medium",
                      state === "upcoming" ? "text-sidebar-foreground/50" : "text-sidebar-foreground"
                    )}
                  >
                    {step.title}
                  </div>
                  <p className="text-xs text-sidebar-foreground/50">{step.subtitle}</p>
                </div>
              </li>
            );
          })}
        </ol>

        {whyWeAsk && (
          <div className="mt-auto rounded-xl bg-sidebar-accent/60 p-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-sidebar-foreground">
              <ShieldQuestion className="size-3.5" />
              Why we ask
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-sidebar-foreground/65">{whyWeAsk}</p>
          </div>
        )}
      </aside>

      {/* Main column */}
      <div className="flex min-h-0 flex-1 flex-col">
        {/* Mobile progress bar */}
        <div className="shrink-0 border-b border-border bg-sidebar px-4 py-3 lg:hidden">
          <div className="flex items-center justify-between">
            <BrandMark size="sm" />
            <span className="text-xs font-medium text-muted-foreground">
              Step {currentStepIndex + 1} of {steps.length}
            </span>
          </div>
          <Progress value={percent} className="mt-2 h-1.5" />
        </div>

        <div className="flex-1 overflow-y-auto">
          <div className="flex flex-col gap-8 px-4 py-8 sm:px-8 lg:flex-row lg:px-12 lg:py-12">
            <div className="mx-auto w-full max-w-2xl flex-1">{children}</div>
            {rightPanel && <div className="mx-auto w-full max-w-sm lg:mx-0 lg:w-80 lg:shrink-0">{rightPanel}</div>}
          </div>
        </div>

        <div className="shrink-0 border-t border-border bg-background px-4 py-4 sm:px-8 lg:px-12">
          <div className="mx-auto flex w-full max-w-2xl items-center justify-between lg:max-w-none lg:pr-[21rem]">
            {footer}
          </div>
        </div>
      </div>
    </div>
  );
}
