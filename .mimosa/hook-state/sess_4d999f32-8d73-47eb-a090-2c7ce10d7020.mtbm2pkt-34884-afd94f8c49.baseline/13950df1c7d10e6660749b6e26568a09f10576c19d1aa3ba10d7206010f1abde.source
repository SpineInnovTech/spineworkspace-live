"use client";

import React, { useCallback, useEffect, useState } from "react";
import { AlertCircle, CheckCircle2, Loader2, Plug, Plus, RefreshCw } from "lucide-react";

import { cssVars, iwTokens } from "../lib/design-tokens";
import type {
  ConnectedTool,
  WorkspaceDiscoveryLoader,
  WorkspaceDiscoveryState,
} from "../lib/workspace-discovery";

export interface ConnectedToolsDisplayProps {
  loadDiscovery: WorkspaceDiscoveryLoader;
  onAddTool?: () => void;
  onToolSelect?: (tool: ConnectedTool) => void;
}

export function ConnectedToolsDisplay({
  loadDiscovery,
  onAddTool,
  onToolSelect,
}: ConnectedToolsDisplayProps) {
  const [tools, setTools] = useState<ConnectedTool[]>([]);
  const [state, setState] = useState<WorkspaceDiscoveryState>("pending");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const snapshot = await loadDiscovery();
      setTools(snapshot.connectedTools);
      setState(snapshot.state);
      setError(null);
    } catch (cause) {
      setTools([]);
      setState("degraded");
      setError(cause instanceof Error ? cause.message : "Connected tools are unavailable.");
    } finally {
      setLoading(false);
    }
  }, [loadDiscovery]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return (
    <section style={{ display: "flex", flexDirection: "column", gap: iwTokens.spacing.lg }}>
      <header
        style={{
          minHeight: "48px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: iwTokens.spacing.md,
        }}
      >
        <div>
          <h1
            style={{
              margin: 0,
              color: cssVars.foreground,
              fontSize: iwTokens.typography.fontSize["2xl"],
              fontWeight: 600,
            }}
          >
            Connected Tools
          </h1>
          <p
            style={{
              margin: `${iwTokens.spacing.xs} 0 0`,
              color: cssVars.mutedForeground,
              fontSize: iwTokens.typography.fontSize.sm,
            }}
          >
            {tools.length} active
            {state !== "ready" ? ` · ${state}` : ""}
          </p>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: iwTokens.spacing.sm }}>
          <button
            type="button"
            aria-label="Refresh connected tools"
            title="Refresh connected tools"
            onClick={() => void refresh()}
            disabled={loading}
            style={{
              width: "36px",
              height: "36px",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              border: `1px solid ${cssVars.border}`,
              borderRadius: iwTokens.borderRadius.md,
              background: cssVars.card,
              color: cssVars.foreground,
              cursor: loading ? "wait" : "pointer",
            }}
          >
            <RefreshCw size={16} />
          </button>
          {onAddTool && (
            <button
              type="button"
              onClick={onAddTool}
              style={{
                minHeight: "36px",
                display: "inline-flex",
                alignItems: "center",
                gap: iwTokens.spacing.sm,
                padding: `0 ${iwTokens.spacing.md}`,
                border: 0,
                borderRadius: iwTokens.borderRadius.md,
                background: cssVars.primary,
                color: cssVars.primaryForeground,
                cursor: "pointer",
                fontWeight: 600,
              }}
            >
              <Plus size={16} />
              Add Tool
            </button>
          )}
        </div>
      </header>

      {loading ? (
        <div
          aria-label="Loading connected tools"
          style={{
            minHeight: "240px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Loader2 size={24} color={cssVars.primary} />
        </div>
      ) : error ? (
        <div
          role="alert"
          style={{
            minHeight: "120px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: iwTokens.spacing.sm,
            color: cssVars.destructive,
            borderTop: `1px solid ${cssVars.border}`,
            borderBottom: `1px solid ${cssVars.border}`,
          }}
        >
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      ) : tools.length === 0 ? (
        <div
          style={{
            minHeight: "200px",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: iwTokens.spacing.sm,
            color: cssVars.mutedForeground,
            borderTop: `1px solid ${cssVars.border}`,
            borderBottom: `1px solid ${cssVars.border}`,
          }}
        >
          <Plug size={28} />
          <span>No connected tools</span>
        </div>
      ) : (
        <div style={{ borderTop: `1px solid ${cssVars.border}` }}>
          {tools.map((tool) => (
            <button
              key={tool.id}
              type="button"
              onClick={() => onToolSelect?.(tool)}
              disabled={!onToolSelect}
              style={{
                width: "100%",
                minHeight: "64px",
                display: "flex",
                alignItems: "center",
                gap: iwTokens.spacing.md,
                padding: `${iwTokens.spacing.sm} 0`,
                border: 0,
                borderBottom: `1px solid ${cssVars.border}`,
                background: "transparent",
                color: cssVars.foreground,
                cursor: onToolSelect ? "pointer" : "default",
                textAlign: "left",
              }}
            >
              <span
                style={{
                  width: "36px",
                  height: "36px",
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                  borderRadius: iwTokens.borderRadius.md,
                  background: cssVars.muted,
                  color: cssVars.primary,
                }}
              >
                <Plug size={17} />
              </span>
              <span style={{ minWidth: 0, flex: 1 }}>
                <strong style={{ display: "block", fontSize: iwTokens.typography.fontSize.sm }}>
                  {tool.name}
                </strong>
                <span
                  style={{
                    display: "block",
                    marginTop: iwTokens.spacing.xs,
                    color: cssVars.mutedForeground,
                    fontSize: iwTokens.typography.fontSize.xs,
                  }}
                >
                  {tool.capabilityIds.length}{" "}
                  {tool.capabilityIds.length === 1 ? "capability" : "capabilities"}
                </span>
              </span>
              <span
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: iwTokens.spacing.xs,
                  color: cssVars.forestAccent,
                  fontSize: iwTokens.typography.fontSize.xs,
                }}
              >
                <CheckCircle2 size={14} />
                {tool.status === "active" ? "Active" : "Connected"}
              </span>
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
