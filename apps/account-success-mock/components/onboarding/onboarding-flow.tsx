"use client"

import { useOnboarding } from "./onboarding-context"
import WelcomeStep from "./steps/welcome-step"
import WorkspaceSetupStep from "./steps/workspace-setup-step"
import FirstAccountStep from "./steps/first-account-step"
import CompleteStep from "./steps/complete-step"
import { Progress } from "@/components/ui/progress"

export default function OnboardingFlow() {
  const { step, totalSteps } = useOnboarding()

  const steps = [
    WelcomeStep,
    WorkspaceSetupStep,
    FirstAccountStep,
    CompleteStep,
  ]

  const CurrentStep = steps[step]
  const progress = ((step + 1) / totalSteps) * 100

  return (
    <div className="min-h-screen flex flex-col" style={{ background: "var(--paper)" }}>
      {/* Header */}
      <header className="px-8 py-6 border-b" style={{ borderColor: "var(--border)" }}>
        <div className="max-w-2xl mx-auto">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div
                className="w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold"
                style={{ background: "var(--forest)", color: "var(--gold)" }}
              >
                IW
              </div>
              <span className="text-sm font-semibold" style={{ color: "var(--forest)" }}>
                Account Success
              </span>
            </div>
            <span className="text-xs" style={{ color: "var(--ink-muted)" }}>
              Step {step + 1} of {totalSteps}
            </span>
          </div>
          <Progress value={progress} className="h-1" />
        </div>
      </header>

      {/* Content */}
      <main className="flex-1 flex items-center justify-center px-8 py-12">
        <div className="w-full max-w-2xl">
          <CurrentStep />
        </div>
      </main>
    </div>
  )
}