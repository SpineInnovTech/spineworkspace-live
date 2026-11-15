/**
 * Connector Card Component
 */

"use client";

import React from "react";
import { iwTokens, cssVars } from "../lib/design-tokens";
import type { ConnectorUI } from "../types";

interface ConnectorCardProps {
  connector: ConnectorUI;
  installed: boolean;
}

export function ConnectorCard({ connector, installed }: ConnectorCardProps) {
  const getCategoryColor = (category: string) => {
    const colors: Record<string, string> = {
      CRM: "#1a3a2a",
      Communication: "#2a5a8a",
      "Dev Tools": "#5a2a7a",
      Productivity: "#7a5a1a",
      Finance: "#1a5a3a",
      Storage: "#4a4a4a",
      Support: "#8a3a2a",
      MCP: "#6a3a6a",
    };
    return colors[category] || cssVars.primary;
  };

  const categoryColor = getCategoryColor(connector.category);

  return (
    <div
      style={{
        padding: iwTokens.spacing.lg,
        borderRadius: iwTokens.borderRadius.lg,
        border: `1px solid ${installed ? cssVars.primary : cssVars.border}`,
        background: installed ? `${cssVars.primary}05` : cssVars.card,
        transition: "all 150ms ease",
        display: "flex",
        flexDirection: "column",
        gap: iwTokens.spacing.md,
      }}
    >
      {/* Header */}
      <div
        style={{
          display: "flex",
          alignItems: "flex-start",
          justifyContent: "space-between",
          gap: iwTokens.spacing.md,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: iwTokens.spacing.md }}>
          <div
            style={{
              width: "48px",
              height: "48px",
              borderRadius: iwTokens.borderRadius.md,
              background: `${categoryColor}15`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            {connector.logoUrl ? (
              <img
                src={connector.logoUrl}
                alt={connector.name}
                style={{ width: "28px", height: "28px", objectFit: "contain" }}
              />
            ) : (
              <span
                style={{
                  fontSize: iwTokens.typography.fontSize["2xl"],
                  fontWeight: 700,
                  color: categoryColor,
                }}
              >
                {connector.name.charAt(0)}
              </span>
            )}
          </div>
          <div>
            <h3
              style={{
                fontSize: iwTokens.typography.fontSize.lg,
                fontWeight: 600,
                color: cssVars.foreground,
              }}
            >
              {connector.name}
            </h3>
            <span
              style={{
                fontSize: iwTokens.typography.fontSize.xs,
                fontWeight: 500,
                padding: `2px 8px`,
                borderRadius: iwTokens.borderRadius.full,
                background: `${categoryColor}15`,
                color: categoryColor,
                textTransform: "uppercase",
                letterSpacing: "0.05em",
              }}
            >
              {connector.category}
            </span>
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: iwTokens.spacing.sm }}>
          <span
            style={{
              width: "8px",
              height: "8px",
              borderRadius: "50%",
              background:
                connector.availability === "healthy"
                  ? "#10B981"
                  : connector.availability === "degraded"
                    ? "#F59E0B"
                    : "#EF4444",
            }}
            title={connector.availability}
          />
          {installed && (
            <span
              style={{
                fontSize: iwTokens.typography.fontSize.xs,
                fontWeight: 500,
                padding: `2px 8px`,
                borderRadius: iwTokens.borderRadius.full,
                background: `${cssVars.primary}15`,
                color: cssVars.primary,
              }}
            >
              Connected
            </span>
          )}
        </div>
      </div>

      {/* Description */}
      {connector.description && (
        <p
          style={{
            color: cssVars.mutedForeground,
            fontSize: iwTokens.typography.fontSize.sm,
            lineHeight: 1.5,
          }}
        >
          {connector.description}
        </p>
      )}

      {/* Auth Type & MCP Tools */}
      <div style={{ display: "flex", flexWrap: "wrap", gap: iwTokens.spacing.sm }}>
        <span
          style={{
            fontSize: iwTokens.typography.fontSize.xs,
            padding: `2px 8px`,
            borderRadius: iwTokens.borderRadius.full,
            background: cssVars.muted,
            color: cssVars.mutedForeground,
          }}
        >
          {connector.authType === "oauth" ? "OAuth" : "API Key"}
        </span>
        {connector.mcpTools && connector.mcpTools.length > 0 && (
          <>
            {connector.mcpTools.slice(0, 3).map((tool) => (
              <span
                key={tool}
                style={{
                  fontSize: iwTokens.typography.fontSize.xs,
                  padding: `2px 8px`,
                  borderRadius: iwTokens.borderRadius.full,
                  background: `${cssVars.goldAccent}15`,
                  color: cssVars.goldAccent,
                  fontFamily: iwTokens.typography.fontFamily.mono,
                }}
              >
                MCP: {tool}
              </span>
            ))}
            {connector.mcpTools.length > 3 && (
              <span
                style={{
                  fontSize: iwTokens.typography.fontSize.xs,
                  padding: `2px 8px`,
                  borderRadius: iwTokens.borderRadius.full,
                  background: cssVars.muted,
                  color: cssVars.mutedForeground,
                }}
              >
                +{connector.mcpTools.length - 3} more
              </span>
            )}
          </>
        )}
      </div>

      {/* Actions */}
      <div style={{ display: "flex", gap: iwTokens.spacing.sm, marginTop: iwTokens.spacing.xs }}>
        <button
          type="button"
          disabled={installed}
          style={{
            flex: 1,
            padding: `${iwTokens.spacing.sm} ${iwTokens.spacing.md}`,
            borderRadius: iwTokens.borderRadius.md,
            border: installed ? "none" : `1px solid ${cssVars.border}`,
            background: installed ? cssVars.muted : cssVars.primary,
            color: installed ? cssVars.mutedForeground : cssVars.primaryForeground,
            fontSize: iwTokens.typography.fontSize.sm,
            fontWeight: 500,
            cursor: installed ? "not-allowed" : "pointer",
            transition: "all 150ms ease",
          }}
        >
          {installed ? "Connected" : "Connect"}
        </button>
        <button
          type="button"
          style={{
            padding: `${iwTokens.spacing.sm} ${iwTokens.spacing.md}`,
            borderRadius: iwTokens.borderRadius.md,
            border: `1px solid ${cssVars.border}`,
            background: "transparent",
            color: cssVars.foreground,
            fontSize: iwTokens.typography.fontSize.sm,
            fontWeight: 500,
            cursor: "pointer",
          }}
        >
          Configure
        </button>
      </div>
    </div>
  );
}
