"use client";

import { ReactNode } from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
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

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-accent flex items-center justify-center p-4">
      {/* Card Container */}
      <div className="w-full max-w-2xl">
        {/* Progress Bar */}
        <div className="mb-8 px-8 pt-8">
          <div className="flex items-center justify-between gap-4 mb-4">
            <div className="space-y-3">
              <PlatformBrandLink />
              <h1 className="text-2xl font-bold text-foreground">Workspace setup</h1>
            </div>
            <span className="text-sm text-muted-foreground shrink-0">
              Step {currentStep} of {steps.length}
            </span>
          </div>

          {/* Stepper */}
          <div className="flex items-center gap-2 mb-6">
            {steps.map((step, idx) => (
              <div key={step.id} className="flex items-center flex-1">
                {/* Step indicator */}
                <button
                  type="button"
                  onClick={() => onStepEdit?.(idx + 1)}
                  aria-label={onStepEdit ? `Edit ${step.label}` : undefined}
                  className={cn(
                    "flex items-center justify-center w-8 h-8 rounded-full border-2 font-medium text-sm transition",
                    onStepEdit ? "cursor-pointer" : "cursor-default",
                    step.completed
                      ? "bg-primary border-primary text-primary-foreground"
                      : step.current
                        ? "bg-accent border-primary text-primary"
                        : "bg-secondary border-border text-muted-foreground"
                  )}
                >
                  {step.completed ? <Check className="w-4 h-4" /> : idx + 1}
                </button>

                {/* Connecting line */}
                {idx < steps.length - 1 && (
                  <div
                    className={cn(
                      "flex-1 h-0.5 mx-2 transition-colors",
                      step.completed ? "bg-primary" : "bg-border"
                    )}
                  />
                )}
              </div>
            ))}
          </div>

          {/* Step labels (desktop only) */}
          <div className="hidden md:flex gap-2 text-xs text-muted-foreground">
            {steps.map((step) => (
              <div key={step.id} className="flex-1 text-center">
                {step.label}
              </div>
            ))}
          </div>
        </div>

        {/* Content Card */}
        <div className="bg-card rounded-2xl shadow-lg border border-border px-8 py-8 md:px-10 md:py-10">
          {children}
        </div>

        {/* Footer Navigation */}
        <div className="flex items-center justify-between gap-4 mt-8 px-8 pb-8">
          {showBack ? (
            <button
              onClick={onBack}
              className="px-6 py-2 text-foreground font-medium hover:bg-secondary rounded-lg transition-colors"
            >
              Back
            </button>
          ) : (
            <div />
          )}

          <div className="flex items-center gap-3">
            {onSkip && (
              <button
                onClick={onSkip}
                className="px-4 py-2 text-sm text-muted-foreground hover:text-foreground rounded-lg transition-colors"
              >
                Skip for now
              </button>
            )}
            <button
              onClick={onContinue}
              disabled={continueDisabled}
              className={cn(
                "px-8 py-2 rounded-lg font-medium transition",
                continueDisabled
                  ? "bg-muted text-muted-foreground cursor-not-allowed"
                  : "bg-primary text-primary-foreground hover:shadow-lg hover:scale-105"
              )}
            >
              {currentStep === steps.length ? "Enter Workspace" : "Continue"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
