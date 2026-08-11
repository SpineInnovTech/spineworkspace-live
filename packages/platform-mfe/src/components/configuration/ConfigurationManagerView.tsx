/**
 * Configuration Manager View — User infra configuration
 */

"use client";

import React from "react";
import { usePlatform } from "../PlatformProvider";
import { iwTokens, cssVars } from "../../lib/design-tokens";

export function ConfigurationManagerView() {
  const { discovery, spineFabric } = usePlatform();

  const configSections = [
    {
      id: "tenant",
      label: "Tenant Configuration",
      items: [
        {
          key: "tenant_id",
          label: "Tenant ID",
          value: discovery?.workspace.tenantId || "—",
          editable: false,
        },
        {
          key: "workspace_id",
          label: "Workspace ID",
          value: discovery?.workspace.workspaceId || "—",
          editable: false,
        },
        {
          key: "environment",
          label: "Environment",
          value: discovery?.workspace.environment || "—",
          editable: false,
        },
        {
          key: "spine_network",
          label: "Spine Network",
          value: discovery?.workspace.spineNetworkId || "—",
          editable: false,
        },
      ],
    },
    {
      id: "spine",
      label: "Spine Schema",
      items: [
        { key: "schema_version", label: "Schema Version", value: "1.0.0", editable: false },
        {
          key: "entity_count",
          label: "Entity Types",
          value: String(spineFabric.canonical.entities),
          editable: false,
        },
        { key: "expansion_mode", label: "Expansion Mode", value: "Additive-only", editable: false },
        { key: "mandatory_base", label: "Mandatory Base Spine", value: "Active", editable: false },
      ],
    },
    {
      id: "connectors",
      label: "Connector Configuration",
      items: [
        {
          key: "discovery_mode",
          label: "Discovery Mode",
          value: "Host-first cascade",
          editable: false,
        },
        {
          key: "connection_ownership",
          label: "Connection Ownership",
          value: "Inherited from host",
          editable: false,
        },
        {
          key: "grant_type",
          label: "Grant Type",
          value: "Scoped JWT (short-lived)",
          editable: false,
        },
        { key: "auto_discover", label: "Auto-Discover", value: "Enabled", editable: true },
      ],
    },
    {
      id: "projection",
      label: "Projection Engine",
      items: [
        {
          key: "projection_mode",
          label: "Projection Mode",
          value: "Server-side compiled",
          editable: false,
        },
        {
          key: "resolution_order",
          label: "Resolution Order",
          value: "Base → Dept → Industry → Role → Connector → Tenant → User",
          editable: false,
        },
        {
          key: "workbench Composer",
          label: "Workbench Composer",
          value: "Projection Engine (sole)",
          editable: false,
        },
      ],
    },
  ];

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
          Configuration Manager
        </h2>
        <p
          style={{
            color: cssVars.mutedForeground,
            fontSize: iwTokens.typography.fontSize.sm,
            marginTop: iwTokens.spacing.xs,
          }}
        >
          Tenant, schema, connector, and projection configuration — infra-level settings
        </p>
      </div>

      {configSections.map((section) => (
        <div
          key={section.id}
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
            {section.label}
          </h3>
          <div style={{ display: "flex", flexDirection: "column", gap: iwTokens.spacing.sm }}>
            {section.items.map((item) => (
              <div
                key={item.key}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: `${iwTokens.spacing.sm} ${iwTokens.spacing.md}`,
                  borderRadius: iwTokens.borderRadius.md,
                  background: cssVars.background,
                }}
              >
                <span
                  style={{
                    fontSize: iwTokens.typography.fontSize.sm,
                    color: cssVars.mutedForeground,
                  }}
                >
                  {item.label}
                </span>
                <div style={{ display: "flex", alignItems: "center", gap: iwTokens.spacing.sm }}>
                  <span
                    style={{
                      fontSize: iwTokens.typography.fontSize.sm,
                      fontFamily: iwTokens.typography.fontFamily.mono,
                      color: cssVars.foreground,
                    }}
                  >
                    {item.value}
                  </span>
                  {item.editable && (
                    <button
                      style={{
                        fontSize: "10px",
                        padding: "2px 8px",
                        borderRadius: iwTokens.borderRadius.md,
                        border: `1px solid ${cssVars.border}`,
                        background: "transparent",
                        color: cssVars.primary,
                        cursor: "pointer",
                      }}
                    >
                      Edit
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
