/**
 * Agent Status View — Shows the 5 bounded platform agents + Co-worker
 */

"use client";

import React from "react";
import { usePlatform } from "../PlatformProvider";
import { iwTokens, cssVars } from "../../lib/design-tokens";

const AGENTS = [
  {
    id: "twin",
    label: "Twin",
    role: "Communicator + Orchestrator",
    description:
      "Interprets intent, resolves context, plans, delegates, explains. Reasons over verified Spine data.",
    facing: "user",
    icon: "🧠",
  },
  {
    id: "triage",
    label: "Triage",
    role: "Communicator + Router",
    description:
      "Classifies, prioritizes, enriches, routes incoming work. Surfaces through Twin/Workbench.",
    facing: "user",
    icon: "🔀",
  },
  {
    id: "schemaGen",
    label: "Schema Generator",
    role: "Internal",
    description:
      "Inspects sources, detects entities/relationships/events, generates schema + mapping proposals.",
    facing: "internal",
    icon: "📐",
  },
  {
    id: "schemaOrch",
    label: "Schema Orchestrator",
    role: "Internal",
    description:
      "Owns schema lifecycle — discovery, comparison, mappings, binding, activation, rollback.",
    facing: "internal",
    icon: "🏗",
  },
  {
    id: "autoTuner",
    label: "Auto-Tuner",
    role: "Internal",
    description:
      "Tunes model selection, prompts, tool ordering, retries, memory retrieval, thresholds.",
    facing: "internal",
    icon: "🎛",
  },
  {
    id: "collaboration-log",
    label: "Collaboration Log",
    role: "Execution Worker",
    description:
      "Records agent collaboration threads and summarizes outcomes. Does not execute actions.",
    facing: "internal",
    icon: "⚙️",
  },
];

export function AgentStatusView() {
  const { agentStatus } = usePlatform();

  const getStatusColor = (status: string) => {
    switch (status) {
      case "processing":
        return "#3B82F6";
      case "waiting":
        return "#F59E0B";
      case "error":
        return "#EF4444";
      default:
        return "#10B981";
    }
  };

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
          Platform Agents
        </h2>
        <p
          style={{
            color: cssVars.mutedForeground,
            fontSize: iwTokens.typography.fontSize.sm,
            marginTop: iwTokens.spacing.xs,
          }}
        >
          Five bounded agents + Co-worker under Twin supervision
        </p>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))",
          gap: iwTokens.spacing.md,
        }}
      >
        {AGENTS.map((agent) => {
          const status = agentStatus[agent.id as keyof typeof agentStatus] || "idle";
          return (
            <div
              key={agent.id}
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
                  alignItems: "flex-start",
                  justifyContent: "space-between",
                  marginBottom: iwTokens.spacing.md,
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: iwTokens.spacing.md }}>
                  <div
                    style={{
                      width: "40px",
                      height: "40px",
                      borderRadius: iwTokens.borderRadius.md,
                      background: `${getStatusColor(status)}10`,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: "20px",
                    }}
                  >
                    {agent.icon}
                  </div>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: iwTokens.typography.fontSize.base }}>
                      {agent.label}
                    </div>
                    <div
                      style={{
                        fontSize: iwTokens.typography.fontSize.xs,
                        color: cssVars.mutedForeground,
                      }}
                    >
                      {agent.role}
                    </div>
                  </div>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: iwTokens.spacing.xs }}>
                  <span
                    style={{
                      width: "8px",
                      height: "8px",
                      borderRadius: "50%",
                      background: getStatusColor(status),
                    }}
                  />
                  <span
                    style={{
                      fontSize: "11px",
                      color: cssVars.mutedForeground,
                      textTransform: "capitalize",
                    }}
                  >
                    {status}
                  </span>
                </div>
              </div>
              <p
                style={{
                  fontSize: iwTokens.typography.fontSize.sm,
                  color: cssVars.mutedForeground,
                  lineHeight: 1.5,
                }}
              >
                {agent.description}
              </p>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: iwTokens.spacing.xs,
                  marginTop: iwTokens.spacing.md,
                  fontSize: "10px",
                  color: cssVars.mutedForeground,
                }}
              >
                <span
                  style={{
                    padding: "2px 8px",
                    borderRadius: iwTokens.borderRadius.full,
                    background: agent.facing === "user" ? "#3B82F610" : "#6B728010",
                    color: agent.facing === "user" ? "#3B82F6" : "#6B7280",
                    fontWeight: 500,
                  }}
                >
                  {agent.facing === "user" ? "User-facing" : "Internal"}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
