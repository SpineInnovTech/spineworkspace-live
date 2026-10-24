// @vitest-environment jsdom

import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { TwinProjectionSurface } from "./twin-projection-surface";
import type { ProjectionRouteResult } from "@/lib/projection-route-loader";

// Mock user with sales-rep role
vi.mock("@/lib/hooks/use-authenticated-user", () => ({
  useAuthenticatedUser: () => ({
    user: {
      userId: "usr-1",
      email: "rep@example.com",
      name: "Sales Rep",
      tenantId: "tenant-1",
      roles: ["sales-rep"],
      workProfile: {
        role: "sales-rep",
        department: "sales",
      },
    },
    status: "authenticated",
  }),
}));

vi.mock("@/components/providers/department-provider", () => ({
  useDepartment: () => ({
    slug: "sales",
    department: { slug: "sales", name: "Sales", color: "blue" },
  }),
}));

beforeEach(() => {
  global.fetch = vi.fn().mockImplementation((url: string) => {
    if (String(url).includes("/api/ai/models")) {
      return Promise.resolve({
        ok: true,
        json: () =>
          Promise.resolve({
            models: [
              {
                route_id: "anthropic:claude-3-7-sonnet",
                model_id: "claude-3-7-sonnet",
                provider_id: "anthropic",
                tier_class: "frontier",
                capabilities: ["chat"],
              },
            ],
          }),
      });
    }
    return Promise.resolve({
      ok: true,
      json: () => Promise.resolve({}),
    });
  });
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

const mockReadyResult: Extract<ProjectionRouteResult, { status: "ready" }> = {
  status: "ready",
  authorityKey: "auth-sales-1",
  profile: {
    status: "configured",
    projectionId: "sales",
    dimensions: {
      tenantId: "tenant-1",
      workspaceId: "ws-1",
      principalId: "usr-1",
      hostname: "sales.spineworkspace.com",
      roleIds: ["sales-rep"],
      departmentIds: ["sales"],
      industryId: null,
      activeEntityId: null,
      activeWorkId: null,
      policySnapshotId: "pol-1",
    },
    navigation: { common: [], work: [], ecosystem: [], platform: [] },
    selectedView: { id: "sales-view", label: "Sales", path: "sales", kind: "board" },
    fieldVisibility: [],
    contextLimits: { maxEntities: 10, maxRelationships: 10, relationshipDepth: 1, maxFields: 10 },
    derivedAttributes: {},
    policyHash: "hash-1",
    composedAt: "2026-10-20T00:00:00.000Z",
  },
  view: { id: "sales-view", label: "Sales", path: "sales", kind: "board" },
  payload: {
    workbench: {
      department: "sales",
      composed_at: "2026-10-20T00:00:00.000Z",
      entities: {
        goal: [
          {
            id: "goal-1",
            name: "Close Enterprise Deals",
            entity_type: "goal",
            status: "active",
          },
        ],
      },
      twinContext: {
        department: "sales",
        domain: "sales",
        entities: [],
        relationships: [],
        signals: [],
        memory: [],
        knowledge: {
          recent_conversations: [],
          topic_summaries: [],
        },
        recent_proposals: [],
        active_capabilities: [],
        governance_summary: [],
      },
      readiness: {
        department: "sales",
        overall_score: 95,
        overall_state: "live",
        buckets: [],
        calculated_at: "2026-10-20T00:00:00.000Z",
      },
      provenance: {
        composed_at: "2026-10-20T00:00:00.000Z",
        source_records_count: 5,
        sources: ["spine.account", "sales.deal"],
        authority_boundary: "tenant",
      },
    },
  },
};

describe("TwinProjectionSurface", () => {
  it("maps the CSM Twin from the authorized projection, even when client context still says Sales", () => {
    const result = structuredClone(mockReadyResult);
    result.profile.projectionId = "account-success";
    result.profile.dimensions.roleIds = ["member", "cs-manager"];
    result.payload.workbench.department = "account-success";
    render(<TwinProjectionSurface result={result} tab="agent-fleet" />);
    expect(screen.getAllByText("Role: cs-manager").length).toBeGreaterThan(0);
    expect(screen.getByText("CSM Twin · Agents")).toBeDefined();
    expect(screen.queryByText("Role: sales-rep")).toBeNull();
    expect(screen.queryByText("Sales Twin")).toBeNull();
  });
  it("does not invent an active goal when the authorized projection contains none", () => {
    const result = structuredClone(mockReadyResult);
    result.payload.workbench.entities = {};
    render(<TwinProjectionSurface result={result} tab="plans-goals" />);
    expect(screen.queryByTestId("twin-goal-board")).toBeNull();
    expect(screen.getByText("No goals yet.")).toBeDefined();
  });

  it("renders operating workbench DAG and approval queue on default active-work tab", () => {
    render(<TwinProjectionSurface result={mockReadyResult} tab="active-work" />);

    expect(screen.getByTestId("twin-projection-surface")).toBeDefined();
    expect(screen.getByTestId("twin-work-surface")).toBeDefined();
    expect(screen.getByTestId("twin-approval-queue-tab")).toBeDefined();
    expect(screen.getByText("My Twin")).toBeDefined();
    expect(screen.getByText("Role: sales-rep")).toBeDefined();
  });

  it("renders role-gated domain agent fleet strictly matching user role", () => {
    render(<TwinProjectionSurface result={mockReadyResult} tab="agent-fleet" />);

    expect(screen.getByTestId("twin-agent-fleet-tab")).toBeDefined();
    expect(screen.getByText(/Role-gated swarm active for sales-rep · sales/i)).toBeDefined();

    // Verify Sales Domain Twin is present
    expect(screen.getAllByText("Sales Twin").length).toBeGreaterThanOrEqual(1);

    // Verify zero cross-department leakage: Customer Success, Founder, Engineering twins must NOT be present
    expect(screen.queryByText("CS Twin")).toBeNull();
    expect(screen.queryByText("Founder Twin")).toBeNull();
    expect(screen.queryByText("Engineering Twin")).toBeNull();
  });

  it("renders OpenWebUI chat surface with multi-model selector", () => {
    render(<TwinProjectionSurface result={mockReadyResult} tab="openwebui-chat" />);

    expect(screen.getByTestId("twin-chat-view")).toBeDefined();
    expect(screen.getByText("Spine Twin AI Counterpart")).toBeDefined();
    expect(screen.getByTestId("twin-intent-composer")).toBeDefined();
  });

  it("renders plans and goals board", () => {
    render(<TwinProjectionSurface result={mockReadyResult} tab="plans-goals" />);

    expect(screen.getByTestId("twin-goal-board")).toBeDefined();
    expect(screen.getAllByText("Close Enterprise Deals").length).toBeGreaterThanOrEqual(1);
  });

  it("renders platform brain on memory-continuity tab", () => {
    render(<TwinProjectionSurface result={mockReadyResult} tab="memory-continuity" />);

    expect(screen.getByTestId("twin-brain-tab")).toBeDefined();
    expect(screen.getByText("Platform Brain")).toBeDefined();
  });

  it("renders platform MCP Hub on capabilities-mcp tab", () => {
    render(<TwinProjectionSurface result={mockReadyResult} tab="capabilities-mcp" />);

    expect(screen.getByTestId("twin-mcp-hub-tab")).toBeDefined();
    expect(screen.getByText("Connect any AI to your Spine")).toBeDefined();
  });

  it("renders all remaining supported tabs without throwing", () => {
    const tabs = [
      "host-estate",
      "artifacts-canvas",
      "ai-models",
      "sessions-projects",
    ] as const;

    for (const tab of tabs) {
      const { unmount } = render(<TwinProjectionSurface result={mockReadyResult} tab={tab} />);
      expect(screen.getByTestId("twin-projection-surface")).toBeDefined();
      unmount();
    }
  });
});
