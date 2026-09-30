/**
 * Onboarding Flow Component - Multi-step wizard
 * Uses extracted step components for maintainability
 */

"use client";

import React, { useState, useCallback } from "react";
import { useAuthOnboarding } from "./AuthOnboardingProvider";
import { iwTokens, cssVars } from "../lib/design-tokens";
import type { OnboardingData } from "../types";
import { WelcomeStep } from "./steps/WelcomeStep";
import { ProfileStep } from "./steps/ProfileStep";
import { GoalsStep } from "./steps/GoalsStep";
import { ConnectorsStep } from "./steps/ConnectorsStep";

const STEPS = [
  { id: "welcome", label: "Welcome", description: "Choose your primary use case" },
  { id: "profile", label: "Profile", description: "Tell us about your role and department" },
  { id: "goals", label: "Goals", description: "Set your goals and create your first workspace" },
  { id: "connectors", label: "Connectors", description: "Select tools you want to connect" },
  { id: "complete", label: "Complete", description: "Welcome to your workspace" },
] as const;

type StepId = (typeof STEPS)[number]["id"];

interface OnboardingFlowProps {
  onComplete?: () => void;
}

export function OnboardingFlow({ onComplete }: OnboardingFlowProps) {
  const { user, completeOnboarding, loading } = useAuthOnboarding();
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [data, setData] = useState<OnboardingData>({
    connectors: {},
    userName: user?.name || "",
    workspacePreference: "WORK",
    notifications: true,
    onboardingComplete: false,
  });
  const [spineInitialized, setSpineInitialized] = useState(false);

  const currentStep = STEPS[currentStepIndex];
  const isFirst = currentStepIndex === 0;
  const isLast = currentStepIndex === STEPS.length - 1;

  const updateData = useCallback((updates: Partial<OnboardingData>) => {
    setData((prev) => ({ ...prev, ...updates }));
  }, []);

  const handleNext = useCallback(() => {
    if (currentStepIndex < STEPS.length - 1) {
      setCurrentStepIndex((prev) => prev + 1);
    } else {
      handleComplete();
    }
  }, [currentStepIndex]);

  const handleBack = useCallback(() => {
    if (currentStepIndex > 0) {
      setCurrentStepIndex((prev) => prev - 1);
    }
  }, [currentStepIndex]);

  const handleComplete = useCallback(async () => {
    await completeOnboarding({ ...data, onboardingComplete: true });
    onComplete?.();
  }, [completeOnboarding, data, onComplete]);

  const handleSpineInit = useCallback((initData: { industry: string; department: string }) => {
    setSpineInitialized(true);
    // Could trigger backend spine initialization here
    console.log("[OnboardingFlow] Spine init triggered:", initData);
  }, []);

  const renderStepContent = () => {
    switch (currentStep.id) {
      case "welcome":
        return (
          <WelcomeStep
            onComplete={(welcomeData) => {
              updateData({ useCase: welcomeData.useCase });
              handleNext();
            }}
          />
        );

      case "profile":
        return (
          <ProfileStep
            onComplete={(profileData) => {
              updateData({
                industry: profileData.industry,
                department: profileData.department,
                companySize: profileData.companySize,
              });
              handleNext();
            }}
            onBack={handleBack}
            onSpineInit={handleSpineInit}
          />
        );

      case "goals":
        return (
          <GoalsStep
            onComplete={(goalsData) => {
              updateData({
                goal: goalsData.goal,
                workspaceName: goalsData.workspaceName,
                workspaceType: goalsData.workspaceType,
              });
              handleNext();
            }}
            onBack={handleBack}
          />
        );

      case "connectors":
        return (
          <ConnectorsStep
            onComplete={(connectorData) => {
              updateData({
                connectors: Object.fromEntries(
                  connectorData.connectors.map((c) => [c.provider, c.flowType])
                ),
              });
              handleNext();
            }}
            onBack={handleBack}
            role={data.department}
            industry={data.industry}
          />
        );

      case "complete":
        return (
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: iwTokens.spacing.lg,
              textAlign: "center",
              padding: iwTokens.spacing["3xl"],
            }}
          >
            <div
              style={{
                width: "80px",
                height: "80px",
                borderRadius: "50%",
                background: `${cssVars.primary}15`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <svg
                width="40"
                height="40"
                viewBox="0 0 24 24"
                fill="none"
                stroke={cssVars.primary}
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <polyline points="20 6 9 17 4 12"></polyline>
              </svg>
            </div>
            <h3
              style={{
                fontSize: iwTokens.typography.fontSize["2xl"],
                fontWeight: 700,
                color: cssVars.foreground,
              }}
            >
              Welcome to SpineWorkspace!
            </h3>
            <p
              style={{
                color: cssVars.mutedForeground,
                maxWidth: "400px",
                fontSize: iwTokens.typography.fontSize.base,
              }}
            >
              Your workspace is ready. Install your first connector from the Marketplace to start
              bringing in data.
            </p>
            <div
              style={{ display: "flex", gap: iwTokens.spacing.md, marginTop: iwTokens.spacing.md }}
            >
              <button
                onClick={() => {
                  if (typeof window !== "undefined") window.location.href = "/marketplace";
                }}
                style={{
                  padding: `${iwTokens.spacing.sm} ${iwTokens.spacing.lg}`,
                  borderRadius: iwTokens.borderRadius.lg,
                  background: cssVars.primary,
                  color: cssVars.primaryForeground,
                  border: "none",
                  fontSize: iwTokens.typography.fontSize.base,
                  fontWeight: 600,
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  gap: iwTokens.spacing.sm,
                }}
              >
                Browse Marketplace
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <line x1="5" y1="12" x2="19" y2="12"></line>
                  <polyline points="12 5 19 12 12 19"></polyline>
                </svg>
              </button>
              <button
                onClick={() => {
                  if (typeof window !== "undefined") window.location.href = "/app";
                }}
                style={{
                  padding: `${iwTokens.spacing.sm} ${iwTokens.spacing.lg}`,
                  borderRadius: iwTokens.borderRadius.lg,
                  background: "transparent",
                  color: cssVars.foreground,
                  border: `1px solid ${cssVars.border}`,
                  fontSize: iwTokens.typography.fontSize.base,
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                Skip for Now
              </button>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div
      style={{
        maxWidth: "720px",
        margin: "0 auto",
        padding: iwTokens.spacing["2xl"],
        background: cssVars.card,
        border: `1px solid ${cssVars.border}`,
        borderRadius: iwTokens.borderRadius.xl,
        minHeight: "600px",
      }}
    >
      {/* Progress Steps */}
      <div
        style={{ display: "flex", gap: iwTokens.spacing.md, marginBottom: iwTokens.spacing["2xl"] }}
      >
        {STEPS.map((s, i) => (
          <div
            key={s.id}
            style={{
              flex: 1,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: iwTokens.spacing.xs,
            }}
          >
            <div
              style={{
                width: "36px",
                height: "36px",
                borderRadius: "50%",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: iwTokens.typography.fontSize.sm,
                fontWeight: 600,
                background: i <= currentStepIndex ? cssVars.primary : cssVars.muted,
                color: i <= currentStepIndex ? cssVars.primaryForeground : cssVars.mutedForeground,
                border: `2px solid ${i === currentStepIndex ? cssVars.primary : "transparent"}`,
              }}
            >
              {i <= currentStepIndex ? "✓" : i + 1}
            </div>
            <span
              style={{
                fontSize: iwTokens.typography.fontSize.xs,
                color: cssVars.mutedForeground,
                textAlign: "center",
              }}
            >
              {s.label}
            </span>
          </div>
        ))}
      </div>

      {/* Step Content */}
      <div style={{ minHeight: "400px" }}>
        <h2
          style={{
            fontSize: iwTokens.typography.fontSize.xl,
            fontWeight: 700,
            marginBottom: iwTokens.spacing.xs,
            color: cssVars.foreground,
          }}
        >
          {currentStep.label}
        </h2>
        <p
          style={{
            color: cssVars.mutedForeground,
            marginBottom: iwTokens.spacing.lg,
            fontSize: iwTokens.typography.fontSize.base,
          }}
        >
          {currentStep.description}
        </p>
        {renderStepContent()}
      </div>

      {/* Navigation */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          marginTop: iwTokens.spacing["2xl"],
          paddingTop: iwTokens.spacing.lg,
          borderTop: `1px solid ${cssVars.border}`,
        }}
      >
        <button
          onClick={handleBack}
          disabled={isFirst}
          style={{
            padding: `${iwTokens.spacing.sm} ${iwTokens.spacing.md}`,
            borderRadius: iwTokens.borderRadius.md,
            border: `1px solid ${cssVars.border}`,
            background: "transparent",
            color: cssVars.foreground,
            fontSize: iwTokens.typography.fontSize.base,
            fontWeight: 500,
            cursor: isFirst ? "not-allowed" : "pointer",
            opacity: isFirst ? 0.5 : 1,
          }}
        >
          Back
        </button>
        <button
          onClick={handleNext}
          disabled={loading}
          style={{
            padding: `${iwTokens.spacing.sm} ${iwTokens.spacing.md}`,
            borderRadius: iwTokens.borderRadius.md,
            background: cssVars.primary,
            color: cssVars.primaryForeground,
            border: "none",
            fontSize: iwTokens.typography.fontSize.base,
            fontWeight: 500,
            cursor: loading ? "not-allowed" : "pointer",
            opacity: loading ? 0.7 : 1,
          }}
        >
          {currentStep.id === "complete" ? "Get Started" : loading ? "Saving..." : "Continue"}
        </button>
      </div>
    </div>
  );
}
