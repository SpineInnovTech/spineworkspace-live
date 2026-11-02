// @vitest-environment jsdom

import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  TwinProjectionSurface,
  CANONICAL_17_FACETS,
  LEGACY_TABS,
  FACET_LABELS,
  type CanonicalFacet,
} from "@/components/projections/twin-projection-surface";
import type { ProjectionRouteResult } from "@/lib/projection-route-loader";
import { getTwinFacetLink } from "./twin-facet-link";
import { IASidebar } from "@/components/shell/ia-sidebar";

// ─── HOISTED STATE FOR ROUTING MOCKS ──────────────────────────────────────────

const navState = vi.hoisted(() => ({
  pathname: "/workspace/twin",
  searchParams: new URLSearchParams(),
  resolved: true,
  membershipRole: "owner",
  accessibleDomains: [] as string[],
}));

vi.mock("next/navigation", () => ({
  usePathname: () => navState.pathname,
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), refresh: vi.fn() }),
  useSearchParams: () => navState.searchParams,
}));

vi.mock("@/lib/spineworkspace/auth", () => ({
  endSession: vi.fn().mockResolvedValue(undefined),
}));

vi.mock("@/lib/auth/navigate-to-sign-in", () => ({
  navigateToSignIn: vi.fn(),
}));

vi.mock("@/lib/hooks/use-authenticated-user", () => ({
  useAuthenticatedUser: () => ({
    user: {
      userId: "usr-adversarial-1",
      email: "challenger@spineworkspace.com",
      name: "Empirical Challenger",
      tenantId: "tenant-spine-live",
      roles: ["sales-rep"],
      membershipRole: navState.membershipRole,
      accessibleDomains: navState.accessibleDomains,
      workProfile: {
        role: "sales-rep",
        department: "sales",
      },
    },
    status: "authenticated",
    clearIdentity: vi.fn(),
    refreshIdentity: vi.fn(),
  }),
}));

vi.mock("@/components/providers/department-provider", () => ({
  useDepartment: () => ({
    slug: "sales",
    department: { slug: "sales", name: "Sales", color: "blue" },
    isDepartmentResolved: navState.resolved,
    profile: {
      projectionId: "sales",
      navigation: {
        common: [],
        work: [{ id: "overview", label: "Sales 360", path: "dashboard" }],
        ecosystem: [],
        platform: [],
      },
    },
  }),
}));

// Mock fetch for model-gateway and MCP tools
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
  navState.pathname = "/workspace/twin";
  navState.searchParams = new URLSearchParams();
  navState.resolved = true;
  navState.membershipRole = "owner";
  navState.accessibleDomains = [];
});

const mockReadyResult: Extract<ProjectionRouteResult, { status: "ready" }> = {
  status: "ready",
  authorityKey: "auth-test-key",
  profile: {
    status: "configured",
    projectionId: "sales",
    dimensions: {
      tenantId: "tenant-spine-live",
      workspaceId: "ws-spine-live",
      principalId: "usr-adversarial-1",
      hostname: "app.spineworkspace.com",
      roleIds: ["sales-rep"],
      departmentIds: ["sales"],
      industryId: null,
      activeEntityId: null,
      activeWorkId: null,
      policySnapshotId: "pol-snap-live",
    },
    navigation: { common: [], work: [], ecosystem: [], platform: [] },
    selectedView: { id: "sales-view", label: "Sales", path: "sales", kind: "board" },
    fieldVisibility: [],
    contextLimits: { maxEntities: 10, maxRelationships: 10, relationshipDepth: 1, maxFields: 10 },
    derivedAttributes: {},
    policyHash: "hash-pol-live",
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
            id: "goal-live-1",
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
        projection_version: "canonical-v1",
        compose_duration_ms: 4.2,
      },
    },
  },
};

// ─── ADVERSARIAL CHALLENGER SUITE ─────────────────────────────────────────────

describe("Milestone M4 Challenger Suite — Adversarial Twin Facet Surface & Navigation", () => {
  // ─── 1. ALL 17 FACETS PANEL INTEGRITY & ACTIVE TAB STATE ────────────────────

  describe("1. 17 Facet Panel Distinct Rendering & Active State", () => {
    const expectedSectionTestIds: Partial<Record<CanonicalFacet, string>> = {
      "ai-models": "twin-ai-models-section",
      knowledge: "twin-knowledge-section",
      connected: "twin-connected-section",
      workflows: "twin-active-work-section",
      automation: "twin-automation-section",
      memory: "twin-memory-section",
      capability: "twin-capability-section",
      governance: "twin-governance-section",
      "api-keys": "twin-api-keys-section",
      skills: "twin-skills-section",
      plugins: "twin-plugins-section",
      proposals: "twin-proposals-section",
      executions: "twin-executions-section",
      handoff: "twin-handoff-section",
    };

    for (const facet of CANONICAL_17_FACETS) {
      it(`renders distinct panel for facet: "${facet}" with ice-blue active state`, () => {
        const { unmount } = render(<TwinProjectionSurface result={mockReadyResult} tab={facet} />);

        // 1. Container data-tab reflection
        const surface = screen.getByTestId("twin-projection-surface");
        expect(surface.getAttribute("data-tab")).toBe(facet);

        // 2. Facet label in header
        expect(screen.getAllByText(FACET_LABELS[facet]).length).toBeGreaterThanOrEqual(1);

        // 3. Navigation bar active indicator
        const nav = screen.getByLabelText("My Twin Facet Navigation");
        const activeLink = getTwinFacetLink(nav, facet, "sales");
        expect(activeLink).not.toBeNull();
        expect(activeLink?.getAttribute("aria-current")).toBe("page");
        expect(activeLink?.className).toContain("border-[var(--iw-primary)]");
        expect(activeLink?.className).toContain("bg-[var(--iw-primary-soft)]");

        // 4. Inactive tab links must NOT have aria-current
        for (const other of CANONICAL_17_FACETS) {
          if (other === facet) continue;
          const otherLink = getTwinFacetLink(nav, other, "sales");
          expect(otherLink?.getAttribute("aria-current")).toBeNull();
        }

        // 5. Specific test-id verification if applicable
        const expectedTestId = expectedSectionTestIds[facet];
        if (expectedTestId) {
          expect(screen.getByTestId(expectedTestId)).toBeDefined();
        }

        unmount();
      });
    }

    it("verifies interactive elements in complex facet panels", () => {
      // Agents tab has deploy agent button
      const { unmount: u1 } = render(<TwinProjectionSurface result={mockReadyResult} tab="agents" />);
      expect(screen.getByTestId("deploy-agent-btn")).toBeDefined();
      u1();

      // MCP tab has search input and copy button
      const { unmount: u2 } = render(<TwinProjectionSurface result={mockReadyResult} tab="mcp" />);
      expect(screen.getByTestId("tool-search-input")).toBeDefined();
      expect(screen.getByTestId("copy-config-btn")).toBeDefined();
      u2();

      // Continuity tab renders vector metrics
      const { unmount: u3 } = render(<TwinProjectionSurface result={mockReadyResult} tab="continuity" />);
      expect(screen.getByText("Indexed Vectors")).toBeDefined();
      expect(screen.getByText("Recall Latency")).toBeDefined();
      u3();

      // Governance tab renders approval queue surface
      const { unmount: u4 } = render(<TwinProjectionSurface result={mockReadyResult} tab="governance" />);
      expect(screen.getByTestId("queue-clear-state")).toBeDefined();
      u4();
    });
  });

  // ─── 2. RAPID TAB SWITCHING & BOUNDARY TAB TRANSITIONS ───────────────────────

  describe("2. Rapid Tab Switching & Boundary Tab Transitions", () => {
    it("handles 34 sequential round-trip tab transitions without crashing or leaking state", () => {
      const { rerender } = render(<TwinProjectionSurface result={mockReadyResult} tab="agents" />);

      // Forward sweep through all 17 facets
      for (const facet of CANONICAL_17_FACETS) {
        rerender(<TwinProjectionSurface result={mockReadyResult} tab={facet} />);
        const surface = screen.getByTestId("twin-projection-surface");
        expect(surface.getAttribute("data-tab")).toBe(facet);
      }

      // Reverse sweep through all 17 facets
      for (const facet of [...CANONICAL_17_FACETS].reverse()) {
        rerender(<TwinProjectionSurface result={mockReadyResult} tab={facet} />);
        const surface = screen.getByTestId("twin-projection-surface");
        expect(surface.getAttribute("data-tab")).toBe(facet);
      }
    });

    it("survives rapid toggling between heavy stateful tabs (mcp <-> continuity <-> agents <-> workflows)", () => {
      const heavyTabs: CanonicalFacet[] = ["mcp", "continuity", "agents", "workflows"];
      const { rerender } = render(<TwinProjectionSurface result={mockReadyResult} tab="mcp" />);

      for (let i = 0; i < 20; i++) {
        const nextTab = heavyTabs[i % heavyTabs.length];
        rerender(<TwinProjectionSurface result={mockReadyResult} tab={nextTab} />);
        const surface = screen.getByTestId("twin-projection-surface");
        expect(surface.getAttribute("data-tab")).toBe(nextTab);
      }
    });
  });

  // ─── 3. LEGACY TAB ALIASES & HOSTILE TAB INPUTS ──────────────────────────────

  describe("3. Legacy Tab Aliases & Hostile Tab Fallbacks", () => {
    const legacyTabPanelChecks: Array<{
      tab: (typeof LEGACY_TABS)[number];
      expectedMatcher: (surface: HTMLElement) => boolean;
    }> = [
      {
        tab: "openwebui-chat",
        expectedMatcher: () => screen.getByTestId("twin-chat-view") !== null,
      },
      {
        tab: "active-work",
        expectedMatcher: () => screen.getByTestId("twin-active-work-section") !== null,
      },
      {
        tab: "agent-fleet",
        expectedMatcher: () => screen.getByTestId("deploy-agent-btn") !== null,
      },
      {
        tab: "plans-goals",
        expectedMatcher: () => screen.getByText("Spine Business Goals") !== null,
      },
      {
        tab: "host-estate",
        expectedMatcher: () => screen.getByTestId("twin-knowledge-section") !== null,
      },
      {
        tab: "artifacts-canvas",
        expectedMatcher: () => screen.getByText("Interactive Living Canvas") !== null,
      },
      {
        tab: "memory-continuity",
        expectedMatcher: () => screen.getByText("Indexed Vectors") !== null,
      },
      {
        tab: "capabilities-mcp",
        expectedMatcher: () => screen.getByTestId("mcp-tools-catalog-section") !== null,
      },
    ];

    for (const check of legacyTabPanelChecks) {
      it(`maps legacy tab alias "${check.tab}" to appropriate surface without crashing`, () => {
        const { unmount } = render(
          <TwinProjectionSurface result={mockReadyResult} tab={check.tab} />
        );

        const surface = screen.getByTestId("twin-projection-surface");
        expect(surface.getAttribute("data-tab")).toBe(check.tab);
        expect(check.expectedMatcher(surface)).toBe(true);

        unmount();
      });
    }

    const hostileInputs = [
      undefined,
      "",
      " ",
      "null",
      "undefined",
      "NaN",
      "constructor",
      "__proto__",
      "toString",
      "valueOf",
      "<script>alert('xss')</script>",
      "AGENTS",
      "agents; DROP TABLE accounts;",
      "../../etc/passwd",
      "workflows/nested",
      "active_work",
    ];

    for (const input of hostileInputs) {
      it(`safely falls back to "agents" for hostile/invalid input: ${JSON.stringify(input)}`, () => {
        const { unmount } = render(
          <TwinProjectionSurface result={mockReadyResult} tab={input as any} />
        );

        const surface = screen.getByTestId("twin-projection-surface");
        expect(surface.getAttribute("data-tab")).toBe("agents");
        expect(screen.getByText("Domain Specialist Agents & Twin Swarm")).toBeDefined();

        unmount();
      });
    }
  });

  // ─── 4. ZERO MOCK DATA & SYNTHETIC PURITY INVARIANT ──────────────────────────

  describe("4. Zero Mock Data & Synthetic Purity Audit", () => {
    const emptyResult: Extract<ProjectionRouteResult, { status: "ready" }> = {
      ...mockReadyResult,
      payload: {
        workbench: {
          ...mockReadyResult.payload.workbench,
          entities: {},
          twinContext: {
            ...mockReadyResult.payload.workbench.twinContext,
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
        },
      },
    };

    it("renders authentic empty states without synthetic demo accounts or fake KPI values", () => {
      const forbiddenStrings = [
        "Acme",
        "Acme Corp",
        "Demo Corp",
        "FakeCorp",
        "Initech",
        "$1,234,567",
        "$2.4M",
        "$500,000",
      ];

      for (const facet of CANONICAL_17_FACETS) {
        const { container, unmount } = render(
          <TwinProjectionSurface result={emptyResult} tab={facet} />
        );

        const text = container.textContent || "";
        for (const forbidden of forbiddenStrings) {
          expect(
            text.includes(forbidden),
            `Facet ${facet} leaked forbidden synthetic token: "${forbidden}"`
          ).toBe(false);
        }

        unmount();
      }
    });

    it("verifies explicit empty state messaging on unpopulated data planes", () => {
      // Memory empty state
      const { unmount: u1 } = render(<TwinProjectionSurface result={emptyResult} tab="memory" />);
      expect(screen.getByText("No memory records staged in current operational window.")).toBeDefined();
      u1();

      // Knowledge empty state
      const { unmount: u2 } = render(<TwinProjectionSurface result={emptyResult} tab="knowledge" />);
      expect(screen.getByText("No topic summaries indexed in Spine knowledge plane.")).toBeDefined();
      u2();

      // Proposals empty state
      const { unmount: u3 } = render(<TwinProjectionSurface result={emptyResult} tab="proposals" />);
      expect(screen.getByText("No pending AI proposals in current operational window.")).toBeDefined();
      u3();

      // Handoff empty state
      const { unmount: u4 } = render(<TwinProjectionSurface result={emptyResult} tab="handoff" />);
      expect(screen.getByText("No active inter-agent handoff envelopes awaiting pickup.")).toBeDefined();
      u4();

      // Plugins empty state
      const { unmount: u5 } = render(<TwinProjectionSurface result={emptyResult} tab="plugins" />);
      expect(screen.getByText("No third-party plugin extensions registered for current workspace boundary.")).toBeDefined();
      u5();
    });
  });

  // ─── 5. SIDEBAR 17-SUBITEM STRUCTURE, ICONS & HIGHLIGHTING ───────────────────

  describe("5. Sidebar Navigation Integrity & 17 My Twin Sub-Items", () => {
    const expectedSidebarItems: Array<{
      id: CanonicalFacet;
      label: string;
      href: string;
      legacyTabs?: string[];
    }> = [
      { id: "agents", label: "Agents", href: "/workspace/twin?tab=agents", legacyTabs: ["agent-fleet"] },
      { id: "ai-models", label: "AI Models", href: "/workspace/twin?tab=ai-models" },
      { id: "knowledge", label: "Knowledge", href: "/workspace/twin?tab=knowledge", legacyTabs: ["host-estate"] },
      { id: "connected", label: "Connected Estate", href: "/workspace/twin?tab=connected" },
      { id: "mcp", label: "MCP Tools", href: "/workspace/twin?tab=mcp", legacyTabs: ["capabilities-mcp"] },
      { id: "workflows", label: "Workflows", href: "/workspace/twin?tab=workflows", legacyTabs: ["active-work"] },
      { id: "automation", label: "Automation", href: "/workspace/twin?tab=automation" },
      { id: "memory", label: "Memory", href: "/workspace/twin?tab=memory" },
      { id: "continuity", label: "Continuity", href: "/workspace/twin?tab=continuity", legacyTabs: ["memory-continuity"] },
      { id: "capability", label: "Capabilities", href: "/workspace/twin?tab=capability" },
      { id: "governance", label: "Governance", href: "/workspace/twin?tab=governance" },
      { id: "api-keys", label: "API Keys", href: "/workspace/twin?tab=api-keys" },
      { id: "skills", label: "Skills", href: "/workspace/twin?tab=skills" },
      { id: "plugins", label: "Plugins", href: "/workspace/twin?tab=plugins" },
      { id: "proposals", label: "Proposals", href: "/workspace/twin?tab=proposals" },
      { id: "executions", label: "Executions", href: "/workspace/twin?tab=executions" },
      { id: "handoff", label: "Handoff", href: "/workspace/twin?tab=handoff" },
    ];

    it("renders all 17 canonical sub-items under My Twin in the fixed sidebar", () => {
      navState.pathname = "/workspace/twin";
      render(<IASidebar variant="blueprint" />);

      for (const item of expectedSidebarItems) {
        const link = screen.getByRole("link", { name: item.label });
        expect(link).toBeDefined();
        expect(link.getAttribute("href")).toBe(item.href);
      }
    });

    it("accurately applies active highlight styling to sub-item based on searchParams.get('tab')", () => {
      for (const item of expectedSidebarItems) {
        navState.pathname = "/workspace/twin";
        navState.searchParams = new URLSearchParams(`tab=${item.id}`);

        const { unmount } = render(<IASidebar variant="blueprint" />);
        const activeLink = screen.getByRole("link", { name: item.label });

        // Active subnav item has bg-white/10 and text-white classes
        expect(activeLink.className).toContain("bg-white/10");
        expect(activeLink.className).toContain("text-white");

        // Other subnav items must NOT have bg-white/10 and must have text-[#9eb0c4]
        for (const other of expectedSidebarItems) {
          if (other.id === item.id) continue;
          const otherLink = screen.getByRole("link", { name: other.label });
          expect(otherLink.className).not.toContain("bg-white/10");
          expect(otherLink.className).toContain("text-[#9eb0c4]");
        }

        unmount();
      }
    }, 60000);

    it("accurately applies active highlight styling when a supported legacy tab alias is passed", () => {
      const legacyChecks: Array<{ legacyTab: string; expectedActiveLabel: string }> = [
        { legacyTab: "agent-fleet", expectedActiveLabel: "Agents" },
        { legacyTab: "host-estate", expectedActiveLabel: "Knowledge" },
        { legacyTab: "capabilities-mcp", expectedActiveLabel: "MCP Tools" },
        { legacyTab: "active-work", expectedActiveLabel: "Workflows" },
        { legacyTab: "memory-continuity", expectedActiveLabel: "Continuity" },
      ];

      for (const check of legacyChecks) {
        navState.pathname = "/workspace/twin";
        navState.searchParams = new URLSearchParams(`tab=${check.legacyTab}`);

        const { unmount } = render(<IASidebar variant="blueprint" />);
        const activeLink = screen.getByRole("link", { name: check.expectedActiveLabel });

        expect(
          activeLink.className.includes("bg-white/10"),
          `Legacy tab "${check.legacyTab}" should activate "${check.expectedActiveLabel}"`
        ).toBe(true);

        unmount();
      }
    });

    it("defaults to activating 'Agents' styling when /workspace/twin has no tab query parameter", () => {
      navState.pathname = "/workspace/twin";
      navState.searchParams = new URLSearchParams();

      render(<IASidebar variant="blueprint" />);
      const agentsLink = screen.getByRole("link", { name: "Agents" });
      expect(agentsLink.className).toContain("bg-white/10");
      expect(agentsLink.className).toContain("text-white");
    });

    it("ensures BlueprintSubNavItem propagates aria-current='page' to active sub-links", () => {
      navState.pathname = "/workspace/twin";
      navState.searchParams = new URLSearchParams("tab=agents");

      render(<IASidebar variant="blueprint" />);
      const agentsLink = screen.getByRole("link", { name: "Agents" });

      // Verified accessibility landmark compliance: BlueprintSubNavItem in ia-sidebar.tsx
      // sets aria-current={active ? "page" : undefined} on active sub-links.
      expect(agentsLink.getAttribute("aria-current")).toBe("page");
    });
  });
});
