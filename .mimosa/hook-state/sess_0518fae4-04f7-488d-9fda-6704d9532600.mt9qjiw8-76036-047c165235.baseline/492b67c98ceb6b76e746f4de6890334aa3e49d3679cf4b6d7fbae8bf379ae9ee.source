/**
 * Spine Network View — Visual graph of Spine nodes and edges
 */

"use client";

import React from "react";
import { usePlatform } from "../PlatformProvider";
import { iwTokens, cssVars } from "../../lib/design-tokens";

const NODE_COLORS: Record<string, string> = {
  tenant: "#3B82F6",
  workspace: "#8B5CF6",
  context: "#10B981",
  knowledge: "#F59E0B",
  memory: "#EC4899",
  agent: "#06B6D4",
  tool: "#6366F1",
  connector: "#14B8A6",
  policy: "#EF4444",
};

export function SpineNetworkView() {
  const { discovery } = usePlatform();
  const nodes = discovery?.spineNetwork.nodes || [];
  const edges = discovery?.spineNetwork.edges || [];

  // Simple grid layout for nodes
  const cols = 4;
  const nodePositions = nodes.map((node, i) => ({
    ...node,
    x: (i % cols) * 200 + 100,
    y: Math.floor(i / cols) * 120 + 60,
  }));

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
          Spine Network
        </h2>
        <p
          style={{
            color: cssVars.mutedForeground,
            fontSize: iwTokens.typography.fontSize.sm,
            marginTop: iwTokens.spacing.xs,
          }}
        >
          Tenant-scoped graph of Spine entities, agents, tools, and their relationships
        </p>
      </div>

      {/* Network visualization */}
      <div
        style={{
          padding: iwTokens.spacing.lg,
          borderRadius: iwTokens.borderRadius.lg,
          border: `1px solid ${cssVars.border}`,
          background: cssVars.card,
          overflow: "auto",
          minHeight: "400px",
        }}
      >
        <svg
          width="100%"
          height={Math.ceil(nodes.length / cols) * 120 + 120}
          viewBox={`0 0 ${cols * 200} ${Math.ceil(nodes.length / cols) * 120 + 120}`}
          style={{ minWidth: "800px" }}
        >
          {/* Edges */}
          {edges.map((edge) => {
            const source = nodePositions.find((n) => n.id === edge.source);
            const target = nodePositions.find((n) => n.id === edge.target);
            if (!source || !target) return null;
            return (
              <g key={edge.id}>
                <line
                  x1={source.x}
                  y1={source.y}
                  x2={target.x}
                  y2={target.y}
                  stroke={edge.status === "active" ? cssVars.border : "#EF4444"}
                  strokeWidth="1.5"
                  strokeDasharray={edge.status === "active" ? undefined : "4 4"}
                />
                {edge.label && (
                  <text
                    x={(source.x + target.x) / 2}
                    y={(source.y + target.y) / 2 - 6}
                    textAnchor="middle"
                    fill={cssVars.mutedForeground}
                    fontSize="9"
                    fontFamily={iwTokens.typography.fontFamily.mono}
                  >
                    {edge.label}
                  </text>
                )}
              </g>
            );
          })}

          {/* Nodes */}
          {nodePositions.map((node) => {
            const color = NODE_COLORS[node.type] || cssVars.primary;
            return (
              <g key={node.id}>
                <circle
                  cx={node.x}
                  cy={node.y}
                  r="24"
                  fill={`${color}15`}
                  stroke={color}
                  strokeWidth="2"
                />
                <circle
                  cx={node.x}
                  cy={node.y}
                  r="4"
                  fill={node.status === "active" ? "#10B981" : "#EF4444"}
                />
                <text
                  x={node.x}
                  y={node.y + 36}
                  textAnchor="middle"
                  fill={cssVars.foreground}
                  fontSize="11"
                  fontWeight="500"
                >
                  {node.label}
                </text>
                <text
                  x={node.x}
                  y={node.y + 48}
                  textAnchor="middle"
                  fill={cssVars.mutedForeground}
                  fontSize="9"
                >
                  {node.type}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Legend */}
      <div
        style={{
          padding: iwTokens.spacing.md,
          borderRadius: iwTokens.borderRadius.lg,
          border: `1px solid ${cssVars.border}`,
          background: cssVars.card,
          display: "flex",
          flexWrap: "wrap",
          gap: iwTokens.spacing.md,
        }}
      >
        {Object.entries(NODE_COLORS).map(([type, color]) => (
          <div
            key={type}
            style={{ display: "flex", alignItems: "center", gap: iwTokens.spacing.xs }}
          >
            <span
              style={{ width: "10px", height: "10px", borderRadius: "50%", background: color }}
            />
            <span
              style={{
                fontSize: "11px",
                color: cssVars.mutedForeground,
                textTransform: "capitalize",
              }}
            >
              {type}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
