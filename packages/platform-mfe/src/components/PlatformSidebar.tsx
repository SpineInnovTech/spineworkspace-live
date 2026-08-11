/**
 * Platform Sidebar — Navigation for Platform Control Board
 */

"use client";

import React from "react";
import { iwTokens, cssVars } from "../lib/design-tokens";
import type { DiscoveryEngineResponse, PlatformModuleId } from "../types";

interface PlatformSidebarProps {
  collapsed: boolean;
  onToggle: () => void;
  activeModule: PlatformModuleId;
  onSelectModule: (id: PlatformModuleId) => void;
  discovery: DiscoveryEngineResponse | null;
}

interface NavSection {
  id: string;
  label: string;
  items: { id: PlatformModuleId; label: string; badge?: number }[];
}

const NAVIGATION: NavSection[] = [
  {
    id: "home",
    label: "Home",
    items: [
      { id: "my-work", label: "My Work" },
      { id: "inbox", label: "Inbox", badge: 3 },
      { id: "tasks", label: "Tasks", badge: 7 },
      { id: "my-queue", label: "My Queue" },
      { id: "approvals", label: "Approvals", badge: 1 },
      { id: "notifications", label: "Notifications" },
      { id: "recent-work", label: "Recent Work" },
      { id: "favorites", label: "Favorites" },
    ],
  },
  {
    id: "communications",
    label: "Communications",
    items: [
      { id: "activity-feed", label: "Activity Feed" },
      { id: "email", label: "Email" },
      { id: "calendar", label: "Calendar" },
      { id: "meetings", label: "Meetings" },
      { id: "chat", label: "Chat" },
      { id: "calls", label: "Calls" },
      { id: "documents-shared", label: "Documents Shared" },
    ],
  },
  {
    id: "personal",
    label: "Personal",
    items: [
      { id: "notes", label: "Notes" },
      { id: "knowledge-base", label: "Knowledge Base" },
      { id: "brainstorming", label: "Brainstorming" },
      { id: "personal-activity", label: "Activity" },
    ],
  },
  {
    id: "work",
    label: "Work",
    items: [{ id: "work-view", label: "Role View" }],
  },
  {
    id: "platform",
    label: "Platform",
    items: [
      { id: "integration-manager", label: "Integration Manager" },
      { id: "connector-marketplace", label: "Connector Marketplace" },
      { id: "activation-hub", label: "Activation Hub" },
      { id: "capability-manager", label: "Capability Manager" },
      { id: "mcp-pool", label: "MCP Pool" },
      { id: "ai-models", label: "AI Models" },
      { id: "knowledge-memory", label: "Knowledge & Memory" },
      { id: "automation", label: "Automation" },
      { id: "pipelines", label: "Pipelines" },
      { id: "capability-exposer", label: "Platform Capabilities" },
      { id: "governance", label: "Governance" },
      { id: "observability", label: "Observability" },
      { id: "administration", label: "Administration" },
    ],
  },
];

export function PlatformSidebar({
  collapsed,
  onToggle,
  activeModule,
  onSelectModule,
  discovery,
}: PlatformSidebarProps) {
  const [expandedSections, setExpandedSections] = React.useState<Set<string>>(
    new Set(["home", "platform"])
  );

  const toggleSection = (sectionId: string) => {
    setExpandedSections((prev) => {
      const next = new Set(prev);
      if (next.has(sectionId)) next.delete(sectionId);
      else next.add(sectionId);
      return next;
    });
  };

  return (
    <aside
      style={{
        position: "fixed",
        left: 0,
        top: 0,
        bottom: 0,
        width: collapsed ? "64px" : "260px",
        background: cssVars.card,
        borderRight: `1px solid ${cssVars.border}`,
        display: "flex",
        flexDirection: "column",
        transition: "width 200ms ease",
        overflow: "hidden",
        zIndex: 50,
      }}
    >
      {/* Logo */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: iwTokens.spacing.sm,
          padding: iwTokens.spacing.md,
          borderBottom: `1px solid ${cssVars.border}`,
          minHeight: "56px",
        }}
      >
        <div
          style={{
            width: "32px",
            height: "32px",
            borderRadius: iwTokens.borderRadius.md,
            background: cssVars.primary,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
          }}
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
          >
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
          </svg>
        </div>
        {!collapsed && (
          <div style={{ minWidth: 0 }}>
            <div
              style={{
                fontWeight: 600,
                fontSize: iwTokens.typography.fontSize.sm,
                whiteSpace: "nowrap",
              }}
            >
              IntegrateWise
            </div>
            <div style={{ fontSize: "10px", color: cssVars.mutedForeground, whiteSpace: "nowrap" }}>
              Platform Control Board
            </div>
          </div>
        )}
        <button
          type="button"
          onClick={onToggle}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          style={{
            marginLeft: "auto",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            width: "28px",
            height: "28px",
            border: "none",
            background: "transparent",
            color: cssVars.mutedForeground,
            cursor: "pointer",
            borderRadius: iwTokens.borderRadius.md,
            flexShrink: 0,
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
            {collapsed ? <path d="M9 18l6-6-6-6" /> : <path d="M15 18l-6-6 6-6" />}
          </svg>
        </button>
      </div>

      {/* Navigation */}
      <nav style={{ flex: 1, overflow: "auto", padding: iwTokens.spacing.sm }}>
        {NAVIGATION.map((section) => (
          <div key={section.id} style={{ marginBottom: iwTokens.spacing.xs }}>
            {!collapsed && (
              <button
                onClick={() => toggleSection(section.id)}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  width: "100%",
                  padding: `${iwTokens.spacing.xs} ${iwTokens.spacing.sm}`,
                  borderRadius: iwTokens.borderRadius.md,
                  border: "none",
                  background: "transparent",
                  color: cssVars.mutedForeground,
                  fontSize: "11px",
                  fontWeight: 600,
                  textTransform: "uppercase",
                  letterSpacing: "0.05em",
                  cursor: "pointer",
                }}
              >
                {section.label}
                <svg
                  width="12"
                  height="12"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  style={{
                    transform: expandedSections.has(section.id) ? "rotate(180deg)" : "rotate(0deg)",
                    transition: "transform 150ms ease",
                  }}
                >
                  <path d="m6 9 6 6 6-6" />
                </svg>
              </button>
            )}

            {(collapsed || expandedSections.has(section.id)) && (
              <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
                {section.items.map((item) => {
                  const isActive = activeModule === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => onSelectModule(item.id)}
                      title={collapsed ? item.label : undefined}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: iwTokens.spacing.sm,
                        padding: `${iwTokens.spacing.xs} ${iwTokens.spacing.sm}`,
                        borderRadius: iwTokens.borderRadius.md,
                        border: "none",
                        background: isActive ? `${cssVars.primary}10` : "transparent",
                        color: isActive ? cssVars.primary : cssVars.foreground,
                        fontSize: iwTokens.typography.fontSize.sm,
                        cursor: "pointer",
                        textAlign: "left",
                        width: "100%",
                        fontWeight: isActive ? 500 : 400,
                        transition: "background 100ms ease",
                      }}
                    >
                      <span
                        style={{
                          width: "6px",
                          height: "6px",
                          borderRadius: "50%",
                          background: isActive ? cssVars.primary : "transparent",
                          flexShrink: 0,
                        }}
                      />
                      {!collapsed && (
                        <>
                          <span
                            style={{
                              flex: 1,
                              whiteSpace: "nowrap",
                              overflow: "hidden",
                              textOverflow: "ellipsis",
                            }}
                          >
                            {item.label}
                          </span>
                          {item.badge && item.badge > 0 && (
                            <span
                              style={{
                                fontSize: "10px",
                                fontWeight: 600,
                                padding: "1px 6px",
                                borderRadius: iwTokens.borderRadius.full,
                                background: cssVars.primary,
                                color: cssVars.primaryForeground,
                              }}
                            >
                              {item.badge}
                            </span>
                          )}
                        </>
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        ))}
      </nav>

      {/* Footer: Tenant / Environment */}
      {!collapsed && discovery && (
        <div
          style={{
            padding: iwTokens.spacing.md,
            borderTop: `1px solid ${cssVars.border}`,
            fontSize: iwTokens.typography.fontSize.xs,
            color: cssVars.mutedForeground,
          }}
        >
          <div style={{ fontWeight: 500, marginBottom: "2px" }}>{discovery.workspace.name}</div>
          <div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
            <span
              style={{
                width: "6px",
                height: "6px",
                borderRadius: "50%",
                background: discovery.health.spine === "healthy" ? "#10B981" : "#EF4444",
              }}
            />
            {discovery.workspace.environment}
          </div>
        </div>
      )}
    </aside>
  );
}
