"use client";

import { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { OnboardingShell } from "./onboarding-shell";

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

  return (
    <OnboardingShell
      frame="entry"
      title={current?.label ?? "Workspace setup"}
      lede={`Step ${currentStep} of ${steps.length}. You can leave and resume. A skipped step is not finished.`}
      contextTitle="Stays in your control"
      contextPoints={[
        "Nothing connects unless you approve it.",
        "Skipping a step does not mark the workspace finished.",
        "This setup uses your existing organization. It does not create a second one.",
      ]}
      steps={steps.map((step, index) => ({
        id: String(step.id),
        label: step.label,
        status: step.current ? "current" : step.completed ? "complete" : "upcoming",
        disabled: !onStepEdit || step.current,
        onSelect: onStepEdit ? () => onStepEdit(index + 1) : undefined,
      }))}
      footer={
        <div className="flex flex-wrap items-center justify-between gap-3">
          {showBack ? (
            <Button variant="ghost" onClick={onBack}>
              Back
            </Button>
          ) : (
            <span />
          )}
          <div className="flex items-center gap-2">
            {onSkip ? (
              <Button variant="ghost" className="text-muted-foreground" onClick={onSkip}>
                Skip for now
              </Button>
            ) : null}
            <Button onClick={onContinue} disabled={continueDisabled} className="min-h-11 min-w-32">
              {currentStep === steps.length ? "Enter Workspace" : "Continue"}
            </Button>
          </div>
        </div>
      }
    >
      <div className="rounded-xl border border-border bg-card p-5 sm:p-7">{children}</div>
    </OnboardingShell>
  );
}
