"use client";

import React, { useState } from "react";
import { ChevronRight } from "lucide-react";

export interface OnboardingResult {
  operatingRole: string;
  workDomains: string[];
  aiSurfaces: string[];
  continuityIntent: string;
}

interface OnboardingFlowProps {
  onComplete: (result: OnboardingResult) => void;
  onCancel?: () => void;
}

const OPERATING_ROLES = [
  { id: "founder_operator", label: "Founder / Company Operator", description: "Run the entire company" },
  { id: "department_lead", label: "Department Lead", description: "Lead a specific function" },
  { id: "individual_contributor", label: "Individual Contributor", description: "Work on specific projects" },
];

const WORK_DOMAINS = [
  "Company",
  "Product",
  "Engineering",
  "GTM",
  "Sales",
  "Accounts",
  "Operations",
  "Knowledge",
  "Finance",
  "People",
];

const AI_SURFACES = [
  { id: "chatgpt", label: "ChatGPT", description: "Conversations, Projects, Decisions, Research" },
  { id: "claude", label: "Claude", description: "Projects, Artifacts, Technical reasoning" },
  { id: "perplexity", label: "Perplexity", description: "Research, Threads, Sources, Discoveries" },
  { id: "gemini", label: "Gemini", description: "Conversations, Multimodal analysis" },
  { id: "copilot", label: "Copilot", description: "Work integration, Code context" },
];

const CONTINUITY_INTENTS = [
  { id: "operator_continuity", label: "Everything I operate", description: "Connect all my work domains and AI" },
  { id: "project_focus", label: "Specific project", description: "Focus on one initiative" },
  { id: "team_continuity", label: "My team's work", description: "Continuity across team context" },
];

export function OnboardingFlow({ onComplete, onCancel }: OnboardingFlowProps) {
  const [step, setStep] = useState(1);
  const [result, setResult] = useState<OnboardingResult>({
    operatingRole: "",
    workDomains: [],
    aiSurfaces: [],
    continuityIntent: "",
  });

  const handleNext = () => {
    if (step < 6) {
      setStep(step + 1);
    }
  };

  const handlePrev = () => {
    if (step > 1) {
      setStep(step - 1);
    }
  };

  const handleComplete = () => {
    if (result.operatingRole && result.workDomains.length > 0 && result.aiSurfaces.length > 0 && result.continuityIntent) {
      onComplete(result);
    }
  };

  const updateField = (field: keyof OnboardingResult, value: any) => {
    setResult((prev) => ({ ...prev, [field]: value }));
  };

  const toggleArrayField = (field: keyof OnboardingResult, value: string) => {
    const current = result[field] as string[];
    const updated = current.includes(value) ? current.filter((v) => v !== value) : [...current, value];
    updateField(field, updated);
  };

  const progressPercentage = (step / 6) * 100;

  return (
    <div className="min-h-screen bg-background py-12 px-4">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-forest mb-2">Welcome to IntegrateWise</h1>
          <p className="text-muted-foreground">Let&apos;s set up your account so you can experience total continuity</p>
        </div>

        {/* Progress Bar */}
        <div className="mb-8">
          <div className="flex justify-between mb-2 text-sm">
            <span className="font-medium text-forest">Step {step} of 6</span>
            <span className="text-muted-foreground">{Math.round(progressPercentage)}%</span>
          </div>
          <div className="h-2 bg-border rounded-full overflow-hidden">
            <div
              className="h-full bg-accent transition-all duration-300"
              style={{ width: `${progressPercentage}%` }}
            />
          </div>
        </div>

        {/* Step Content */}
        <div className="bg-paper rounded-lg border border-border p-8 min-h-[400px] flex flex-col">
          {/* Step 1: Operating Role */}
          {step === 1 && (
            <div>
              <h2 className="text-xl font-bold text-forest mb-6">What&apos;s your operating role?</h2>
              <div className="space-y-3">
                {OPERATING_ROLES.map((role) => (
                  <button
                    key={role.id}
                    onClick={() => updateField("operatingRole", role.id)}
                    className={`w-full text-left p-4 rounded-lg border-2 transition-all ${
                      result.operatingRole === role.id
                        ? "border-accent bg-accent/5"
                        : "border-border hover:border-accent/50"
                    }`}
                  >
                    <div className="font-medium text-forest">{role.label}</div>
                    <div className="text-sm text-muted-foreground">{role.description}</div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Step 2: Work Domains */}
          {step === 2 && (
            <div>
              <h2 className="text-xl font-bold text-forest mb-6">Which domains do you operate?</h2>
              <div className="grid grid-cols-2 gap-3">
                {WORK_DOMAINS.map((domain) => (
                  <button
                    key={domain}
                    onClick={() => toggleArrayField("workDomains", domain)}
                    className={`p-3 rounded-lg border-2 text-left transition-all ${
                      result.workDomains.includes(domain)
                        ? "border-accent bg-accent/5 font-medium text-forest"
                        : "border-border hover:border-accent/50 text-muted-foreground"
                    }`}
                  >
                    {domain}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Step 3: AI Surfaces */}
          {step === 3 && (
            <div>
              <h2 className="text-xl font-bold text-forest mb-2">Where do you think and work with AI?</h2>
              <p className="text-sm text-muted-foreground mb-6">Select the AI systems where your work context lives</p>
              <div className="space-y-3">
                {AI_SURFACES.map((surface) => (
                  <button
                    key={surface.id}
                    onClick={() => toggleArrayField("aiSurfaces", surface.id)}
                    className={`w-full text-left p-4 rounded-lg border-2 transition-all ${
                      result.aiSurfaces.includes(surface.id)
                        ? "border-accent bg-accent/5"
                        : "border-border hover:border-accent/50"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="font-medium text-forest">{surface.label}</div>
                        <div className="text-sm text-muted-foreground">{surface.description}</div>
                      </div>
                      <div className="w-5 h-5 rounded border-2 border-accent" />
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Step 4: Continuity Intent */}
          {step === 4 && (
            <div>
              <h2 className="text-xl font-bold text-forest mb-6">What&apos;s your continuity priority?</h2>
              <div className="space-y-3">
                {CONTINUITY_INTENTS.map((intent) => (
                  <button
                    key={intent.id}
                    onClick={() => updateField("continuityIntent", intent.id)}
                    className={`w-full text-left p-4 rounded-lg border-2 transition-all ${
                      result.continuityIntent === intent.id
                        ? "border-accent bg-accent/5"
                        : "border-border hover:border-accent/50"
                    }`}
                  >
                    <div className="font-medium text-forest">{intent.label}</div>
                    <div className="text-sm text-muted-foreground">{intent.description}</div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Step 5: Review */}
          {step === 5 && (
            <div>
              <h2 className="text-xl font-bold text-forest mb-6">Review your setup</h2>
              <div className="space-y-4">
                <div className="p-4 bg-background rounded-lg border border-border">
                  <div className="text-sm font-medium text-muted-foreground mb-1">Operating Role</div>
                  <div className="font-medium text-forest">{OPERATING_ROLES.find((r) => r.id === result.operatingRole)?.label}</div>
                </div>
                <div className="p-4 bg-background rounded-lg border border-border">
                  <div className="text-sm font-medium text-muted-foreground mb-2">Work Domains</div>
                  <div className="flex flex-wrap gap-2">
                    {result.workDomains.map((domain) => (
                      <span key={domain} className="px-3 py-1 bg-accent/10 text-accent rounded-full text-sm font-medium">
                        {domain}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="p-4 bg-background rounded-lg border border-border">
                  <div className="text-sm font-medium text-muted-foreground mb-2">AI Systems</div>
                  <div className="flex flex-wrap gap-2">
                    {result.aiSurfaces.map((surface) => {
                      const label = AI_SURFACES.find((s) => s.id === surface)?.label;
                      return (
                        <span key={surface} className="px-3 py-1 bg-accent/10 text-accent rounded-full text-sm font-medium">
                          {label}
                        </span>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Step 6: Ready */}
          {step === 6 && (
            <div className="text-center flex flex-col justify-center">
              <h2 className="text-xl font-bold text-forest mb-4">Ready to go</h2>
              <p className="text-muted-foreground mb-8">
                IntegrateWise will now build your workspace and prepare to connect your AI systems.
              </p>
              <div className="bg-accent/5 border border-accent/20 rounded-lg p-6 text-left">
                <p className="text-sm text-muted-foreground">Next step:</p>
                <p className="font-medium text-forest">Connect Your AI Systems</p>
              </div>
            </div>
          )}

          {/* Navigation */}
          <div className="mt-8 flex gap-4 pt-8 border-t border-border">
            <button
              onClick={handlePrev}
              disabled={step === 1}
              className="px-6 py-2 border border-border rounded-lg font-medium text-forest disabled:opacity-50 hover:bg-background"
            >
              Back
            </button>
            {step < 6 ? (
              <button
                onClick={handleNext}
                disabled={
                  (step === 1 && !result.operatingRole) ||
                  (step === 2 && result.workDomains.length === 0) ||
                  (step === 3 && result.aiSurfaces.length === 0) ||
                  (step === 4 && !result.continuityIntent)
                }
                className="ml-auto px-6 py-2 bg-accent text-white rounded-lg font-medium disabled:opacity-50 hover:bg-accent/90 flex items-center gap-2"
              >
                Next
                <ChevronRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                onClick={handleComplete}
                className="ml-auto px-6 py-2 bg-accent text-white rounded-lg font-medium hover:bg-accent/90"
              >
                Build My Workspace
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
