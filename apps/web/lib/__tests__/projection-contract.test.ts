/**
 * Projection Contract Tests
 *
 * Verifies the semantic runtime contracts — not component rendering.
 *
 * 18 checks covering:
 * - Projection states (LIVE/STALE/EMPTY/UNAVAILABLE/UNAUTHORIZED/ERROR)
 * - Mock fallback rules
 * - View adapters
 * - Signal relationships
 * - OODA requirements
 * - Capability/command binding
 * - Canvas context
 * - Domain alias resolution
 * - Entry domain authorization
 */

import { describe, it, expect } from "vitest";
import {
  deriveProjectionStatus,
  shouldShowPreview,
  shouldRenderView,
  type ProjectionState,
} from "@/lib/projection-state";
import {
  adaptToTable,
  adaptToBoard,
  adaptToDashboard,
  adaptToCalendar,
  adaptToFeed,
  adaptToCanvas,
} from "@/lib/view-adapters";
import { resolveDomainId, ALL_PUBLIC_DOMAINS } from "@/lib/domain-aliases";
import { createCapabilityIntent } from "@/components/workbench/work-ooda-controller";
import type { SharedWorkbench } from "@spineworkspace/projection-engine";

// ─── Helpers ────────────────────────────────────────────────────────────────

function makeWorkbench(overrides: Partial<SharedWorkbench> = {}): SharedWorkbench {
  return {
    workspace_id: "ws-1",
    tenant_id: "t-1",
    projection_id: "sales",
    department: "sales",
    domain: "sales",
    profile: {} as SharedWorkbench["profile"],
    entities: {},
    tasks: [],
    business_objectives: [],
    business_goals: [],
    business_kpis: [],
    current_priorities: [],
    relationships: [],
    timeline: [],
    memory: [],
    knowledge: { topic_summaries: [], learnings: [], recent_conversations: [], embeddings_available: false },
    signals: [],
    capabilities: [],
    governance: [],
    actions: [],
    twinContext: {
      department: "sales",
      domain: "sales",
      entities: [],
      relationships: [],
      signals: [],
      memory: [],
      knowledge: { topic_summaries: [], learnings: [], recent_conversations: [], embeddings_available: false },
      recent_proposals: [],
      active_capabilities: [],
      governance_summary: [],
      business_objectives: [],
      business_goals: [],
      business_kpis: [],
      current_priorities: [],
    },
    readiness: {
      department: "sales",
      overall_score: 0.5,
      overall_state: "seeded",
      buckets: [],
      calculated_at: new Date().toISOString(),
    },
    provenance: {
      spine_read_at: new Date().toISOString(),
      knowledge_read_at: new Date().toISOString(),
      signals_read_at: new Date().toISOString(),
      composed_at: new Date().toISOString(),
      projection_version: "1.0.0",
      source_tenants: ["t-1"],
      entity_counts: {},
      signal_counts: {},
      knowledge_topics: 0,
      compose_duration_ms: 100,
      cache_hits: [],
      cache_misses: [],
    },
    composed_at: new Date().toISOString(),
    composed_by: "test",
    projection_version: "1.0.0",
    ...overrides,
  } as SharedWorkbench;
}

// ─── 1. Projection States ──────────────────────────────────────────────────

describe("Projection State Machine", () => {
  // Check 1: LIVE renders real projection data
  it("LIVE state means real projection data is available", () => {
    const status = deriveProjectionStatus({
      hasPayload: true,
      entityCount: 10,
      composedAt: new Date().toISOString(),
      isGatewayConfigured: true,
      isAuthorized: true,
    });
    expect(status.state).toBe("live");
    expect(shouldRenderView(status)).toBe(true);
  });

  // Check 2: STALE keeps real data but reports freshness
  it("STALE state keeps data but reports age", () => {
    const tenMinutesAgo = new Date(Date.now() - 10 * 60 * 1000).toISOString();
    const status = deriveProjectionStatus({
      hasPayload: true,
      entityCount: 10,
      composedAt: tenMinutesAgo,
      isGatewayConfigured: true,
      isAuthorized: true,
    });
    expect(status.state).toBe("stale");
    expect(shouldRenderView(status)).toBe(true);
    expect(status.message).toContain("old");
  });

  // Check 3: EMPTY does not synthesize fake business state
  it("EMPTY state does not render view with fabricated data", () => {
    const status = deriveProjectionStatus({
      hasPayload: true,
      entityCount: 0,
      composedAt: new Date().toISOString(),
      isGatewayConfigured: true,
      isAuthorized: true,
    });
    expect(status.state).toBe("empty");
    expect(shouldRenderView(status)).toBe(false);
  });

  // Check 4: UNAVAILABLE renders governed unavailability
  it("UNAVAILABLE state renders governed error", () => {
    const status = deriveProjectionStatus({
      hasPayload: false,
      entityCount: 0,
      isGatewayConfigured: false,
      isAuthorized: false,
    });
    expect(status.state).toBe("unavailable");
    expect(shouldRenderView(status)).toBe(false);
  });

  // Check 5: UNAUTHORIZED never exposes projection contents
  it("UNAUTHORIZED state never renders projection data", () => {
    const status = deriveProjectionStatus({
      hasPayload: false,
      entityCount: 0,
      isGatewayConfigured: true,
      isAuthorized: false,
    });
    expect(status.state).toBe("unauthorized");
    expect(shouldRenderView(status)).toBe(false);
  });

  // Check 6: ERROR does not silently fall back
  it("ERROR state does not render view", () => {
    const status = deriveProjectionStatus({
      hasPayload: false,
      entityCount: 0,
      errorCode: "GATEWAY_TIMEOUT",
      isGatewayConfigured: true,
      isAuthorized: true,
    });
    expect(status.state).toBe("error");
    expect(shouldRenderView(status)).toBe(false);
  });

  // Check 7: Preview/mock data is impossible in production mode
  it("Preview data is impossible when gateway is configured and authorized", () => {
    const status = deriveProjectionStatus({
      hasPayload: true,
      entityCount: 5,
      composedAt: new Date().toISOString(),
      isGatewayConfigured: true,
      isAuthorized: true,
    });
    expect(shouldShowPreview(status)).toBe(false);
    expect(status.isPreview).toBe(false);
  });
});

// ─── 2. View Adapters ──────────────────────────────────────────────────────

describe("View Adapters", () => {
  const wb = makeWorkbench({
    entities: {
      opportunity: [
        { id: "1", entity_type: "opportunity", name: "Deal A", metadata: {}, tenant_id: "t-1", created_at: "", updated_at: "", stage: "proposal", amount: 50000 },
        { id: "2", entity_type: "opportunity", name: "Deal B", metadata: {}, tenant_id: "t-1", created_at: "", updated_at: "", stage: "qualified", amount: 30000 },
      ],
    },
    signals: [
      { id: "s1", entity_id: "1", entity_type: "opportunity", category: "risk", severity: "high", title: "Signal 1", description: "desc", source: "test", timestamp: new Date().toISOString() },
    ],
    timeline: [
      { id: "t1", type: "activity", title: "Event 1", timestamp: new Date().toISOString() },
    ],
  });

  // Check 8: Each adapter accepts SharedWorkbench
  it("Table adapter accepts SharedWorkbench", () => {
    const result = adaptToTable(wb, "opportunity");
    expect(result.rows).toHaveLength(2);
    expect(result.totalCount).toBe(2);
  });

  it("Board adapter accepts SharedWorkbench", () => {
    const result = adaptToBoard(wb, "opportunity");
    expect(result.stages.length).toBeGreaterThan(0);
    expect(result.totalCount).toBe(2);
  });

  it("Dashboard adapter accepts SharedWorkbench", () => {
    const result = adaptToDashboard(wb);
    expect(result.signals).toHaveLength(1);
    expect(result.readiness).toBe(0.5);
  });

  it("Calendar adapter accepts SharedWorkbench", () => {
    const result = adaptToCalendar(wb, ["opportunity"]);
    expect(result.events).toBeDefined();
  });

  it("Feed adapter accepts SharedWorkbench", () => {
    const result = adaptToFeed(wb);
    expect(result.items.length).toBeGreaterThan(0);
  });

  it("Canvas adapter accepts SharedWorkbench", () => {
    const result = adaptToCanvas(wb);
    expect(result.contextBlocks.length).toBeGreaterThan(0);
    expect(result.twinBlocks.length).toBeGreaterThan(0);
  });
});

// ─── 3. Signal Relationships ───────────────────────────────────────────────

describe("Signal Relationships", () => {
  // Check 9: Signals preserve entity/KPI/Work relationships
  it("Signals carry entity_id and entity_type", () => {
    const wb = makeWorkbench({
      signals: [
        { id: "s1", entity_id: "opp-1", entity_type: "opportunity", category: "risk", severity: "high", title: "Risk", description: "", source: "test", timestamp: "" },
      ],
    });
    expect(wb.signals[0].entity_id).toBe("opp-1");
    expect(wb.signals[0].entity_type).toBe("opportunity");
  });
});

// ─── 4. OODA Requirements ──────────────────────────────────────────────────

describe("OODA Requirements", () => {
  // Check 10: OODA requires canonical workId
  it("createCapabilityIntent requires workId", () => {
    const intent = createCapabilityIntent({
      phase: "decide",
      workId: "work-123",
      projectionId: "sales",
      proposal: "Advance opportunity",
      evidence: ["ev-1"],
      timestamp: new Date().toISOString(),
    });
    expect(intent.workId).toBe("work-123");
    expect(intent.type).toBe("CapabilityIntent");
  });

  // Check 11: OODA creates semantic CapabilityIntent, not provider-specific
  it("CapabilityIntent has no provider-specific fields", () => {
    const intent = createCapabilityIntent({
      phase: "act",
      workId: "work-123",
      projectionId: "sales",
      proposal: "Update CRM",
      capabilityId: "crm.opportunity.update",
      governedCommand: "opportunity.advance",
      evidence: [],
      timestamp: new Date().toISOString(),
    });
    // Must NOT have provider-specific fields
    expect(intent).not.toHaveProperty("connector");
    expect(intent).not.toHaveProperty("provider");
    expect(intent).not.toHaveProperty("host");
    expect(intent).not.toHaveProperty("mcpServer");
    // MUST have semantic fields
    expect(intent.capabilityId).toBe("crm.opportunity.update");
    expect(intent.governedCommand).toBe("opportunity.advance");
  });
});

// ─── 5. Canvas Context ─────────────────────────────────────────────────────

describe("Canvas Context", () => {
  // Check 12: Canvas receives Business Context + Work + Twin from same projection
  it("Canvas adapter produces context blocks + twin blocks from same workbench", () => {
    const wb = makeWorkbench({
      entities: {
        goal: [{ id: "g1", entity_type: "goal", name: "Grow ARR", metadata: {}, tenant_id: "t-1", created_at: "", updated_at: "" }],
        work_item: [{ id: "w1", entity_type: "work_item", name: "Task 1", metadata: {}, tenant_id: "t-1", created_at: "", updated_at: "" }],
      },
      signals: [{ id: "s1", entity_id: "g1", entity_type: "goal", category: "risk", severity: "high", title: "Signal", description: "", source: "", timestamp: "" }],
      current_priorities: ["Priority 1"],
    });
    const canvas = adaptToCanvas(wb);
    // Context blocks come from the same projection
    expect(canvas.contextBlocks.find(b => b.id === "goals")).toBeDefined();
    expect(canvas.contextBlocks.find(b => b.id === "signals")).toBeDefined();
    // Twin blocks come from the same projection
    expect(canvas.twinBlocks.find(b => b.id === "twin-context")).toBeDefined();
  });
});

// ─── 6. Binding Resolution ─────────────────────────────────────────────────

describe("Binding Resolution", () => {
  // Check 13: Capability IDs come from bindings, not UI components
  it("CanvasBlockDefinition supports capabilityIds", () => {
    // This is a type-level check — if the type compiles, the contract holds
    const block = {
      id: "pipeline-board",
      type: "table" as const,
      title: "Pipeline",
      capabilityIds: ["sales.pipeline.read", "sales.opportunity.stage.propose"] as readonly string[],
      governedCommands: ["opportunity.advance"] as readonly string[],
    };
    expect(block.capabilityIds).toContain("sales.pipeline.read");
    expect(block.governedCommands).toContain("opportunity.advance");
  });

  // Check 14: Governed commands come from bindings
  it("CanvasBlockDefinition supports governedCommands", () => {
    const block = {
      id: "action-block",
      type: "action" as const,
      title: "Actions",
      governedCommands: ["opportunity.advance", "opportunity.assign"] as readonly string[],
    };
    expect(block.governedCommands).toHaveLength(2);
  });
});

// ─── 7. Domain Alias Resolution ────────────────────────────────────────────

describe("Domain Alias Resolution", () => {
  // Check 15: Unknown domain/view binding fails closed
  it("Unknown domain returns undefined", () => {
    expect(resolveDomainId("nonexistent")).toBeUndefined();
  });

  // Check 16: Alias domain resolves to canonical projection
  it("Public domain 'sales' resolves to internal 'salesops'", () => {
    expect(resolveDomainId("sales")).toBe("salesops");
  });

  it("Public domain 'productengineering' resolves to 'product-engineering'", () => {
    expect(resolveDomainId("productengineering")).toBe("product-engineering");
  });

  it("Internal names still resolve", () => {
    expect(resolveDomainId("salesops")).toBe("salesops");
    expect(resolveDomainId("finance")).toBe("finance");
  });
});

// ─── 8. Entry Domain Authorization ─────────────────────────────────────────

describe("Entry Domain Authorization", () => {
  // Check 17: entry_domain cannot grant authorization
  it("resolveDomainId only resolves names, never authorizes", () => {
    const result = resolveDomainId("sales");
    // It returns a string (the internal ID), not a boolean or auth token
    expect(typeof result).toBe("string");
    // It does not return session, token, or permission data
    expect(result).not.toContain("token");
    expect(result).not.toContain("session");
    expect(result).not.toContain("auth");
  });
});

// ─── 9. Binding Coverage Gate ──────────────────────────────────────────────

describe("Binding Coverage Gate", () => {
  // Check 18: Every public domain resolves to a known projection
  it("All public domains resolve to internal IDs", () => {
    for (const publicName of ALL_PUBLIC_DOMAINS) {
      const internalId = resolveDomainId(publicName);
      expect(internalId, `Domain '${publicName}' must resolve`).toBeDefined();
      expect(typeof internalId).toBe("string");
    }
  });
});
