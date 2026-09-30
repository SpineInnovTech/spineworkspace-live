"use client";

import type { ReactNode } from "react";
import { colors, spacing, radius, fonts } from "./ui";

const sidebarSections = [
  {
    label: "Core",
    items: [
      { id: "overview", label: "Overview" },
      { id: "organizations", label: "Organizations" },
      { id: "identity-access", label: "Identity & Access" },
    ],
  },
  {
    label: "Platform",
    items: [
      { id: "integration-control", label: "Integration Control" },
      { id: "capability-management", label: "Capability Management" },
      { id: "mcp-management", label: "MCP Management" },
    ],
  },
  {
    label: "Services",
    items: [
      { id: "intelligence", label: "Intelligence" },
      { id: "automation-runtime", label: "Automation & Runtime" },
      { id: "configuration", label: "Configuration" },
    ],
  },
  {
    label: "Operations",
    items: [
      { id: "deployments", label: "Deployments" },
      { id: "governance", label: "Governance" },
      { id: "observability", label: "Observability" },
    ],
  },
  {
    label: "External",
    items: [
      { id: "developer-platform", label: "Developer Platform" },
      { id: "commercial", label: "Commercial" },
      { id: "system-admin", label: "System Administration" },
    ],
  },
];

export function Sidebar({ active = "overview" }: { active?: string }) {
  return (
    <aside
      style={{
        background: colors.surface,
        borderRight: `1px solid ${colors.border}`,
        padding: `${spacing["2xl"]} ${spacing.lg}`,
        maxWidth: 260,
        minHeight: "100vh",
        position: "sticky",
        top: 0,
        overflowY: "auto",
      }}
    >
      <div
        style={{
          fontSize: 18,
          fontWeight: 750,
          letterSpacing: "-0.02em",
          marginBottom: spacing.sm,
          color: colors.text,
          fontFamily: fonts.sans,
        }}
      >
        SpineWorkspace
      </div>
      <div
        style={{
          fontSize: 11,
          fontWeight: 700,
          letterSpacing: "0.08em",
          textTransform: "uppercase",
          color: colors.accentMuted,
          marginBottom: spacing["2xl"],
          paddingBottom: spacing.lg,
          borderBottom: `1px solid ${colors.borderLight}`,
        }}
      >
        Management Console
      </div>

      {sidebarSections.map((section) => (
        <div key={section.label} style={{ marginBottom: spacing["2xl"] }}>
          <div
            style={{
              fontSize: 11,
              fontWeight: 700,
              letterSpacing: "0.1em",
              textTransform: "uppercase",
              color: colors.textMuted,
              marginBottom: spacing.md,
            }}
          >
            {section.label}
          </div>
          <nav style={{ display: "flex", flexDirection: "column", gap: spacing.sm }}>
            {section.items.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                style={{
                  padding: `${spacing.sm} ${spacing.md}`,
                  borderRadius: radius.md,
                  color: active === item.id ? colors.accent : colors.textSecondary,
                  background: active === item.id ? colors.surfaceLight : "transparent",
                  border: active === item.id ? `1px solid ${colors.borderLight}` : "none",
                  fontSize: 14,
                  textDecoration: "none",
                  transition: "all 0.2s",
                  cursor: "pointer",
                  fontFamily: fonts.sans,
                }}
              >
                {item.label}
              </a>
            ))}
          </nav>
        </div>
      ))}
    </aside>
  );
}

export function ConsoleHeader() {
  return (
    <header
      style={{
        background: colors.surface,
        borderBottom: `1px solid ${colors.border}`,
        padding: `${spacing.lg} ${spacing["3xl"]}`,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
      }}
    >
      <div
        style={{
          display: "flex",
          gap: spacing["2xl"],
          alignItems: "center",
          fontSize: 14,
          color: colors.textSecondary,
          fontFamily: fonts.sans,
        }}
      >
        <span style={{ fontWeight: 600 }}>Organization: ACME Corp</span>
        <span style={{ color: colors.border }}>|</span>
        <span style={{ fontWeight: 600 }}>Workspace: Default</span>
        <span style={{ color: colors.border }}>|</span>
        <select
          style={{
            background: colors.surfaceLight,
            color: colors.accent,
            border: `1px solid ${colors.borderLight}`,
            borderRadius: radius.md,
            padding: `${spacing.sm} ${spacing.md}`,
            fontSize: 14,
            fontFamily: fonts.sans,
            cursor: "pointer",
          }}
        >
          <option>Production</option>
          <option>Staging</option>
          <option>Development</option>
        </select>
      </div>

      <div style={{ display: "flex", gap: spacing.lg, alignItems: "center" }}>
        <input
          type="text"
          placeholder="Search..."
          style={{
            background: colors.surfaceLight,
            color: colors.text,
            border: `1px solid ${colors.borderLight}`,
            borderRadius: radius.md,
            padding: `${spacing.sm} ${spacing.md}`,
            width: 200,
            fontSize: 14,
            fontFamily: fonts.sans,
          }}
        />
        <button
          style={{
            background: "transparent",
            color: colors.textSecondary,
            border: "none",
            fontSize: 14,
            cursor: "pointer",
            fontFamily: fonts.sans,
          }}
        >
          Create
        </button>
        <button
          style={{
            background: "transparent",
            color: colors.textSecondary,
            border: "none",
            fontSize: 14,
            cursor: "pointer",
            fontFamily: fonts.sans,
          }}
        >
          Approvals (3)
        </button>
        <button
          style={{
            background: "transparent",
            color: colors.warning,
            border: "none",
            fontSize: 14,
            cursor: "pointer",
            fontFamily: fonts.sans,
          }}
        >
          Alerts (1)
        </button>
        <button
          style={{
            background: "transparent",
            color: colors.textSecondary,
            border: "none",
            fontSize: 14,
            cursor: "pointer",
            fontFamily: fonts.sans,
          }}
        >
          Help
        </button>
      </div>
    </header>
  );
}

export function PlatformLayout({
  children,
  active = "overview",
}: {
  children: ReactNode;
  active?: string;
}) {
  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "260px 1fr",
        minHeight: "100vh",
        background: colors.background,
        fontFamily: fonts.sans,
        color: colors.text,
      }}
    >
      <Sidebar active={active} />
      <div style={{ display: "flex", flexDirection: "column", minHeight: "100vh" }}>
        <ConsoleHeader />
        <main style={{ flex: 1, padding: spacing["3xl"], overflowY: "auto" }}>{children}</main>
      </div>
    </div>
  );
}
