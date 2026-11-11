// @vitest-environment jsdom

import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  TwinProjectionSurface,
  CANONICAL_17_FACETS,
  LEGACY_TAB_TO_CANONICAL_FACET,
} from "@/components/projections/twin-projection-surface";
import { IASidebar } from "@/components/shell/ia-sidebar";
import type { ProjectionRouteResult } from "@/lib/projection-route-loader";
import { getTwinFacetLink } from "./twin-facet-link";

// Mock next/navigation
const navState = {
  pathname: "/workspace/twin",
  searchParams: new URLSearchParams(),
};

vi.mock("next/navigation", () => ({
  usePathname: () => navState.pathname,
  useSearchParams: () => navState.searchParams,
  useRouter: () => ({
    push: vi.fn(),
    replace: vi.fn(),
    prefetch: vi.fn(),
    back: vi.fn(),
  }),
}));

// Verified administrator with a Sales work profile for all-facet accessibility checks
vi.mock("@/lib/hooks/use-authenticated-user", () => ({
  useAuthenticatedUser: () => ({
    user: {
      userId: "usr-test-1",
      email: "rep@spineworkspace.com",
      name: "Test Specialist",
      tenantId: "tenant-spine-1",
      membershipRole: "admin", // All-facet accessibility fixture; work role is not membership authority.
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
  authorityKey: "auth-test-key",
  profile: {
    status: "configured",
    projectionId: "sales",
    dimensions: {
      tenantId: "tenant-spine-1",
      workspaceId: "ws-spine-1",
      principalId: "usr-test-1",
      hostname: "app.spineworkspace.com",
      roleIds: ["sales-rep"],
      departmentIds: ["sales"],
      industryId: null,
      activeEntityId: null,
      activeWorkId: null,
      policySnapshotId: "pol-snap-1",
    },
    navigation: { common: [], work: [], ecosystem: [], platform: [] },
    selectedView: { id: "sales-view", label: "Sales", path: "sales", kind: "board" },
    fieldVisibility: [],
    contextLimits: { maxEntities: 10, maxRelationships: 10, relationshipDepth: 1, maxFields: 10 },
    derivedAttributes: {},
    policyHash: "hash-pol-1",
    composedAt: "2026-10-26T00:00:00.000Z",
  },
  view: { id: "sales-view", label: "Sales", path: "sales", kind: "board" },
  payload: {
    workbench: {
      department: "sales",
      composed_at: "2026-10-26T00:00:00.000Z",
      entities: {
        goal: [
          {
            id: "goal-test-1",
            name: "Enterprise Revenue Acceleration",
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
        active_capabilities: [
          {
            id: "cap-model-1",
            name: "Claude 3.7 Sonnet Frontier",
            category: "ai-model",
            status: "active",
          },
        ],
        governance_summary: [],
      },
      readiness: {
        department: "sales",
        overall_score: 98,
        overall_state: "live",
        buckets: [],
        calculated_at: "2026-10-26T00:00:00.000Z",
      },
      provenance: {
        composed_at: "2026-10-26T00:00:00.000Z",
        source_records_count: 12,
        sources: ["spine.account", "sales.deal"],
        authority_boundary: "tenant",
      },
    },
  },
};

describe("Milestone M5 — Verification Polish Suite", () => {
  describe("Accessibility Polish in Sidebar (BlueprintSubNavItem)", () => {
    it("sets aria-current='page' when active is true", () => {
      navState.pathname = "/workspace/twin";
      navState.searchParams = new URLSearchParams("tab=agents");

      render(<IASidebar variant="blueprint" />);
      const activeLink = screen.getByRole("link", { name: "Agents" });
      expect(activeLink.getAttribute("aria-current")).toBe("page");
    });

    it("does not set aria-current when active is false", () => {
      navState.pathname = "/workspace/twin";
      navState.searchParams = new URLSearchParams("tab=agents");

      render(<IASidebar variant="blueprint" />);
      const inactiveLink = screen.getByRole("link", { name: "AI Models" });
      expect(inactiveLink.getAttribute("aria-current")).toBeNull();
    });
  });

  describe("Twin Projection Surface Legacy Tab Query Mapping to 17-Facet Navigation", () => {
    it("maps legacy tab 'active-work' to 'workflows' facet and marks it active in nav bar", () => {
      render(<TwinProjectionSurface result={mockReadyResult} tab="active-work" />);
      const navBar = screen.getByLabelText("My Twin Facet Navigation");
      const workflowsPill = getTwinFacetLink(navBar, "workflows", "sales");

      expect(workflowsPill).not.toBeNull();
      expect(workflowsPill?.getAttribute("aria-current")).toBe("page");
      expect(workflowsPill?.className).toContain("bg-[#EBF7FF]");
      expect(workflowsPill?.className).toContain("border-[#006FE8]");
    });

    it("maps legacy tab 'agent-fleet' to 'agents' facet and marks it active in nav bar", () => {
      render(<TwinProjectionSurface result={mockReadyResult} tab="agent-fleet" />);
      const navBar = screen.getByLabelText("My Twin Facet Navigation");
      const agentsPill = getTwinFacetLink(navBar, "agents", "sales");

      expect(agentsPill).not.toBeNull();
      expect(agentsPill?.getAttribute("aria-current")).toBe("page");
      expect(agentsPill?.className).toContain("bg-[#EBF7FF]");
    });

    it("maps legacy tab 'capabilities-mcp' to 'mcp' facet and marks it active in nav bar", () => {
      render(<TwinProjectionSurface result={mockReadyResult} tab="capabilities-mcp" />);
      const navBar = screen.getByLabelText("My Twin Facet Navigation");
      const mcpPill = getTwinFacetLink(navBar, "mcp", "sales");

      expect(mcpPill).not.toBeNull();
      expect(mcpPill?.getAttribute("aria-current")).toBe("page");
      expect(mcpPill?.className).toContain("bg-[#EBF7FF]");
    });

    it("maps legacy tab 'memory-continuity' to 'continuity' facet and marks it active in nav bar", () => {
      render(<TwinProjectionSurface result={mockReadyResult} tab="memory-continuity" />);
      const navBar = screen.getByLabelText("My Twin Facet Navigation");
      const continuityPill = getTwinFacetLink(navBar, "continuity", "sales");

      expect(continuityPill).not.toBeNull();
      expect(continuityPill?.getAttribute("aria-current")).toBe("page");
      expect(continuityPill?.className).toContain("bg-[#EBF7FF]");
    });

    it("maps legacy tab 'host-estate' to 'knowledge' facet and marks it active in nav bar", () => {
      render(<TwinProjectionSurface result={mockReadyResult} tab="host-estate" />);
      const navBar = screen.getByLabelText("My Twin Facet Navigation");
      const knowledgePill = getTwinFacetLink(navBar, "knowledge", "sales");

      expect(knowledgePill).not.toBeNull();
      expect(knowledgePill?.getAttribute("aria-current")).toBe("page");
      expect(knowledgePill?.className).toContain("bg-[#EBF7FF]");
    });

    it("correctly sets aria-current='page' for direct canonical 17 facets", () => {
      for (const facet of CANONICAL_17_FACETS) {
        const { unmount } = render(<TwinProjectionSurface result={mockReadyResult} tab={facet} />);
        const navBar = screen.getByLabelText("My Twin Facet Navigation");
        const pill = getTwinFacetLink(navBar, facet, "sales");

        expect(pill?.getAttribute("aria-current")).toBe("page");
        unmount();
      }
    });

    it("exports LEGACY_TAB_TO_CANONICAL_FACET with expected mappings", () => {
      expect(LEGACY_TAB_TO_CANONICAL_FACET["active-work"]).toBe("workflows");
      expect(LEGACY_TAB_TO_CANONICAL_FACET["agent-fleet"]).toBe("agents");
      expect(LEGACY_TAB_TO_CANONICAL_FACET["capabilities-mcp"]).toBe("mcp");
      expect(LEGACY_TAB_TO_CANONICAL_FACET["memory-continuity"]).toBe("continuity");
      expect(LEGACY_TAB_TO_CANONICAL_FACET["host-estate"]).toBe("knowledge");
    });
  });
});
