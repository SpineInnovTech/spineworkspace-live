/**
 * Connector Catalog Component
 */

"use client";

import React, { useState, useEffect } from "react";
import { useAuthConnectors } from "./AuthConnectorsProvider";
import { ConnectorCard } from "./ConnectorCard";
import { iwTokens, cssVars } from "../lib/design-tokens";

export function ConnectorCatalog() {
  const {
    availableConnectors,
    installedConnectors,
    loading,
    error,
    fetchAvailableConnectors,
    fetchInstalledConnectors,
    searchConnectors,
    hostEnvironment,
  } = useAuthConnectors();

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<"all" | string>("all");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

  const categories = [
    "all",
    "CRM",
    "Communication",
    "Dev Tools",
    "Productivity",
    "Finance",
    "Storage",
    "Support",
    "MCP",
  ];

  useEffect(() => {
    fetchAvailableConnectors();
    fetchInstalledConnectors();
  }, [fetchAvailableConnectors, fetchInstalledConnectors]);

  const filteredConnectors = availableConnectors.filter((c) => {
    const matchesSearch =
      c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.description?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === "all" || c.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: iwTokens.spacing.lg }}>
      {/* Header */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: iwTokens.spacing.md,
        }}
      >
        <div>
          <h1
            style={{
              fontSize: iwTokens.typography.fontSize["2xl"],
              fontWeight: 600,
              color: cssVars.foreground,
            }}
          >
            Available Tools
          </h1>
          <p style={{ color: cssVars.mutedForeground, fontSize: iwTokens.typography.fontSize.sm }}>
            {hostEnvironment?.label || "SpineWorkspace"} • {availableConnectors.length} available
          </p>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: iwTokens.spacing.md }}>
          <button
            onClick={() => setViewMode("grid")}
            style={{
              padding: `${iwTokens.spacing.xs} ${iwTokens.spacing.sm}`,
              borderRadius: iwTokens.borderRadius.md,
              border: `1px solid ${viewMode === "grid" ? cssVars.primary : cssVars.border}`,
              background: viewMode === "grid" ? `${cssVars.primary}10` : "transparent",
              color: cssVars.foreground,
              cursor: "pointer",
            }}
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <rect x="3" y="3" width="7" height="7" rx="1" />
              <rect x="14" y="3" width="7" height="7" rx="1" />
              <rect x="3" y="14" width="7" height="7" rx="1" />
              <rect x="14" y="14" width="7" height="7" rx="1" />
            </svg>
          </button>
          <button
            onClick={() => setViewMode("list")}
            style={{
              padding: `${iwTokens.spacing.xs} ${iwTokens.spacing.sm}`,
              borderRadius: iwTokens.borderRadius.md,
              border: `1px solid ${viewMode === "list" ? cssVars.primary : cssVars.border}`,
              background: viewMode === "list" ? `${cssVars.primary}10` : "transparent",
              color: cssVars.foreground,
              cursor: "pointer",
            }}
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <line x1="3" y1="12" x2="21" y2="12" />
              <line x1="3" y1="6" x2="21" y2="6" />
              <line x1="3" y1="18" x2="21" y2="18" />
            </svg>
          </button>
        </div>
      </div>

      {/* Filters */}
      <div style={{ display: "flex", gap: iwTokens.spacing.md, flexWrap: "wrap" }}>
        <div style={{ position: "relative", flex: 1, minWidth: "250px" }}>
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            style={{
              position: "absolute",
              left: iwTokens.spacing.md,
              top: "50%",
              transform: "translateY(-50%)",
              color: cssVars.mutedForeground,
              pointerEvents: "none",
            }}
          >
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            type="text"
            placeholder="Search connectors..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{
              width: "100%",
              padding: `${iwTokens.spacing.sm} ${iwTokens.spacing.md} ${iwTokens.spacing.sm} 40px`,
              borderRadius: iwTokens.borderRadius.md,
              border: `1px solid ${cssVars.border}`,
              background: cssVars.inputBackground,
              color: cssVars.foreground,
              fontSize: iwTokens.typography.fontSize.sm,
              outline: "none",
            }}
          />
        </div>
        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          style={{
            padding: `${iwTokens.spacing.sm} ${iwTokens.spacing.md}`,
            borderRadius: iwTokens.borderRadius.md,
            border: `1px solid ${cssVars.border}`,
            background: cssVars.inputBackground,
            color: cssVars.foreground,
            fontSize: iwTokens.typography.fontSize.sm,
            outline: "none",
            minWidth: "180px",
          }}
        >
          {categories.map((cat) => (
            <option key={cat} value={cat}>
              {cat === "all" ? "All Categories" : cat}
            </option>
          ))}
        </select>
      </div>

      {/* Connectors Grid/List */}
      {loading ? (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            minHeight: "300px",
          }}
        >
          <div
            style={{
              width: "40px",
              height: "40px",
              border: `3px solid ${cssVars.border}`,
              borderTopColor: cssVars.primary,
              borderRadius: "50%",
              animation: "spin 1s linear infinite",
            }}
          />
          <style>{`
            @keyframes spin {
              to { transform: rotate(360deg); }
            }
          `}</style>
        </div>
      ) : error ? (
        <div
          style={{
            padding: iwTokens.spacing["2xl"],
            textAlign: "center",
            color: cssVars.destructive,
            background: `${cssVars.destructive}10`,
            border: `1px solid ${cssVars.destructive}`,
            borderRadius: iwTokens.borderRadius.lg,
          }}
        >
          Failed to load connectors: {error}
        </div>
      ) : filteredConnectors.length === 0 ? (
        <div
          style={{
            padding: iwTokens.spacing["3xl"],
            textAlign: "center",
            color: cssVars.mutedForeground,
            background: cssVars.card,
            border: `1px solid ${cssVars.border}`,
            borderRadius: iwTokens.borderRadius.lg,
          }}
        >
          <svg
            width="48"
            height="48"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            style={{ marginBottom: iwTokens.spacing.md, opacity: 0.5 }}
          >
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <p style={{ fontSize: iwTokens.typography.fontSize.lg }}>No connectors found</p>
          <p style={{ fontSize: iwTokens.typography.fontSize.sm, marginTop: iwTokens.spacing.xs }}>
            Try adjusting your search or category filter
          </p>
        </div>
      ) : (
        <div
          style={{
            display: viewMode === "grid" ? "grid" : "flex",
            flexDirection: viewMode === "grid" ? undefined : "column",
            gridTemplateColumns:
              viewMode === "grid" ? "repeat(auto-fill, minmax(280px, 1fr))" : undefined,
            gap: iwTokens.spacing.md,
          }}
        >
          {filteredConnectors.map((connector) => (
            <ConnectorCard
              key={connector.id}
              connector={connector}
              installed={installedConnectors.some((c) => c.id === connector.id)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
