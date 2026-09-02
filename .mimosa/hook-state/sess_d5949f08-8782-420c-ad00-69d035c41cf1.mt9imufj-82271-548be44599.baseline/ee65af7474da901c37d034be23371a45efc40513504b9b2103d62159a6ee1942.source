"use client";

import React, { useState } from "react";
import { ChevronLeft, Zap } from "lucide-react";
import type { DepartmentId } from "@/components/iw/config/department-schema";
import { useRoleProjection } from "@/components/iw/state/role-context";
import {
  DEPARTMENT_GROUPS,
  INDUSTRIES,
  type IndustryId,
} from "@/components/iw/config/workbench-catalog";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ConnectorsStep } from "@/components/iw/onboarding/connectors-step";

const COMPANY_SIZES = [
  { id: "1", label: "Just me", icon: "👤" },
  { id: "2-10", label: "2-10 people", icon: "👥" },
  { id: "11-50", label: "11-50 people", icon: "👫👫👫" },
  { id: "51-200", label: "51-200 people", icon: "🏢" },
  { id: "201-500", label: "201-500 people", icon: "🏢🏢" },
  { id: "500+", label: "500+ people", icon: "🏙️" },
];

const USE_CASES = [
  {
    id: "personal",
    label: "Personal",
    description: "Manage your own work and projects",
    icon: "🎯",
  },
  { id: "work", label: "Work Team", description: "Collaborate with your team", icon: "👥" },
  { id: "business", label: "Business", description: "Run an organization", icon: "🏢" },
];

interface OnboardingData {
  useCase: "personal" | "work" | "business";
  industry: IndustryId;
  department: DepartmentId;
  companySize: string;
  goals: string[];
  connectors: string[];
}

interface OnboardingFlowProps {
  onComplete: (data: OnboardingData) => void;
}

export function OnboardingFlow({ onComplete }: OnboardingFlowProps) {
  const { setProjection } = useRoleProjection();
  const [step, setStep] = useState<
    "use-case" | "industry" | "department" | "company" | "goals" | "connectors"
  >("use-case");
  const [data, setData] = useState<Partial<OnboardingData>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleUseCaseSelect = (useCase: "personal" | "work" | "business") => {
    setData({ ...data, useCase });
    setStep("industry");
  };

  const handleIndustrySelect = (industry: IndustryId) => {
    setData({ ...data, industry });
    setStep("department");
  };

  const handleDepartmentSelect = (department: DepartmentId) => {
    setData({ ...data, department });
    setStep("company");
  };

  const handleCompanySizeSelect = (companySize: string) => {
    setData({ ...data, companySize });
    setStep("goals");
  };

  const handleGoalsSelect = (goals: string[]) => {
    setData({ ...data, goals });
    setStep("connectors");
  };

  const handleConnectorsSelect = async (connectorIds: string[]) => {
    const complete: OnboardingData = {
      useCase: data.useCase ?? "work",
      industry: data.industry ?? "SAAS_TECH",
      department: data.department ?? "customer-success",
      companySize: data.companySize ?? "51-200",
      goals: data.goals ?? [],
      connectors: connectorIds,
    };

    setIsSubmitting(true);

    // Save role projection to context
    setProjection({
      department: complete.department,
      industry: complete.industry,
      companySize: complete.companySize,
      useCase: complete.useCase,
      goals: complete.goals,
      connectorIds: connectorIds,
    });

    onComplete(complete);
  };

  const handleBack = () => {
    if (step === "industry") setStep("use-case");
    else if (step === "department") setStep("industry");
    else if (step === "company") setStep("department");
    else if (step === "goals") setStep("company");
    else if (step === "connectors") setStep("goals");
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-secondary/20 flex items-center justify-center p-4">
      <div className="w-full max-w-2xl">
        {step !== "use-case" && (
          <button
            onClick={handleBack}
            className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors mb-6"
          >
            <ChevronLeft className="w-4 h-4" />
            Back
          </button>
        )}

        <div className="space-y-6">
          {/* Progress indicator */}
          <div className="flex gap-2">
            {["use-case", "industry", "department", "company", "goals", "connectors"].map(
              (s, i) => (
                <div
                  key={s}
                  className={`h-1 flex-1 rounded-full transition-all ${
                    [
                      "use-case",
                      "industry",
                      "department",
                      "company",
                      "goals",
                      "connectors",
                    ].indexOf(step) >= i
                      ? "bg-primary"
                      : "bg-border"
                  }`}
                />
              )
            )}
          </div>

          {/* Content */}
          {step === "use-case" && (
            <div className="space-y-6">
              <div>
                <h1 className="text-3xl font-bold">Welcome to IntegrateWise</h1>
                <p className="text-muted-foreground mt-2">Let&apos;s set up your workspace</p>
              </div>

              <div className="grid grid-cols-1 gap-4">
                {USE_CASES.map((uc) => (
                  <button
                    key={uc.id}
                    onClick={() => handleUseCaseSelect(uc.id as OnboardingData["useCase"])}
                    className="flex items-start gap-4 p-4 rounded-lg border border-border hover:border-primary/40 hover:bg-secondary/40 transition-all text-left"
                  >
                    <span className="text-2xl">{uc.icon}</span>
                    <div>
                      <h3 className="font-medium">{uc.label}</h3>
                      <p className="text-sm text-muted-foreground">{uc.description}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === "industry" && (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-semibold">What industry are you in?</h2>
                <p className="text-muted-foreground mt-2">This helps us tailor your workspace</p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                {INDUSTRIES.map((ind) => (
                  <button
                    key={ind.id}
                    onClick={() => handleIndustrySelect(ind.id)}
                    className={`p-3 rounded-lg border transition-all text-left ${
                      data.industry === ind.id
                        ? "border-primary bg-primary/5"
                        : "border-border hover:border-primary/40 hover:bg-secondary/40"
                    }`}
                  >
                    <span className="text-lg mr-2">{ind.icon}</span>
                    <span className="text-sm font-medium">{ind.label}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === "department" && (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-semibold">What&apos;s your role?</h2>
                <p className="text-muted-foreground mt-2">
                  We&apos;ll project your workspace accordingly
                </p>
              </div>

              <div className="space-y-4">
                {DEPARTMENT_GROUPS.map((group) => (
                  <div key={group.category}>
                    <h3 className="text-xs font-semibold uppercase text-muted-foreground tracking-wider mb-2">
                      {group.category}
                    </h3>
                    <div className="grid grid-cols-2 gap-2">
                      {group.options.map((opt) => (
                        <button
                          key={opt.id}
                          onClick={() => handleDepartmentSelect(opt.id)}
                          className={`p-3 rounded-lg border transition-all text-left text-sm ${
                            data.department === opt.id
                              ? "border-primary bg-primary/5"
                              : "border-border hover:border-primary/40 hover:bg-secondary/40"
                          }`}
                        >
                          <span className="mr-2">{opt.icon}</span>
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {step === "company" && (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-semibold">How many people?</h2>
                <p className="text-muted-foreground mt-2">This helps scale your workflows</p>
              </div>

              <div className="grid grid-cols-3 gap-3">
                {COMPANY_SIZES.map((size) => (
                  <button
                    key={size.id}
                    onClick={() => handleCompanySizeSelect(size.id)}
                    className={`p-4 rounded-lg border transition-all text-center ${
                      data.companySize === size.id
                        ? "border-primary bg-primary/5"
                        : "border-border hover:border-primary/40 hover:bg-secondary/40"
                    }`}
                  >
                    <span className="text-lg block mb-1">{size.icon}</span>
                    <span className="text-xs font-medium">{size.label}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === "goals" && (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-semibold">What are your top goals?</h2>
                <p className="text-muted-foreground mt-2">Select all that apply (optional)</p>
              </div>

              <div className="grid grid-cols-1 gap-3">
                {[
                  { id: "growth", label: "Increase pipeline & growth", icon: "📈" },
                  { id: "efficiency", label: "Improve efficiency & reduce costs", icon: "⚡" },
                  { id: "retention", label: "Improve customer retention", icon: "🤝" },
                  { id: "insights", label: "Get better data insights", icon: "📊" },
                  { id: "collaboration", label: "Better team collaboration", icon: "👥" },
                ].map((goal) => (
                  <button
                    key={goal.id}
                    onClick={() => {
                      const goals = data.goals ?? [];
                      if (goals.includes(goal.id)) {
                        setData({ ...data, goals: goals.filter((g) => g !== goal.id) });
                      } else {
                        setData({ ...data, goals: [...goals, goal.id] });
                      }
                    }}
                    className={`p-3 rounded-lg border transition-all text-left flex items-center gap-3 ${
                      data.goals?.includes(goal.id)
                        ? "border-primary bg-primary/5"
                        : "border-border hover:border-primary/40 hover:bg-secondary/40"
                    }`}
                  >
                    <div
                      className={`w-5 h-5 rounded border flex items-center justify-center flex-shrink-0 ${
                        data.goals?.includes(goal.id)
                          ? "bg-primary border-primary"
                          : "border-border"
                      }`}
                    >
                      {data.goals?.includes(goal.id) && (
                        <span className="text-xs text-primary-foreground">✓</span>
                      )}
                    </div>
                    <span className="text-sm">{goal.label}</span>
                  </button>
                ))}
              </div>

              <Button onClick={() => handleGoalsSelect(data.goals ?? [])} className="w-full">
                Continue
              </Button>
            </div>
          )}

          {step === "connectors" && data.department && (
            <ConnectorsStep
              department={data.department}
              onComplete={handleConnectorsSelect}
              onBack={handleBack}
            />
          )}
        </div>
      </div>
    </div>
  );
}
