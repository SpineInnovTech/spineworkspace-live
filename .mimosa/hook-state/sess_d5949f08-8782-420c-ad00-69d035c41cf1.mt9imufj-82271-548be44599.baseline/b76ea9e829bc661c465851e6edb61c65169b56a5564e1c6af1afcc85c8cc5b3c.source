/**
 * OODA Pipeline View — Observe → Orient → Decide → Act pipeline visualization
 */

"use client";

import React from "react";
import { usePlatform } from "../PlatformProvider";
import { iwTokens, cssVars } from "../../lib/design-tokens";

export function OODAPipelineView() {
  const { ooda } = usePlatform();

  const stages = [
    {
      id: "observe",
      label: "Observe",
      sublabel: "Store in Spine",
      icon: "👁",
      color: "#3B82F6",
      ...ooda.observe,
    },
    {
      id: "orient",
      label: "Orient",
      sublabel: "Ask your Twin",
      icon: "🧭",
      color: "#8B5CF6",
      ...ooda.orient,
    },
    {
      id: "decide",
      label: "Decide",
      sublabel: "Assign your Twin",
      icon: "🎯",
      color: "#F59E0B",
      ...ooda.decide,
    },
    {
      id: "act",
      label: "Act",
      sublabel: "Approve Twin's Action",
      icon: "⚡",
      color: "#10B981",
      ...ooda.act,
    },
  ];

  const totalCompleted = stages.reduce((sum, s) => sum + s.completed, 0);
  const totalActive = stages.reduce((sum, s) => sum + s.active, 0);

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
          OODA Pipeline
        </h2>
        <p
          style={{
            color: cssVars.mutedForeground,
            fontSize: iwTokens.typography.fontSize.sm,
            marginTop: iwTokens.spacing.xs,
          }}
        >
          Observe → Orient → Decide → Act — the universal control grammar
        </p>
      </div>

      {/* Summary */}
      <div style={{ display: "flex", gap: iwTokens.spacing.md }}>
        <div
          style={{
            padding: iwTokens.spacing.md,
            borderRadius: iwTokens.borderRadius.lg,
            border: `1px solid ${cssVars.border}`,
            background: cssVars.card,
            flex: 1,
            textAlign: "center",
          }}
        >
          <div
            style={{
              fontSize: iwTokens.typography.fontSize["2xl"],
              fontWeight: 700,
              color: cssVars.primary,
            }}
          >
            {totalActive}
          </div>
          <div
            style={{ fontSize: iwTokens.typography.fontSize.xs, color: cssVars.mutedForeground }}
          >
            Active
          </div>
        </div>
        <div
          style={{
            padding: iwTokens.spacing.md,
            borderRadius: iwTokens.borderRadius.lg,
            border: `1px solid ${cssVars.border}`,
            background: cssVars.card,
            flex: 1,
            textAlign: "center",
          }}
        >
          <div
            style={{
              fontSize: iwTokens.typography.fontSize["2xl"],
              fontWeight: 700,
              color: "#10B981",
            }}
          >
            {totalCompleted}
          </div>
          <div
            style={{ fontSize: iwTokens.typography.fontSize.xs, color: cssVars.mutedForeground }}
          >
            Completed
          </div>
        </div>
      </div>

      {/* Pipeline stages */}
      <div
        style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: iwTokens.spacing.md }}
      >
        {stages.map((stage, i) => (
          <div key={stage.id} style={{ position: "relative" }}>
            <div
              style={{
                padding: iwTokens.spacing.lg,
                borderRadius: iwTokens.borderRadius.lg,
                border: `2px solid ${stage.color}20`,
                background: `${stage.color}05`,
                textAlign: "center",
              }}
            >
              <div style={{ fontSize: "24px", marginBottom: iwTokens.spacing.sm }}>
                {stage.icon}
              </div>
              <div
                style={{
                  fontWeight: 600,
                  fontSize: iwTokens.typography.fontSize.base,
                  color: cssVars.foreground,
                }}
              >
                {stage.label}
              </div>
              <div
                style={{
                  fontSize: iwTokens.typography.fontSize.xs,
                  color: cssVars.mutedForeground,
                  marginTop: "2px",
                }}
              >
                {stage.sublabel}
              </div>
              <div
                style={{
                  display: "flex",
                  justifyContent: "center",
                  gap: iwTokens.spacing.md,
                  marginTop: iwTokens.spacing.md,
                  fontSize: iwTokens.typography.fontSize.sm,
                }}
              >
                <div>
                  <div style={{ fontWeight: 600, color: stage.color }}>{stage.active}</div>
                  <div style={{ fontSize: "10px", color: cssVars.mutedForeground }}>active</div>
                </div>
                <div>
                  <div style={{ fontWeight: 600, color: "#10B981" }}>{stage.completed}</div>
                  <div style={{ fontSize: "10px", color: cssVars.mutedForeground }}>done</div>
                </div>
              </div>
            </div>
            {i < 3 && (
              <div
                style={{
                  position: "absolute",
                  right: "-12px",
                  top: "50%",
                  transform: "translateY(-50%)",
                  zIndex: 1,
                }}
              >
                <svg
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke={cssVars.mutedForeground}
                  strokeWidth="2"
                >
                  <path d="m9 18 6-6-6-6" />
                </svg>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Execution lifecycle */}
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
          Execution Lifecycle
        </h3>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: iwTokens.spacing.xs,
            flexWrap: "wrap",
            justifyContent: "center",
          }}
        >
          {[
            "Draft",
            "Prepared",
            "Approval Required",
            "Approved",
            "Queued",
            "Executing",
            "Provider Ack",
            "Re-ingesting",
            "Verifying",
            "Reconciling",
            "Confirmed",
          ].map((step, i) => (
            <React.Fragment key={step}>
              <div
                style={{
                  padding: `${iwTokens.spacing.xs} ${iwTokens.spacing.sm}`,
                  borderRadius: iwTokens.borderRadius.md,
                  border: `1px solid ${i === 10 ? "#10B981" : cssVars.border}`,
                  background: i === 10 ? "#10B98110" : "transparent",
                  fontSize: "11px",
                  fontWeight: i === 10 ? 600 : 400,
                  color: cssVars.foreground,
                  whiteSpace: "nowrap",
                }}
              >
                {step}
              </div>
              {i < 10 && (
                <svg
                  width="12"
                  height="12"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke={cssVars.mutedForeground}
                  strokeWidth="2"
                >
                  <path d="m9 18 6-6-6-6" />
                </svg>
              )}
            </React.Fragment>
          ))}
        </div>
      </div>
    </div>
  );
}
