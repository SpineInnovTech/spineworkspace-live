/**
 * Tool Capability Matrix View — Shows discovered tools, their capabilities, and resolution
 */

"use client";

import React from "react";
import { usePlatform } from "../PlatformProvider";
import { iwTokens, cssVars } from "../../lib/design-tokens";

export function ToolCapabilityMatrixView() {
  const { discovery } = usePlatform();

  const connectors = discovery?.connectors.projected || [];
  const capabilities = discovery?.capabilities || [];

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
          Tool Capability Matrix
        </h2>
        <p
          style={{
            color: cssVars.mutedForeground,
            fontSize: iwTokens.typography.fontSize.sm,
            marginTop: iwTokens.spacing.xs,
          }}
        >
          Host-connected tools → discovered operations → resolved capabilities → workspace
          projection
        </p>
      </div>

      {/* Capability Resolution Path */}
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
          Capability Resolution Path
        </h3>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: iwTokens.spacing.sm,
            flexWrap: "wrap",
            justifyContent: "center",
          }}
        >
          {["Host Tool", "Tool Operation", "Semantic Capability", "Business Action"].map(
            (step, i) => (
              <React.Fragment key={step}>
                <div
                  style={{
                    padding: `${iwTokens.spacing.sm} ${iwTokens.spacing.md}`,
                    borderRadius: iwTokens.borderRadius.md,
                    border: `1px solid ${i === 3 ? cssVars.primary : cssVars.border}`,
                    background: i === 3 ? `${cssVars.primary}10` : "transparent",
                    fontSize: iwTokens.typography.fontSize.sm,
                    fontWeight: i === 3 ? 600 : 400,
                  }}
                >
                  {step}
                </div>
                {i < 3 && (
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke={cssVars.mutedForeground}
                    strokeWidth="2"
                  >
                    <path d="m9 18 6-6-6-6" />
                  </svg>
                )}
              </React.Fragment>
            )
          )}
        </div>
        <p
          style={{
            fontSize: iwTokens.typography.fontSize.xs,
            color: cssVars.mutedForeground,
            textAlign: "center",
            marginTop: iwTokens.spacing.md,
          }}
        >
          Effective access = Capability ∩ Tenant ∩ Connection Scope ∩ Role ∩ Host ∩ Policy ∩ Risk ∩
          Approval
        </p>
      </div>

      {/* Connected Tools */}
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
          Connected Tools ({connectors.length})
        </h3>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))",
            gap: iwTokens.spacing.md,
          }}
        >
          {connectors.map((conn) => (
            <div
              key={conn.connectorId}
              style={{
                padding: iwTokens.spacing.md,
                borderRadius: iwTokens.borderRadius.md,
                border: `1px solid ${cssVars.border}`,
                background: cssVars.background,
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  marginBottom: iwTokens.spacing.sm,
                }}
              >
                <div style={{ fontWeight: 600 }}>{conn.name}</div>
                <span
                  style={{
                    fontSize: "10px",
                    padding: "2px 8px",
                    borderRadius: iwTokens.borderRadius.full,
                    background: conn.connectionStatus === "connected" ? "#10B98110" : "#F59E0B10",
                    color: conn.connectionStatus === "connected" ? "#10B981" : "#F59E0B",
                  }}
                >
                  {conn.connectionStatus}
                </span>
              </div>
              <div
                style={{
                  fontSize: iwTokens.typography.fontSize.xs,
                  color: cssVars.mutedForeground,
                  marginBottom: iwTokens.spacing.sm,
                }}
              >
                {conn.domain} · {conn.category}
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "4px" }}>
                {conn.mcpTools.map((tool) => (
                  <span
                    key={tool}
                    style={{
                      fontSize: "10px",
                      padding: "2px 6px",
                      borderRadius: iwTokens.borderRadius.full,
                      background: `${cssVars.primary}10`,
                      color: cssVars.primary,
                      fontFamily: iwTokens.typography.fontFamily.mono,
                    }}
                  >
                    {tool}
                  </span>
                ))}
              </div>
              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  gap: "4px",
                  marginTop: iwTokens.spacing.xs,
                }}
              >
                {conn.capabilities.map((cap) => (
                  <span
                    key={cap}
                    style={{
                      fontSize: "10px",
                      padding: "2px 6px",
                      borderRadius: iwTokens.borderRadius.full,
                      background: "#10B98110",
                      color: "#10B981",
                    }}
                  >
                    {cap}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Resolved Capabilities */}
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
          Resolved Capabilities ({capabilities.length})
        </h3>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
            gap: iwTokens.spacing.md,
          }}
        >
          {capabilities.map((cap) => (
            <div
              key={cap.id}
              style={{
                padding: iwTokens.spacing.md,
                borderRadius: iwTokens.borderRadius.md,
                border: `1px solid ${cssVars.border}`,
                background: cssVars.background,
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  marginBottom: iwTokens.spacing.xs,
                }}
              >
                <div style={{ fontWeight: 600, fontSize: iwTokens.typography.fontSize.sm }}>
                  {cap.name}
                </div>
                <span
                  style={{
                    fontSize: "10px",
                    padding: "2px 8px",
                    borderRadius: iwTokens.borderRadius.full,
                    background: cap.availability === "available" ? "#10B98110" : "#F59E0B10",
                    color: cap.availability === "available" ? "#10B981" : "#F59E0B",
                  }}
                >
                  {cap.availability}
                </span>
              </div>
              <p
                style={{
                  fontSize: iwTokens.typography.fontSize.xs,
                  color: cssVars.mutedForeground,
                  marginBottom: iwTokens.spacing.sm,
                }}
              >
                {cap.description}
              </p>
              <div style={{ display: "flex", gap: iwTokens.spacing.xs, flexWrap: "wrap" }}>
                <span
                  style={{
                    fontSize: "10px",
                    padding: "2px 6px",
                    borderRadius: iwTokens.borderRadius.full,
                    background: cssVars.muted,
                    color: cssVars.mutedForeground,
                  }}
                >
                  {cap.mode}
                </span>
                {cap.governance?.approvalRequired && (
                  <span
                    style={{
                      fontSize: "10px",
                      padding: "2px 6px",
                      borderRadius: iwTokens.borderRadius.full,
                      background: "#F59E0B10",
                      color: "#F59E0B",
                    }}
                  >
                    HITL Required
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
