/**
 * Platform Header — Global header with tenant, workspace, search, notifications
 */

"use client";

import React from "react";
import { iwTokens, cssVars } from "../lib/design-tokens";
import type { DiscoveryEngineResponse, PlatformModuleId } from "../types";

interface PlatformHeaderProps {
  discovery: DiscoveryEngineResponse | null;
  currentModule: PlatformModuleId;
  onMenuToggle: () => void;
}

const MODULE_LABELS: Record<string, string> = {
  "my-work": "My Work",
  inbox: "Inbox",
  tasks: "Tasks",
  "my-queue": "My Queue",
  approvals: "Approvals",
  notifications: "Notifications",
  "recent-work": "Recent Work",
  favorites: "Favorites",
  "activity-feed": "Activity Feed",
  email: "Email",
  calendar: "Calendar",
  meetings: "Meetings",
  chat: "Chat",
  calls: "Calls",
  "documents-shared": "Documents Shared",
  notes: "Notes",
  "knowledge-base": "Knowledge Base",
  brainstorming: "Brainstorming",
  "personal-activity": "Activity",
  "work-view": "Work View",
  "integration-manager": "Integration Manager",
  "connector-marketplace": "Connector Marketplace",
  "activation-hub": "Activation Hub",
  "capability-manager": "Capability Manager",
  "mcp-pool": "MCP Pool",
  "ai-models": "AI Models",
  "knowledge-memory": "Knowledge & Memory",
  automation: "Automation",
  pipelines: "Pipelines",
  governance: "Governance",
  observability: "Observability",
  administration: "Administration",
  organizations: "Organizations",
  users: "Users",
  roles: "Roles",
  permissions: "Permissions",
  audit: "Audit",
  billing: "Billing",
  deployments: "Deployments",
  "api-keys": "API Keys",
  security: "Security",
};

export function PlatformHeader({ discovery, currentModule, onMenuToggle }: PlatformHeaderProps) {
  const [searchFocused, setSearchFocused] = React.useState(false);

  return (
    <header
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: `${iwTokens.spacing.sm} ${iwTokens.spacing.xl}`,
        borderBottom: `1px solid ${cssVars.border}`,
        background: cssVars.card,
        minHeight: "56px",
        gap: iwTokens.spacing.md,
      }}
    >
      {/* Left: Menu + Breadcrumb */}
      <div style={{ display: "flex", alignItems: "center", gap: iwTokens.spacing.md }}>
        <button
          onClick={onMenuToggle}
          style={{
            width: "32px",
            height: "32px",
            borderRadius: iwTokens.borderRadius.md,
            border: `1px solid ${cssVars.border}`,
            background: "transparent",
            color: cssVars.foreground,
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <line x1="3" y1="6" x2="21" y2="6" />
            <line x1="3" y1="12" x2="21" y2="12" />
            <line x1="3" y1="18" x2="21" y2="18" />
          </svg>
        </button>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: iwTokens.spacing.xs,
            color: cssVars.mutedForeground,
            fontSize: iwTokens.typography.fontSize.sm,
          }}
        >
          <span>Platform</span>
          <svg
            width="12"
            height="12"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path d="m9 18 6-6-6-6" />
          </svg>
          <span style={{ color: cssVars.foreground, fontWeight: 500 }}>
            {MODULE_LABELS[currentModule] || currentModule}
          </span>
        </div>
      </div>

      {/* Center: Search */}
      <div style={{ flex: 1, maxWidth: "400px" }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: iwTokens.spacing.sm,
            padding: `${iwTokens.spacing.xs} ${iwTokens.spacing.md}`,
            borderRadius: iwTokens.borderRadius.md,
            border: `1px solid ${searchFocused ? cssVars.primary : cssVars.border}`,
            background: cssVars.inputBackground,
            transition: "border-color 150ms ease",
          }}
        >
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke={cssVars.mutedForeground}
            strokeWidth="2"
          >
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            type="text"
            placeholder="Search platform..."
            onFocus={() => setSearchFocused(true)}
            onBlur={() => setSearchFocused(false)}
            style={{
              flex: 1,
              border: "none",
              background: "transparent",
              outline: "none",
              color: cssVars.foreground,
              fontSize: iwTokens.typography.fontSize.sm,
            }}
          />
          <kbd
            style={{
              fontSize: "10px",
              padding: "2px 6px",
              borderRadius: "4px",
              background: cssVars.muted,
              color: cssVars.mutedForeground,
              fontFamily: iwTokens.typography.fontFamily.mono,
            }}
          >
            ⌘K
          </kbd>
        </div>
      </div>

      {/* Right: Health + Notifications + Profile */}
      <div style={{ display: "flex", alignItems: "center", gap: iwTokens.spacing.md }}>
        {/* Health indicators */}
        {discovery && (
          <div style={{ display: "flex", alignItems: "center", gap: iwTokens.spacing.xs }}>
            <HealthDot label="Spine" status={discovery.health.spine} />
            <HealthDot label="Gateway" status={discovery.health.gateway} />
            <HealthDot label="Integrations" status={discovery.health.integrations} />
          </div>
        )}

        {/* Notifications */}
        <button
          style={{
            position: "relative",
            width: "32px",
            height: "32px",
            borderRadius: iwTokens.borderRadius.md,
            border: `1px solid ${cssVars.border}`,
            background: "transparent",
            color: cssVars.foreground,
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
            <path d="M13.73 21a2 2 0 0 1-3.46 0" />
          </svg>
          {discovery && discovery.approvals.urgent > 0 && (
            <span
              style={{
                position: "absolute",
                top: "-4px",
                right: "-4px",
                width: "16px",
                height: "16px",
                borderRadius: "50%",
                background: cssVars.destructive,
                color: "#fff",
                fontSize: "9px",
                fontWeight: 700,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              {discovery.approvals.urgent}
            </span>
          )}
        </button>

        {/* User */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: iwTokens.spacing.sm,
            padding: `${iwTokens.spacing.xs} ${iwTokens.spacing.sm}`,
            borderRadius: iwTokens.borderRadius.md,
            cursor: "pointer",
            border: `1px solid ${cssVars.border}`,
          }}
        >
          <div
            style={{
              width: "28px",
              height: "28px",
              borderRadius: "50%",
              background: cssVars.primary,
              color: cssVars.primaryForeground,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "11px",
              fontWeight: 600,
            }}
          >
            {discovery?.principal.displayName?.charAt(0) || "?"}
          </div>
          <div style={{ lineHeight: 1.2 }}>
            <div style={{ fontSize: iwTokens.typography.fontSize.sm, fontWeight: 500 }}>
              {discovery?.principal.displayName || "User"}
            </div>
            <div style={{ fontSize: "10px", color: cssVars.mutedForeground }}>
              {discovery?.workspace.name}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}

function HealthDot({ label, status }: { label: string; status: string }) {
  const color = status === "healthy" ? "#10B981" : status === "degraded" ? "#F59E0B" : "#EF4444";
  return (
    <div
      title={`${label}: ${status}`}
      style={{ display: "flex", alignItems: "center", gap: "3px" }}
    >
      <span style={{ width: "6px", height: "6px", borderRadius: "50%", background: color }} />
    </div>
  );
}
