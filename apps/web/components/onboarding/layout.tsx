"use client";

import { ReactNode } from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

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
}

export function OnboardingLayout({
  steps,
  currentStep,
  children,
  onBack,
  onContinue,
  continueDisabled = false,
}: OnboardingLayoutProps) {
  const showBack = currentStep > 1;

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-accent flex items-center justify-center p-4">
      {/* Card Container */}
      <div className="w-full max-w-2xl">
        {/* Progress Bar */}
        <div className="mb-8 px-8 pt-8">
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-2xl font-bold text-foreground">IntegrateWise Setup</h1>
            <span className="text-sm text-muted-foreground">
              Step {currentStep} of {steps.length}
            </span>
          </div>

          {/* Stepper */}
          <div className="flex items-center gap-2 mb-6">
            {steps.map((step, idx) => (
              <div key={step.id} className="flex items-center flex-1">
                {/* Step indicator */}
                <div
                  className={cn(
                    "flex items-center justify-center w-8 h-8 rounded-full border-2 font-medium text-sm transition-all",
                    step.completed
                      ? "bg-primary border-primary text-primary-foreground"
                      : step.current
                        ? "bg-accent border-primary text-primary"
                        : "bg-secondary border-border text-muted-foreground"
                  )}
                >
                  {step.completed ? <Check className="w-4 h-4" /> : idx + 1}
                </div>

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
            {steps.map((step, idx) => (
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

          <button
            onClick={onContinue}
            disabled={continueDisabled}
            className={cn(
              "px-8 py-2 rounded-lg font-medium transition-all",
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
  );
}
