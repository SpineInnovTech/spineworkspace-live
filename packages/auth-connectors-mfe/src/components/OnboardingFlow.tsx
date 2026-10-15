/**
 * Onboarding Flow Component - Multi-step wizard
 */

"use client";

import React, { useState } from "react";
import { useAuthConnectors } from "./AuthConnectorsProvider";
import { iwTokens, cssVars } from "../lib/design-tokens";
import type { OnboardingData } from "../types";

interface OnboardingFlowProps {
  onComplete?: () => void;
}

const STEPS = [
  { id: "welcome", label: "Welcome", description: "Host detected — choose your use case" },
  { id: "role", label: "Role", description: "Tell us about your role and department" },
  { id: "connectors", label: "Connectors", description: "Connectors projected from your host" },
  { id: "profile", label: "Profile", description: "Set up your profile" },
  { id: "preferences", label: "Preferences", description: "Configure your workspace preferences" },
];

const USE_CASES = [
  {
    value: "personal",
    label: "Personal",
    description: "Individual productivity and knowledge management",
  },
  { value: "work", label: "Work", description: "Professional projects and team collaboration" },
  {
    value: "business",
    label: "Business",
    description: "Business operations and customer management",
  },
];

const DEPARTMENTS = [
  { value: "CUSTOMER_SUCCESS", label: "Customer Success" },
  { value: "SALES", label: "Sales" },
  { value: "MARKETING", label: "Marketing" },
  { value: "REVOPS", label: "RevOps" },
  { value: "PRODUCT_ENGINEERING", label: "Product Engineering" },
  { value: "FINANCE", label: "Finance" },
  { value: "SERVICE", label: "Service" },
  { value: "PROCUREMENT", label: "Procurement" },
  { value: "IT_ADMIN", label: "IT Admin" },
  { value: "BIZOPS", label: "BizOps" },
  { value: "PERSONAL", label: "Personal" },
];

const CONNECTOR_CATEGORIES = [
  { id: "CRM", label: "CRM", connectors: ["salesforce", "hubspot", "pipedrive"] },
  {
    id: "Communication",
    label: "Communication",
    connectors: ["slack", "teams", "gmail", "outlook"],
  },
  { id: "Dev Tools", label: "Dev Tools", connectors: ["github", "gitlab", "jira", "linear"] },
  {
    id: "Productivity",
    label: "Productivity",
    connectors: ["notion", "airtable", "google-drive", "dropbox"],
  },
];

export function OnboardingFlow({ onComplete }: OnboardingFlowProps) {
  const { user, completeOnboarding, loading, hostEnvironment } = useAuthConnectors();
  const [currentStep, setCurrentStep] = useState(0);
  const [data, setData] = useState<OnboardingData>({
    connectors: {},
    userName: user?.name || "",
    workspacePreference: "WORK",
    notifications: true,
    onboardingComplete: false,
  });

  const step = STEPS[currentStep];
  const isFirst = currentStep === 0;
  const isLast = currentStep === STEPS.length - 1;

  const handleNext = () => {
    if (currentStep < STEPS.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      handleComplete();
    }
  };

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleComplete = async () => {
    await completeOnboarding(data);
    onComplete?.();
  };

  const updateData = (updates: Partial<OnboardingData>) => {
    setData((prev) => ({ ...prev, ...updates }));
  };

  const renderStepContent = () => {
    switch (step.id) {
      case "welcome":
        return (
          <div style={{ display: "flex", flexDirection: "column", gap: iwTokens.spacing.md }}>
            {/* Host detection display */}
            <div
              style={{
                padding: iwTokens.spacing.md,
                borderRadius: iwTokens.borderRadius.md,
                background: `${cssVars.primary}10`,
                border: `1px solid ${cssVars.primary}30`,
              }}
            >
              <div
                style={{
                  fontSize: iwTokens.typography.fontSize.sm,
                  color: cssVars.mutedForeground,
                  marginBottom: "4px",
                }}
              >
                Connected Host
              </div>
              <div style={{ fontWeight: 600, color: cssVars.foreground }}>
                {hostEnvironment?.label || "Detecting host..."}
              </div>
              <div
                style={{
                  fontSize: iwTokens.typography.fontSize.xs,
                  color: cssVars.mutedForeground,
                  marginTop: "2px",
                }}
              >
                Connectors and capabilities will be projected from this host
              </div>
            </div>

            {USE_CASES.map((uc) => (
              <button
                key={uc.value}
                type="button"
                onClick={() => updateData({ useCase: uc.value as OnboardingData["useCase"] })}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: iwTokens.spacing.md,
                  padding: iwTokens.spacing.lg,
                  borderRadius: iwTokens.borderRadius.lg,
                  border: `2px solid ${data.useCase === uc.value ? cssVars.primary : cssVars.border}`,
                  background: data.useCase === uc.value ? `${cssVars.primary}10` : cssVars.card,
                  color: cssVars.foreground,
                  textAlign: "left",
                  cursor: "pointer",
                  transition: "all 150ms ease",
                }}
              >
                <div
                  style={{
                    width: "12px",
                    height: "12px",
                    borderRadius: "50%",
                    border: `2px solid ${data.useCase === uc.value ? cssVars.primary : cssVars.border}`,
                    background: data.useCase === uc.value ? cssVars.primary : "transparent",
                  }}
                />
                <div>
                  <div style={{ fontWeight: 600, fontSize: iwTokens.typography.fontSize.base }}>
                    {uc.label}
                  </div>
                  <div
                    style={{
                      fontSize: iwTokens.typography.fontSize.sm,
                      color: cssVars.mutedForeground,
                    }}
                  >
                    {uc.description}
                  </div>
                </div>
              </button>
            ))}
          </div>
        );

      case "role":
        return (
          <div style={{ display: "flex", flexDirection: "column", gap: iwTokens.spacing.md }}>
            <div>
              <label
                style={{
                  display: "block",
                  fontSize: iwTokens.typography.fontSize.sm,
                  fontWeight: 500,
                  marginBottom: iwTokens.spacing.xs,
                }}
              >
                Department / Domain
              </label>
              <select
                value={data.domain || ""}
                onChange={(e) => updateData({ domain: e.target.value })}
                style={{
                  width: "100%",
                  padding: `${iwTokens.spacing.sm} ${iwTokens.spacing.md}`,
                  borderRadius: iwTokens.borderRadius.md,
                  border: `1px solid ${cssVars.border}`,
                  background: cssVars.inputBackground,
                  color: cssVars.foreground,
                  fontSize: iwTokens.typography.fontSize.base,
                }}
              >
                <option value="">Select department</option>
                {DEPARTMENTS.map((d) => (
                  <option key={d.value} value={d.value}>
                    {d.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label
                style={{
                  display: "block",
                  fontSize: iwTokens.typography.fontSize.sm,
                  fontWeight: 500,
                  marginBottom: iwTokens.spacing.xs,
                }}
              >
                Your Role
              </label>
              <input
                type="text"
                value={data.userRole || ""}
                onChange={(e) => updateData({ userRole: e.target.value })}
                placeholder="e.g., Senior Account Executive"
                style={{
                  width: "100%",
                  padding: `${iwTokens.spacing.sm} ${iwTokens.spacing.md}`,
                  borderRadius: iwTokens.borderRadius.md,
                  border: `1px solid ${cssVars.border}`,
                  background: cssVars.inputBackground,
                  color: cssVars.foreground,
                  fontSize: iwTokens.typography.fontSize.base,
                }}
              />
            </div>
          </div>
        );

      case "connectors":
        return (
          <div style={{ display: "flex", flexDirection: "column", gap: iwTokens.spacing.lg }}>
            <p
              style={{ color: cssVars.mutedForeground, fontSize: iwTokens.typography.fontSize.sm }}
            >
              Select the tools you use. We'll help you connect them.
            </p>
            {CONNECTOR_CATEGORIES.map((cat) => (
              <div
                key={cat.id}
                style={{ display: "flex", flexDirection: "column", gap: iwTokens.spacing.sm }}
              >
                <h4
                  style={{
                    fontSize: iwTokens.typography.fontSize.sm,
                    fontWeight: 600,
                    color: cssVars.mutedForeground,
                    textTransform: "uppercase",
                    letterSpacing: "0.05em",
                  }}
                >
                  {cat.label}
                </h4>
                <div style={{ display: "flex", flexWrap: "wrap", gap: iwTokens.spacing.sm }}>
                  {cat.connectors.map((connId) => (
                    <button
                      key={connId}
                      type="button"
                      onClick={() => {
                        const selected = { ...data.connectors };
                        if (selected[cat.id] === connId) {
                          delete selected[cat.id];
                        } else {
                          selected[cat.id] = connId;
                        }
                        updateData({ connectors: selected });
                      }}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: iwTokens.spacing.sm,
                        padding: `${iwTokens.spacing.sm} ${iwTokens.spacing.md}`,
                        borderRadius: iwTokens.borderRadius.md,
                        border: `2px solid ${data.connectors[cat.id] === connId ? cssVars.primary : cssVars.border}`,
                        background:
                          data.connectors[cat.id] === connId
                            ? `${cssVars.primary}10`
                            : cssVars.card,
                        color: cssVars.foreground,
                        cursor: "pointer",
                        transition: "all 150ms ease",
                      }}
                    >
                      <div
                        style={{
                          width: "10px",
                          height: "10px",
                          borderRadius: "50%",
                          border: `2px solid ${data.connectors[cat.id] === connId ? cssVars.primary : cssVars.border}`,
                          background:
                            data.connectors[cat.id] === connId ? cssVars.primary : "transparent",
                        }}
                      />
                      <span style={{ textTransform: "capitalize" }}>
                        {connId.replace("-", " ")}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        );

      case "profile":
        return (
          <div style={{ display: "flex", flexDirection: "column", gap: iwTokens.spacing.md }}>
            <div>
              <label
                style={{
                  display: "block",
                  fontSize: iwTokens.typography.fontSize.sm,
                  fontWeight: 500,
                  marginBottom: iwTokens.spacing.xs,
                }}
              >
                Display Name
              </label>
              <input
                type="text"
                value={data.userName}
                onChange={(e) => updateData({ userName: e.target.value })}
                style={{
                  width: "100%",
                  padding: `${iwTokens.spacing.sm} ${iwTokens.spacing.md}`,
                  borderRadius: iwTokens.borderRadius.md,
                  border: `1px solid ${cssVars.border}`,
                  background: cssVars.inputBackground,
                  color: cssVars.foreground,
                  fontSize: iwTokens.typography.fontSize.base,
                }}
              />
            </div>
          </div>
        );

      case "preferences":
        return (
          <div style={{ display: "flex", flexDirection: "column", gap: iwTokens.spacing.md }}>
            <div>
              <label
                style={{
                  display: "block",
                  fontSize: iwTokens.typography.fontSize.sm,
                  fontWeight: 500,
                  marginBottom: iwTokens.spacing.xs,
                }}
              >
                Default Workspace
              </label>
              <select
                value={data.workspacePreference}
                onChange={(e) => updateData({ workspacePreference: e.target.value as OnboardingData["workspacePreference"] })}
                style={{
                  width: "100%",
                  padding: `${iwTokens.spacing.sm} ${iwTokens.spacing.md}`,
                  borderRadius: iwTokens.borderRadius.md,
                  border: `1px solid ${cssVars.border}`,
                  background: cssVars.inputBackground,
                  color: cssVars.foreground,
                  fontSize: iwTokens.typography.fontSize.base,
                }}
              >
                <option value="WORK">Work</option>
                <option value="PERSONAL">Personal</option>
                <option value="BOTH">Both</option>
              </select>
            </div>
            <label
              style={{
                display: "flex",
                alignItems: "center",
                gap: iwTokens.spacing.sm,
                cursor: "pointer",
              }}
            >
              <input
                type="checkbox"
                checked={data.notifications}
                onChange={(e) => updateData({ notifications: e.target.checked })}
                style={{ width: "18px", height: "18px", accentColor: cssVars.primary }}
              />
              <span>Enable email notifications</span>
            </label>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div
      style={{
        maxWidth: "600px",
        margin: "0 auto",
        padding: iwTokens.spacing["2xl"],
        background: cssVars.card,
        border: `1px solid ${cssVars.border}`,
        borderRadius: iwTokens.borderRadius.xl,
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
                width: "32px",
                height: "32px",
                borderRadius: "50%",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: iwTokens.typography.fontSize.sm,
                fontWeight: 600,
                background: i <= currentStep ? cssVars.primary : cssVars.muted,
                color: i <= currentStep ? cssVars.primaryForeground : cssVars.mutedForeground,
                border: `2px solid ${i === currentStep ? cssVars.primary : "transparent"}`,
              }}
            >
              {i <= currentStep ? "✓" : i + 1}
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
      <div style={{ minHeight: "300px" }}>
        <h2
          style={{
            fontSize: iwTokens.typography.fontSize.xl,
            fontWeight: 600,
            marginBottom: iwTokens.spacing.xs,
          }}
        >
          {step.label}
        </h2>
        <p style={{ color: cssVars.mutedForeground, marginBottom: iwTokens.spacing.lg }}>
          {step.description}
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
          {isLast ? "Complete Setup" : loading ? "Saving..." : "Continue"}
        </button>
      </div>
    </div>
  );
}
