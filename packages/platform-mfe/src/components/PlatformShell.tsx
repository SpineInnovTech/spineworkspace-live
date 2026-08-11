/**
 * Platform Shell — Main container for Platform Control Board
 */

"use client";

import React, { useState } from "react";
import { usePlatform } from "./PlatformProvider";
import { PlatformSidebar } from "./PlatformSidebar";
import { PlatformHeader } from "./PlatformHeader";
import { iwTokens, cssVars } from "../lib/design-tokens";
import type { PlatformModuleId } from "../types";

// Lazy-load actual views for platform kernel modules
import { SpineNetworkView } from "./spine/SpineNetworkView";
import { OODAPipelineView } from "./pipeline/OODAPipelineView";
import { MemoryQueuesView } from "./memory/MemoryQueuesView";
import { ToolCapabilityMatrixView } from "./capability/ToolCapabilityMatrixView";
import { CapabilityExposerView } from "./capability/CapabilityExposerView";
import { ConfigurationManagerView } from "./configuration/ConfigurationManagerView";
import { ActivationManagerView } from "./activation/ActivationManagerView";

function PlaceholderModule({ title }: { title: string }) {
  return (
    <div style={{ padding: iwTokens.spacing["2xl"], textAlign: "center" }}>
      <h2
        style={{
          fontSize: iwTokens.typography.fontSize.xl,
          fontWeight: 600,
          color: cssVars.foreground,
        }}
      >
        {title}
      </h2>
      <p style={{ color: cssVars.mutedForeground, marginTop: iwTokens.spacing.sm }}>
        Module implementation pending — connected via Platform Provider discovery state
      </p>
    </div>
  );
}

// Module registry — maps module IDs to actual or placeholder views
const MODULE_REGISTRY: Record<PlatformModuleId, React.ComponentType<unknown>> = {
  // Home
  "my-work": () => <PlaceholderModule title="My Work" />,
  inbox: () => <PlaceholderModule title="Inbox" />,
  tasks: () => <PlaceholderModule title="Tasks" />,
  "my-queue": () => <PlaceholderModule title="My Queue" />,
  approvals: () => <PlaceholderModule title="Approvals" />,
  notifications: () => <PlaceholderModule title="Notifications" />,
  "recent-work": () => <PlaceholderModule title="Recent Work" />,
  favorites: () => <PlaceholderModule title="Favorites" />,
  // Communications
  "activity-feed": () => <PlaceholderModule title="Activity Feed" />,
  email: () => <PlaceholderModule title="Email" />,
  calendar: () => <PlaceholderModule title="Calendar" />,
  meetings: () => <PlaceholderModule title="Meetings" />,
  chat: () => <PlaceholderModule title="Chat" />,
  calls: () => <PlaceholderModule title="Calls" />,
  "documents-shared": () => <PlaceholderModule title="Documents Shared" />,
  // Personal
  notes: () => <PlaceholderModule title="Notes" />,
  "knowledge-base": () => <PlaceholderModule title="Knowledge Base" />,
  brainstorming: () => <PlaceholderModule title="Brainstorming" />,
  "personal-activity": () => <PlaceholderModule title="Personal Activity" />,
  // Work
  "work-view": () => <PlaceholderModule title="Work View" />,
  // Platform — FULL KERNEL VIEWS
  "integration-manager": () => <ToolCapabilityMatrixView />,
  "connector-marketplace": () => <ToolCapabilityMatrixView />,
  "activation-hub": () => <ActivationManagerView />,
  "capability-manager": () => <ToolCapabilityMatrixView />,
  "mcp-pool": () => <PlaceholderModule title="MCP Pool" />,
  "ai-models": () => <PlaceholderModule title="AI Models" />,
  "knowledge-memory": () => <MemoryQueuesView />,
  automation: () => <OODAPipelineView />,
  pipelines: () => <OODAPipelineView />,
  "capability-exposer": () => <CapabilityExposerView />,
  governance: () => <PlaceholderModule title="Governance" />,
  observability: () => <SpineNetworkView />,
  administration: () => <ConfigurationManagerView />,
  // Administration sub-modules
  organizations: () => <ConfigurationManagerView />,
  users: () => <PlaceholderModule title="Users" />,
  roles: () => <PlaceholderModule title="Roles" />,
  permissions: () => <PlaceholderModule title="Permissions" />,
  audit: () => <PlaceholderModule title="Audit" />,
  billing: () => <PlaceholderModule title="Billing" />,
  deployments: () => <PlaceholderModule title="Deployments" />,
  "api-keys": () => <PlaceholderModule title="API Keys" />,
  security: () => <PlaceholderModule title="Security" />,
};

interface PlatformShellProps {
  initialModule?: PlatformModuleId;
}

export function PlatformShell({ initialModule = "my-work" }: PlatformShellProps) {
  const { discovery, loading, error, currentModule, setCurrentModule, refreshDiscovery } =
    usePlatform();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const activeModule = currentModule || initialModule;
  const ModuleComponent =
    MODULE_REGISTRY[activeModule] || (() => <PlaceholderModule title="Unknown Module" />);

  if (loading) {
    return (
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          minHeight: "100vh",
          background: cssVars.background,
        }}
      >
        <div style={{ textAlign: "center" }}>
          <div
            style={{
              width: "48px",
              height: "48px",
              margin: "0 auto 16px",
              border: `3px solid ${cssVars.border}`,
              borderTopColor: cssVars.primary,
              borderRadius: "50%",
              animation: "spin 1s linear infinite",
            }}
          />
          <p style={{ color: cssVars.mutedForeground, fontSize: iwTokens.typography.fontSize.sm }}>
            Discovering host environment...
          </p>
          <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          minHeight: "100vh",
          background: cssVars.background,
        }}
      >
        <div style={{ textAlign: "center", maxWidth: "400px" }}>
          <h2
            style={{
              fontSize: iwTokens.typography.fontSize.xl,
              color: cssVars.destructive,
              marginBottom: iwTokens.spacing.md,
            }}
          >
            Discovery Failed
          </h2>
          <p style={{ color: cssVars.mutedForeground, marginBottom: iwTokens.spacing.lg }}>
            {error}
          </p>
          <button
            onClick={refreshDiscovery}
            style={{
              padding: `${iwTokens.spacing.sm} ${iwTokens.spacing.lg}`,
              borderRadius: iwTokens.borderRadius.md,
              background: cssVars.primary,
              color: cssVars.primaryForeground,
              border: "none",
              cursor: "pointer",
              fontWeight: 500,
            }}
          >
            Retry Discovery
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      style={{
        display: "flex",
        minHeight: "100vh",
        background: cssVars.background,
        color: cssVars.foreground,
      }}
    >
      <PlatformSidebar
        collapsed={sidebarCollapsed}
        onToggle={() => setSidebarCollapsed(!sidebarCollapsed)}
        activeModule={activeModule}
        onSelectModule={(id) => setCurrentModule(id)}
        discovery={discovery}
      />
      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          marginLeft: sidebarCollapsed ? "64px" : "260px",
          transition: "margin-left 200ms ease",
        }}
      >
        <PlatformHeader
          discovery={discovery}
          currentModule={activeModule}
          onMenuToggle={() => setSidebarCollapsed(!sidebarCollapsed)}
        />
        <main style={{ flex: 1, padding: iwTokens.spacing.xl, overflow: "auto" }}>
          <ModuleComponent />
        </main>
      </div>
    </div>
  );
}
