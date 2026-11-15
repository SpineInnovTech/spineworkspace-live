/**
 * Memory Queues View — Memory Queue + Approval Queue + Promotion Queue
 */

"use client";

import React from "react";
import { usePlatform } from "../PlatformProvider";
import { iwTokens, cssVars } from "../../lib/design-tokens";

export function MemoryQueuesView() {
  const { queues } = usePlatform();

  const queues_data = [
    {
      id: "memory",
      label: "Memory Queue",
      description: "Incoming memory candidates from Twin, Triage, and pipeline processing",
      icon: "🧠",
      pending: queues.memory.pending,
      processing: queues.memory.processing,
      failed: queues.memory.failed,
      stages: ["Ingest", "Parse", "Classify", "Extract", "Enrich", "Route", "Govern", "Promote"],
    },
    {
      id: "approval",
      label: "Approval Queue",
      description: "Items requiring human-in-the-loop (HITL) approval before promotion",
      icon: "✋",
      pending: queues.approval.pending,
      processing: queues.approval.urgent,
      failed: queues.approval.overdue,
      stages: [
        "Proposed",
        "Policy Check",
        "Risk Eval",
        "Evidence Check",
        "HITL Review",
        "Decision",
        "Execute",
        "Reconcile",
      ],
    },
    {
      id: "promotion",
      label: "Promotion Queue",
      description: "Items being promoted from operational → organizational memory",
      icon: "⬆️",
      pending: queues.promotion.pending,
      processing: queues.promotion.processing,
      failed: queues.promotion.failed,
      stages: [
        "Candidate",
        "Evidence Bundle",
        "Governance Review",
        "HITL Approval",
        "Spine Write",
        "Audit Log",
        "Projection Refresh",
        "Memory Indexed",
      ],
    },
  ];

  const memoryCategories = [
    { category: "Operational", authority: "Spine canonical writer", retention: "Durable" },
    { category: "Event / Episodic", authority: "Event runtime", retention: "Durable / policy" },
    {
      category: "Work / Continuity",
      authority: "Continuity runtime",
      retention: "Until closure + policy",
    },
    {
      category: "Twin",
      authority: "Memory service, user/admin policy",
      retention: "Versioned, revocable",
    },
    { category: "Session", authority: "Twin runtime", retention: "Retention-controlled" },
    {
      category: "Organizational",
      authority: "Triage/promotion + human/governance",
      retention: "Durable, versioned",
    },
    {
      category: "Knowledge",
      authority: "Knowledge service",
      retention: "Rebuildable from sources",
    },
    { category: "Audit", authority: "Governance", retention: "Append-only, high retention" },
    { category: "Artifact", authority: "Object storage", retention: "Retention / classification" },
    {
      category: "Retrieval / Cache",
      authority: "Projection / runtime",
      retention: "Disposable, rebuildable",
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
          Memory & Queues
        </h2>
        <p
          style={{
            color: cssVars.mutedForeground,
            fontSize: iwTokens.typography.fontSize.sm,
            marginTop: iwTokens.spacing.xs,
          }}
        >
          Memory Queue → Approval Queue → Promotion Queue → Canonical Memory
        </p>
      </div>

      {/* Queues */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(350px, 1fr))",
          gap: iwTokens.spacing.md,
        }}
      >
        {queues_data.map((q) => (
          <div
            key={q.id}
            style={{
              padding: iwTokens.spacing.lg,
              borderRadius: iwTokens.borderRadius.lg,
              border: `1px solid ${cssVars.border}`,
              background: cssVars.card,
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: iwTokens.spacing.md,
                marginBottom: iwTokens.spacing.md,
              }}
            >
              <span style={{ fontSize: "24px" }}>{q.icon}</span>
              <div>
                <div style={{ fontWeight: 600, fontSize: iwTokens.typography.fontSize.base }}>
                  {q.label}
                </div>
                <div
                  style={{
                    fontSize: iwTokens.typography.fontSize.xs,
                    color: cssVars.mutedForeground,
                  }}
                >
                  {q.description}
                </div>
              </div>
            </div>
            <div
              style={{
                display: "flex",
                gap: iwTokens.spacing.md,
                marginBottom: iwTokens.spacing.md,
              }}
            >
              <div style={{ textAlign: "center" }}>
                <div
                  style={{
                    fontSize: iwTokens.typography.fontSize.lg,
                    fontWeight: 700,
                    color: "#F59E0B",
                  }}
                >
                  {q.pending}
                </div>
                <div style={{ fontSize: "10px", color: cssVars.mutedForeground }}>Pending</div>
              </div>
              <div style={{ textAlign: "center" }}>
                <div
                  style={{
                    fontSize: iwTokens.typography.fontSize.lg,
                    fontWeight: 700,
                    color: "#3B82F6",
                  }}
                >
                  {q.processing}
                </div>
                <div style={{ fontSize: "10px", color: cssVars.mutedForeground }}>Processing</div>
              </div>
              <div style={{ textAlign: "center" }}>
                <div
                  style={{
                    fontSize: iwTokens.typography.fontSize.lg,
                    fontWeight: 700,
                    color: q.failed > 0 ? "#EF4444" : "#10B981",
                  }}
                >
                  {q.failed}
                </div>
                <div style={{ fontSize: "10px", color: cssVars.mutedForeground }}>Failed</div>
              </div>
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "4px" }}>
              {q.stages.map((stage, i) => (
                <React.Fragment key={stage}>
                  <span
                    style={{
                      fontSize: "10px",
                      padding: "2px 8px",
                      borderRadius: iwTokens.borderRadius.full,
                      background: cssVars.muted,
                      color: cssVars.mutedForeground,
                    }}
                  >
                    {stage}
                  </span>
                  {i < q.stages.length - 1 && (
                    <span style={{ color: cssVars.mutedForeground, fontSize: "10px" }}>→</span>
                  )}
                </React.Fragment>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Memory Categories */}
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
          Memory Categories (10 types, not one table)
        </h3>
        <div style={{ overflowX: "auto" }}>
          <table
            style={{
              width: "100%",
              borderCollapse: "collapse",
              fontSize: iwTokens.typography.fontSize.sm,
            }}
          >
            <thead>
              <tr style={{ borderBottom: `1px solid ${cssVars.border}` }}>
                <th
                  style={{
                    textAlign: "left",
                    padding: iwTokens.spacing.sm,
                    color: cssVars.mutedForeground,
                    fontWeight: 600,
                  }}
                >
                  Category
                </th>
                <th
                  style={{
                    textAlign: "left",
                    padding: iwTokens.spacing.sm,
                    color: cssVars.mutedForeground,
                    fontWeight: 600,
                  }}
                >
                  Authority (Writer)
                </th>
                <th
                  style={{
                    textAlign: "left",
                    padding: iwTokens.spacing.sm,
                    color: cssVars.mutedForeground,
                    fontWeight: 600,
                  }}
                >
                  Retention
                </th>
              </tr>
            </thead>
            <tbody>
              {memoryCategories.map((cat) => (
                <tr key={cat.category} style={{ borderBottom: `1px solid ${cssVars.border}10` }}>
                  <td style={{ padding: iwTokens.spacing.sm, fontWeight: 500 }}>{cat.category}</td>
                  <td style={{ padding: iwTokens.spacing.sm, color: cssVars.mutedForeground }}>
                    {cat.authority}
                  </td>
                  <td style={{ padding: iwTokens.spacing.sm, color: cssVars.mutedForeground }}>
                    {cat.retention}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
