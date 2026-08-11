/**
 * Capability Exposer View — Platform Control Board
 * Exposes all platform capabilities: D1, R2, KV, AI Search, Durable Objects, Queues, Workflows, Webhooks
 * Pipelines, Streaming, Images, Realtime Sync
 */

"use client";

import React from "react";
import { usePlatform } from "../PlatformProvider";
import { iwTokens, cssVars } from "../../lib/design-tokens";

export function CapabilityExposerView() {
  const { spineFabric, queues } = usePlatform();

  const capabilities = [
    {
      category: "Data & Storage",
      items: [
        {
          id: "d1",
          name: "D1 Database",
          description: "Edge SQLite for operational cache and canonical Spine",
          status: spineFabric.cache.status,
          metrics: {
            "Cache Records": spineFabric.cache.records.toLocaleString(),
            "Canonical Entities": spineFabric.canonical.entities.toLocaleString(),
            "Last Sync": new Date(spineFabric.cache.lastSync).toLocaleTimeString(),
          },
          binding: "CACHE_DB / CANONICAL_SPINE_DB",
          features: ["SQL queries", "Time travel", "Read replicas", "Migration support"],
        },
        {
          id: "r2",
          name: "R2 Object Storage",
          description: "S3-compatible blob storage for documents and artifacts",
          status: spineFabric.r2.status,
          metrics: {
            Blobs: spineFabric.r2.blobs.toLocaleString(),
            Status: spineFabric.r2.status,
          },
          binding: "FILES",
          features: ["Multipart upload", "Range requests", "Custom domains", "Zero egress fees"],
        },
        {
          id: "kv",
          name: "Workers KV",
          description: "Global key-value store for config, sessions, and hot cache",
          status: spineFabric.kv.status,
          metrics: {
            Status: spineFabric.kv.status,
          },
          binding: "CACHE / KV_CACHE / SIGNAL_CACHE / METRICS / SCHEMA_CACHE / OAUTH_STATE_KV",
          features: ["Edge caching", "TTL expiration", "Namespace isolation", "Bulk operations"],
        },
        {
          id: "ai-search",
          name: "AI Search",
          description: "Vector search + full-text search for embeddings and documents",
          status: spineFabric.aiSearch.status,
          metrics: {
            "Index Size": `${(spineFabric.aiSearch.indexSize / 1000).toFixed(1)}k vectors`,
            Dimensions: "1536",
            Status: spineFabric.aiSearch.status,
          },
          binding: "AI_SEARCH",
          features: ["Hybrid search", "Filtering", "Reranking", "Incremental indexing"],
        },
        {
          id: "redis",
          name: "Redis (Upstash)",
          description: "Hot cache layer and pub/sub for realtime coordination",
          status: spineFabric.redis.status,
          metrics: {
            Status: spineFabric.redis.status,
          },
          binding: "REDIS",
          features: ["Pub/Sub", "Streams", "Rate limiting", "Session store"],
        },
      ],
    },
    {
      category: "Compute & Orchestration",
      items: [
        {
          id: "durable-objects",
          name: "Durable Objects",
          description: "Stateful serverless compute with strong consistency",
          status: "healthy",
          metrics: {
            Classes: "HandoffTimeoutDO, AgentColonyDO, TwinDO, SpineDO",
            Status: "Active",
          },
          binding: "HANDOFF_TIMEOUT, AGENT_COLONY, TWIN, SPINE",
          features: [
            "Per-object storage",
            "WebSocket hibernation",
            "Transaction isolation",
            "Migration",
          ],
        },
        {
          id: "queues",
          name: "Queues",
          description: "Message queues for async processing and event-driven workflows",
          status: "healthy",
          metrics: {
            "Memory Queue": `${queues.memory.pending} pending, ${queues.memory.processing} processing, ${queues.memory.failed} failed`,
            "Approval Queue": `${queues.approval.pending} pending, ${queues.approval.urgent} urgent, ${queues.approval.overdue} overdue`,
            "Promotion Queue": `${queues.promotion.pending} pending, ${queues.promotion.processing} processing, ${queues.promotion.failed} failed`,
          },
          binding:
            "PIPELINE_QUEUE / INTELLIGENCE_QUEUE / ACCELERATOR_QUEUE / KNOWLEDGE_QUEUE / MEMORY_PROMOTE / OPS_DLQ_QUEUE / SIGNAL_QUEUE",
          features: [
            "Dead letter queues",
            "Batch processing",
            "Retry with backoff",
            "Consumer scaling",
          ],
        },
        {
          id: "workflows",
          name: "Workflows",
          description: "Durable multi-step execution with built-in retries and sleep",
          status: "healthy",
          metrics: {
            "Triage Workflow": "Active",
            "Bulk Cleanup Swarm": "Active",
          },
          binding: "TRIAGE_WORKFLOW / AGENT_COLONY",
          features: ["Sleep/wake", "Human-in-the-loop", "Versioning", "Replay"],
        },
      ],
    },
    {
      category: "Ingress & Egress",
      items: [
        {
          id: "webhooks",
          name: "Webhooks",
          description: "HTTP ingress for external events with verification and replay",
          status: "healthy",
          metrics: {
            Providers:
              "GitHub, HubSpot, Salesforce, Stripe, Razorpay, Slack, Notion, Asana, Linear, Jira, Google, Intercom, Zendesk, Zoho",
            Verification: "HMAC + Timestamp",
          },
          binding: "WEBHOOK_INGRESS / GATEWAY",
          features: [
            "Signature verification",
            "Replay protection",
            "Idempotency keys",
            "DLQ on failure",
          ],
        },
        {
          id: "pipelines",
          name: "Pipelines (Connector Sync)",
          description: "Automated data pipelines from connected tools to Spine",
          status: "healthy",
          metrics: {
            "Connected Connectors": "5",
            "Sync Running": "2",
            "Last Sync": new Date().toLocaleTimeString(),
          },
          binding: "CONNECTOR_SYNC / PIPELINE",
          features: [
            "Incremental sync",
            "Cursor pagination",
            "Schema normalization",
            "Change detection",
          ],
        },
        {
          id: "streaming",
          name: "Streaming (Server-Sent Events)",
          description: "Real-time event streaming to clients via SSE",
          status: "healthy",
          metrics: {
            Connections: "Active",
            Channels: "signals, approvals, memory, ooda",
          },
          binding: "SIGNALS / GATEWAY",
          features: ["Auto-reconnect", "Event filtering", "Last-event-ID", "Connection recovery"],
        },
        {
          id: "images",
          name: "Images (R2 + Workers AI)",
          description: "Image storage, transformation, and AI analysis",
          status: "healthy",
          metrics: {
            Storage: "Via R2",
            "AI Analysis": "Workers AI (classification, OCR, embeddings)",
          },
          binding: "FILES / AI",
          features: ["Resize/crop", "Format conversion", "AI vision", "Thumbnails"],
        },
        {
          id: "realtime-sync",
          name: "Realtime Sync",
          description: "Bidirectional real-time synchronization via Durable Objects",
          status: "healthy",
          metrics: {
            WebSockets: "Active via TwinDO / AgentColonyDO",
            Presence: "Enabled",
          },
          binding: "TWIN / AGENT_COLONY / SIGNALS",
          features: ["Presence", "CRDT-style merge", "Offline-first", "Conflict resolution"],
        },
        {
          id: "omni-router",
          name: "Omni Router",
          description: "Multi-protocol request routing (HTTP, MCP, WebSocket, gRPC)",
          status: spineFabric.omniRouter.status,
          metrics: {
            Status: spineFabric.omniRouter.status,
            Protocols: "HTTP, MCP, WebSocket, gRPC",
          },
          binding: "GATEWAY / MCP_CONNECTOR / INTEGRATION_MANAGEMENT_MCP",
          features: [
            "Protocol translation",
            "Auth unification",
            "Rate limiting",
            "Circuit breaking",
          ],
        },
      ],
    },
  ];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: iwTokens.spacing.xl }}>
      <div>
        <h2
          style={{
            fontSize: iwTokens.typography.fontSize.xl,
            fontWeight: 600,
            color: cssVars.foreground,
          }}
        >
          Platform Capabilities
        </h2>
        <p
          style={{
            color: cssVars.mutedForeground,
            fontSize: iwTokens.typography.fontSize.sm,
            marginTop: iwTokens.spacing.xs,
          }}
        >
          All exposed platform primitives — bind, invoke, and govern from the Platform Control Board
        </p>
      </div>

      {capabilities.map((category) => (
        <div
          key={category.category}
          style={{ display: "flex", flexDirection: "column", gap: iwTokens.spacing.lg }}
        >
          <h3
            style={{
              fontSize: iwTokens.typography.fontSize.base,
              fontWeight: 600,
              color: cssVars.foreground,
              borderBottom: `1px solid ${cssVars.border}`,
              paddingBottom: iwTokens.spacing.xs,
            }}
          >
            {category.category}
          </h3>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(380px, 1fr))",
              gap: iwTokens.spacing.md,
            }}
          >
            {category.items.map((cap) => (
              <div
                key={cap.id}
                style={{
                  padding: iwTokens.spacing.lg,
                  borderRadius: iwTokens.borderRadius.lg,
                  border: `1px solid ${cap.status === "healthy" ? cssVars.border : cap.status === "degraded" ? "#F59E0B" : "#EF4444"}`,
                  background: cssVars.card,
                  display: "flex",
                  flexDirection: "column",
                  gap: iwTokens.spacing.md,
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "flex-start",
                    justifyContent: "space-between",
                    gap: iwTokens.spacing.md,
                  }}
                >
                  <div style={{ flex: 1 }}>
                    <div
                      style={{
                        fontWeight: 600,
                        fontSize: iwTokens.typography.fontSize.base,
                        color: cssVars.foreground,
                      }}
                    >
                      {cap.name}
                    </div>
                    <div
                      style={{
                        fontSize: iwTokens.typography.fontSize.xs,
                        color: cssVars.mutedForeground,
                        marginTop: 2,
                      }}
                    >
                      {cap.description}
                    </div>
                  </div>
                  <span
                    style={{
                      width: "10px",
                      height: "10px",
                      borderRadius: "50%",
                      background:
                        cap.status === "healthy"
                          ? "#10B981"
                          : cap.status === "degraded"
                            ? "#F59E0B"
                            : "#EF4444",
                      flexShrink: 0,
                      marginTop: 4,
                    }}
                  />
                </div>

                {/* Metrics */}
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit, minmax(120px, 1fr))",
                    gap: iwTokens.spacing.sm,
                    fontSize: iwTokens.typography.fontSize.xs,
                  }}
                >
                  {Object.entries(cap.metrics).map(([key, value]) => (
                    <div
                      key={key}
                      style={{
                        padding: iwTokens.spacing.xs,
                        background: cssVars.background,
                        borderRadius: iwTokens.borderRadius.md,
                        border: `1px solid ${cssVars.border}`,
                      }}
                    >
                      <div style={{ color: cssVars.mutedForeground, fontWeight: 500 }}>{key}</div>
                      <div
                        style={{
                          color: cssVars.foreground,
                          fontFamily: iwTokens.typography.fontFamily.mono,
                        }}
                      >
                        {value}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Binding */}
                <div
                  style={{
                    padding: iwTokens.spacing.sm,
                    background: `${cssVars.primary}10`,
                    borderRadius: iwTokens.borderRadius.md,
                    border: `1px solid ${cssVars.primary}30`,
                    fontSize: iwTokens.typography.fontSize.xs,
                    fontFamily: iwTokens.typography.fontFamily.mono,
                    color: cssVars.primary,
                    wordBreak: "break-word",
                  }}
                >
                  Binding: {cap.binding}
                </div>

                {/* Features */}
                <div style={{ display: "flex", flexWrap: "wrap", gap: iwTokens.spacing.xs }}>
                  {cap.features.map((feature, i) => (
                    <span
                      key={i}
                      style={{
                        fontSize: "10px",
                        padding: "2px 8px",
                        borderRadius: iwTokens.borderRadius.full,
                        background: cssVars.muted,
                        color: cssVars.mutedForeground,
                      }}
                    >
                      {feature}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}

      {/* Capability Resolution Summary */}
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
          Capability Resolution Formula
        </h3>
        <div
          style={{
            fontFamily: iwTokens.typography.fontFamily.mono,
            fontSize: iwTokens.typography.fontSize.sm,
            color: cssVars.foreground,
            lineHeight: 1.8,
          }}
        >
          Effective Access = Capability ∩ Tenant ∩ Connection Scope ∩ Role ∩ Host ∩ Policy ∩ Risk ∩
          Approval
        </div>
        <p
          style={{
            fontSize: iwTokens.typography.fontSize.xs,
            color: cssVars.mutedForeground,
            marginTop: iwTokens.spacing.sm,
          }}
        >
          Every capability invocation is gated through the full resolution chain. No capability
          executes without passing all intersections.
        </p>
      </div>
    </div>
  );
}
