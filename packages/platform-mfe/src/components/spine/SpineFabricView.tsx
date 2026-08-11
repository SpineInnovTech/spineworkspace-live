/**
 * Spine Fabric View — Shows the operational DB fabric: cache, canonical, KV, R2, Redis, AI Search, Omni Router
 */

"use client";

import React from "react";
import { usePlatform } from "../PlatformProvider";
import { iwTokens, cssVars } from "../../lib/design-tokens";

export function SpineFabricView() {
  const { spineFabric } = usePlatform();

  const fabricNodes = [
    {
      id: "cache",
      label: "Spine Cache",
      sublabel: "Operational DB",
      status: spineFabric.cache.status,
      detail: `${spineFabric.cache.records} records · Last sync: ${new Date(spineFabric.cache.lastSync).toLocaleTimeString()}`,
    },
    {
      id: "canonical",
      label: "Canonical Spine",
      sublabel: "Source of Truth",
      status: spineFabric.canonical.status,
      detail: `${spineFabric.canonical.entities} entities · Last sync: ${new Date(spineFabric.canonical.lastSync).toLocaleTimeString()}`,
    },
    {
      id: "kv",
      label: "KV Store",
      sublabel: "Key-Value",
      status: spineFabric.kv.status,
      detail: "Configuration and session state",
    },
    {
      id: "r2",
      label: "R2 Storage",
      sublabel: "Object Blobs",
      status: spineFabric.r2.status,
      detail: `${spineFabric.r2.blobs} blobs · Documents and artifacts`,
    },
    {
      id: "redis",
      label: "Redis",
      sublabel: "Cache Layer",
      status: spineFabric.redis.status,
      detail: "Hot cache and pub/sub",
    },
    {
      id: "ai-search",
      label: "AI Search",
      sublabel: "Vector + FTS",
      status: spineFabric.aiSearch.status,
      detail: `${(spineFabric.aiSearch.indexSize / 1000).toFixed(1)}k vectors · 1536 dimensions`,
    },
    {
      id: "omni-router",
      label: "Omni Router",
      sublabel: "Request Router",
      status: spineFabric.omniRouter.status,
      detail: "Multi-protocol routing",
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
          Spine Fabric
        </h2>
        <p
          style={{
            color: cssVars.mutedForeground,
            fontSize: iwTokens.typography.fontSize.sm,
            marginTop: iwTokens.spacing.xs,
          }}
        >
          Operational database fabric — cache ↔ canonical ↔ storage ↔ search ↔ routing
        </p>
      </div>

      {/* Fabric topology */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
          gap: iwTokens.spacing.md,
        }}
      >
        {fabricNodes.map((node) => (
          <div
            key={node.id}
            style={{
              padding: iwTokens.spacing.lg,
              borderRadius: iwTokens.borderRadius.lg,
              border: `1px solid ${node.status === "healthy" ? cssVars.border : cssVars.destructive}`,
              background: cssVars.card,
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
              <div>
                <div
                  style={{
                    fontWeight: 600,
                    fontSize: iwTokens.typography.fontSize.base,
                    color: cssVars.foreground,
                  }}
                >
                  {node.label}
                </div>
                <div
                  style={{
                    fontSize: iwTokens.typography.fontSize.xs,
                    color: cssVars.mutedForeground,
                  }}
                >
                  {node.sublabel}
                </div>
              </div>
              <span
                style={{
                  width: "10px",
                  height: "10px",
                  borderRadius: "50%",
                  background:
                    node.status === "healthy"
                      ? "#10B981"
                      : node.status === "degraded"
                        ? "#F59E0B"
                        : "#EF4444",
                }}
              />
            </div>
            <div
              style={{ fontSize: iwTokens.typography.fontSize.xs, color: cssVars.mutedForeground }}
            >
              {node.detail}
            </div>
          </div>
        ))}
      </div>

      {/* Tunnel visualization */}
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
          Data Flow Tunnel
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
          {[
            "Host Tools",
            "Loader",
            "Normalizer",
            "Spine Cache",
            "Canonical Spine",
            "Projection Engine",
            "Workspace",
          ].map((step, i) => (
            <React.Fragment key={step}>
              <div
                style={{
                  padding: `${iwTokens.spacing.xs} ${iwTokens.spacing.md}`,
                  borderRadius: iwTokens.borderRadius.md,
                  border: `1px solid ${cssVars.border}`,
                  background: i === 3 || i === 4 ? `${cssVars.primary}10` : cssVars.card,
                  fontSize: iwTokens.typography.fontSize.sm,
                  fontWeight: i === 3 || i === 4 ? 600 : 400,
                  color: cssVars.foreground,
                  textAlign: "center",
                }}
              >
                {step}
              </div>
              {i < 6 && (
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
          ))}
        </div>
      </div>
    </div>
  );
}
