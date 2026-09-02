/**
 * Host Selector Component
 */

"use client";

import React from "react";
import { iwTokens, cssVars } from "../lib/design-tokens";
import type { HostEnvironment } from "../types";

interface HostSelectorProps {
  currentHost: HostEnvironment | null;
  availableHosts: HostEnvironment[];
  onSelect: (host: HostEnvironment) => void;
  onClose: () => void;
}

export function HostSelector({
  currentHost,
  availableHosts,
  onSelect,
  onClose,
}: HostSelectorProps) {
  return (
    <div
      style={{
        width: "100%",
        maxWidth: "500px",
        background: cssVars.card,
        border: `1px solid ${cssVars.border}`,
        borderRadius: iwTokens.borderRadius.xl,
        padding: iwTokens.spacing["2xl"],
        boxShadow: "0 20px 40px rgba(0,0,0,0.15)",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: iwTokens.spacing.lg,
        }}
      >
        <h2
          style={{
            fontSize: iwTokens.typography.fontSize.xl,
            fontWeight: 600,
            color: cssVars.foreground,
          }}
        >
          Select Environment
        </h2>
        <button
          onClick={onClose}
          style={{
            width: "32px",
            height: "32px",
            borderRadius: iwTokens.borderRadius.md,
            border: "none",
            background: "transparent",
            color: cssVars.mutedForeground,
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>
      </div>

      <p
        style={{
          color: cssVars.mutedForeground,
          marginBottom: iwTokens.spacing.lg,
          fontSize: iwTokens.typography.fontSize.sm,
        }}
      >
        Choose where you want to work. Each environment provides different capabilities.
      </p>

      <div style={{ display: "flex", flexDirection: "column", gap: iwTokens.spacing.sm }}>
        {availableHosts.map((host) => {
          const isCurrent = currentHost?.id === host.id;
          return (
            <button
              key={host.id}
              onClick={() => onSelect(host)}
              style={{
                display: "flex",
                alignItems: "center",
                gap: iwTokens.spacing.md,
                padding: iwTokens.spacing.md,
                borderRadius: iwTokens.borderRadius.lg,
                border: `2px solid ${isCurrent ? cssVars.primary : cssVars.border}`,
                background: isCurrent ? `${cssVars.primary}05` : "transparent",
                color: cssVars.foreground,
                textAlign: "left",
                cursor: "pointer",
                transition: "all 150ms ease",
                width: "100%",
              }}
            >
              <div
                style={{
                  width: "40px",
                  height: "40px",
                  borderRadius: iwTokens.borderRadius.md,
                  background: isCurrent ? `${cssVars.primary}15` : cssVars.muted,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {host.icon ? (
                  host.icon
                ) : (
                  <span
                    style={{
                      fontSize: iwTokens.typography.fontSize.lg,
                      fontWeight: 700,
                      color: isCurrent ? cssVars.primary : cssVars.mutedForeground,
                    }}
                  >
                    {host.label.charAt(0)}
                  </span>
                )}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ display: "flex", alignItems: "center", gap: iwTokens.spacing.sm }}>
                  <h3 style={{ fontSize: iwTokens.typography.fontSize.base, fontWeight: 600 }}>
                    {host.label}
                  </h3>
                  {isCurrent && (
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
                      Current
                    </span>
                  )}
                </div>
                <p
                  style={{
                    fontSize: iwTokens.typography.fontSize.sm,
                    color: cssVars.mutedForeground,
                    marginTop: 2,
                  }}
                >
                  {host.description}
                </p>
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: iwTokens.spacing.xs }}>
                {host.capabilities.map((cap) => (
                  <span
                    key={cap}
                    style={{
                      fontSize: iwTokens.typography.fontSize.xs,
                      padding: `2px 6px`,
                      borderRadius: iwTokens.borderRadius.full,
                      background: cssVars.muted,
                      color: cssVars.mutedForeground,
                    }}
                  >
                    {cap}
                  </span>
                ))}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
