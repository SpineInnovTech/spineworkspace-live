"use client"

import { useState } from "react"
import { IWStepIdentity } from "./steps/iw-step-identity"
import { IWStepOrg } from "./steps/iw-step-org"
import { IWStepConnectApps } from "./steps/iw-step-connect-apps"
import { IWBridgeScreen } from "./steps/iw-bridge-screen"
import { IWSpineLoader } from "./steps/iw-spine-loader"

export type OnboardingStep =
  | "identity"
  | "org"
  | "connect"
  | "bridge"
  | "spine"

export interface OnboardingState {
  user: { name: string; email: string }
  org: { name: string; slug: string; role: string }
  connectedApps: string[]
  bridgeReady: boolean
  spineReady: boolean
}

const STEPS: OnboardingStep[] = ["identity", "org", "connect", "bridge", "spine"]

const STEP_LABELS: Record<OnboardingStep, string> = {
  identity: "Identity",
  org: "Organization",
  connect: "Connect Apps",
  bridge: "IW Bridge",
  spine: "Spine Init",
}

interface Props {
  initialUser?: { name: string; email: string }
}

export function IWOnboardingWizard({ initialUser }: Props) {
  const [step, setStep] = useState<OnboardingStep>("identity")
  const [state, setState] = useState<OnboardingState>({
    user: initialUser ?? { name: "", email: "" },
    org: { name: "", slug: "", role: "owner" },
    connectedApps: [],
    bridgeReady: false,
    spineReady: false,
  })

  const currentIndex = STEPS.indexOf(step)

  const advance = () => {
    const next = STEPS[currentIndex + 1]
    if (next) setStep(next)
  }

  const updateState = (patch: Partial<OnboardingState>) => {
    setState((prev) => ({ ...prev, ...patch }))
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a] flex flex-col">
      {/* Top progress rail */}
      <header className="border-b border-[#1a1a1a] px-8 py-4">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded bg-[#2563eb] flex items-center justify-center">
              <span className="text-white text-xs font-bold">IW</span>
            </div>
            <span className="text-white font-semibold text-sm">IntegrateWise</span>
          </div>
          <nav className="flex items-center gap-1" aria-label="Onboarding steps">
            {STEPS.map((s, i) => {
              const isDone = i < currentIndex
              const isActive = s === step
              return (
                <div key={s} className="flex items-center gap-1">
                  <div className="flex items-center gap-1.5">
                    <div
                      className={[
                        "w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-semibold transition-all",
                        isDone
                          ? "bg-[#2563eb] text-white"
                          : isActive
                          ? "bg-[#2563eb]/20 text-[#2563eb] border border-[#2563eb]"
                          : "bg-[#1a1a1a] text-[#52525b]",
                      ].join(" ")}
                    >
                      {isDone ? "✓" : i + 1}
                    </div>
                    <span
                      className={[
                        "text-xs hidden sm:block",
                        isActive ? "text-white" : isDone ? "text-[#71717a]" : "text-[#3f3f46]",
                      ].join(" ")}
                    >
                      {STEP_LABELS[s]}
                    </span>
                  </div>
                  {i < STEPS.length - 1 && (
                    <div
                      className={[
                        "w-8 h-px mx-1",
                        isDone ? "bg-[#2563eb]" : "bg-[#27272a]",
                      ].join(" ")}
                    />
                  )}
                </div>
              )
            })}
          </nav>
          <div className="text-xs text-[#52525b]">
            Step {currentIndex + 1} of {STEPS.length}
          </div>
        </div>
      </header>

      {/* Step content */}
      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-xl">
          {step === "identity" && (
            <IWStepIdentity
              user={state.user}
              onComplete={(user) => {
                updateState({ user })
                advance()
              }}
            />
          )}
          {step === "org" && (
            <IWStepOrg
              user={state.user}
              org={state.org}
              onComplete={(org) => {
                updateState({ org })
                advance()
              }}
            />
          )}
          {step === "connect" && (
            <IWStepConnectApps
              connectedApps={state.connectedApps}
              onComplete={(apps) => {
                updateState({ connectedApps: apps })
                advance()
              }}
            />
          )}
          {step === "bridge" && (
            <IWBridgeScreen
              user={state.user}
              org={state.org}
              connectedApps={state.connectedApps}
              onComplete={() => {
                updateState({ bridgeReady: true })
                advance()
              }}
            />
          )}
          {step === "spine" && (
            <IWSpineLoader
              connectedApps={state.connectedApps}
              org={state.org}
            />
          )}
        </div>
      </main>
    </div>
  )
}
