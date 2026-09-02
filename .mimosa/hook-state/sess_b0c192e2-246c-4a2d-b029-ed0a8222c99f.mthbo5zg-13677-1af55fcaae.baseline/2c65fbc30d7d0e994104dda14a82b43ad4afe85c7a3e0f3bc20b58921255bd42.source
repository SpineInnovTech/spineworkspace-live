/**
 * Activation Manager View — Activation status, blockers, and activation flow
 */

"use client";

import React from "react";
import { usePlatform } from "../PlatformProvider";
import { iwTokens, cssVars } from "../../lib/design-tokens";

export function ActivationManagerView() {
  const { discovery } = usePlatform();

  const activationSteps = [
    {
      id: "identity",
      label: "Identity & Auth",
      status: "complete",
      description: "Descope identity configured",
    },
    {
      id: "tenant",
      label: "Tenant Provisioning",
      status: "complete",
      description: "Tenant and workspace created",
    },
    {
      id: "spine",
      label: "Spine Schema",
      status: "complete",
      description: "Mandatory Base Spine active",
    },
    {
      id: "connectors",
      label: "Connector Discovery",
      status: "complete",
      description: `${discovery?.connectors.connected || 0} connectors connected`,
    },
    {
      id: "capabilities",
      label: "Capability Resolution",
      status: "complete",
      description: `${discovery?.capabilities.length || 0} capabilities resolved`,
    },
    {
      id: "projection",
      label: "Projection Compilation",
      status: "complete",
      description: "Workbench projections compiled",
    },
    {
      id: "agents",
      label: "Agent Activation",
      status: "complete",
      description: "Twin + Triage active",
    },
    {
      id: "memory",
      label: "Memory System",
      status: "complete",
      description: "10-category memory system active",
    },
    {
      id: "governance",
      label: "Governance Policy",
      status: "complete",
      description: "HITL gates configured",
    },
    {
      id: "observability",
      label: "Observability",
      status: "complete",
      description: "Audit + telemetry active",
    },
  ];

  const completeCount = activationSteps.filter((s) => s.status === "complete").length;
  const progress = (completeCount / activationSteps.length) * 100;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: iwTokens.spacing.lg }}>
      <div>
        <h2
          style={{
            fontSize: iwTokens.typography.fontSize.xl,
            fontWeight: 600,
            color: cssVars.foreground,
          }}
        >
          Activation Hub
        </h2>
        <p
          style={{
            color: cssVars.mutedForeground,
            fontSize: iwTokens.typography.fontSize.sm,
            marginTop: iwTokens.spacing.xs,
          }}
        >
          Tenant activation status — all systems must be green before go-live
        </p>
      </div>

      {/* Progress */}
      <div
        style={{
          padding: iwTokens.spacing.lg,
          borderRadius: iwTokens.borderRadius.lg,
          border: `1px solid ${cssVars.border}`,
          background: cssVars.card,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: iwTokens.spacing.md,
          }}
        >
          <span style={{ fontWeight: 600 }}>Activation Progress</span>
          <span
            style={{ fontSize: iwTokens.typography.fontSize.sm, color: cssVars.mutedForeground }}
          >
            {completeCount}/{activationSteps.length} complete
          </span>
        </div>
        <div
          style={{
            height: "8px",
            borderRadius: iwTokens.borderRadius.full,
            background: cssVars.muted,
            overflow: "hidden",
          }}
        >
          <div
            style={{
              height: "100%",
              width: `${progress}%`,
              background: progress === 100 ? "#10B981" : cssVars.primary,
              borderRadius: iwTokens.borderRadius.full,
              transition: "width 500ms ease",
            }}
          />
        </div>
        {discovery?.activation.blockers && discovery.activation.blockers.length > 0 && (
          <div
            style={{
              marginTop: iwTokens.spacing.md,
              padding: iwTokens.spacing.md,
              borderRadius: iwTokens.borderRadius.md,
              background: "#F59E0B10",
              border: "1px solid #F59E0B",
            }}
          >
            <div
              style={{
                fontWeight: 600,
                color: "#F59E0B",
                fontSize: iwTokens.typography.fontSize.sm,
                marginBottom: iwTokens.spacing.xs,
              }}
            >
              Blockers
            </div>
            {discovery.activation.blockers.map((b, i) => (
              <div
                key={i}
                style={{
                  fontSize: iwTokens.typography.fontSize.xs,
                  color: cssVars.mutedForeground,
                }}
              >
                {b.code}: {b.message}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Steps */}
      <div
        style={{
          padding: iwTokens.spacing.lg,
          borderRadius: iwTokens.borderRadius.lg,
          border: `1px solid ${cssVars.border}`,
          background: cssVars.card,
        }}
      >
        <h3
          style={{
            fontSize: iwTokens.typography.fontSize.base,
            fontWeight: 600,
            marginBottom: iwTokens.spacing.md,
          }}
        >
          Activation Steps
        </h3>
        <div style={{ display: "flex", flexDirection: "column", gap: iwTokens.spacing.sm }}>
          {activationSteps.map((step, i) => (
            <div
              key={step.id}
              style={{
                display: "flex",
                alignItems: "center",
                gap: iwTokens.spacing.md,
                padding: `${iwTokens.spacing.sm} ${iwTokens.spacing.md}`,
                borderRadius: iwTokens.borderRadius.md,
                background: cssVars.background,
              }}
            >
              <div
                style={{
                  width: "24px",
                  height: "24px",
                  borderRadius: "50%",
                  background: step.status === "complete" ? "#10B981" : cssVars.muted,
                  color: step.status === "complete" ? "#fff" : cssVars.mutedForeground,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: "12px",
                  fontWeight: 600,
                  flexShrink: 0,
                }}
              >
                {step.status === "complete" ? "✓" : i + 1}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 500, fontSize: iwTokens.typography.fontSize.sm }}>
                  {step.label}
                </div>
                <div
                  style={{
                    fontSize: iwTokens.typography.fontSize.xs,
                    color: cssVars.mutedForeground,
                  }}
                >
                  {step.description}
                </div>
              </div>
              <span
                style={{
                  fontSize: "10px",
                  padding: "2px 8px",
                  borderRadius: iwTokens.borderRadius.full,
                  background: step.status === "complete" ? "#10B98110" : "#F59E0B10",
                  color: step.status === "complete" ? "#10B981" : "#F59E0B",
                  fontWeight: 500,
                }}
              >
                {step.status}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
