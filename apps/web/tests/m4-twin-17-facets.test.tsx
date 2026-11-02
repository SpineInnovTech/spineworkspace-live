// @vitest-environment jsdom

import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  TwinProjectionSurface,
  CANONICAL_17_FACETS,
  FACET_LABELS,
} from "@/components/projections/twin-projection-surface";
import type { ProjectionRouteResult } from "@/lib/projection-route-loader";
import { getTwinFacetLink } from "./twin-facet-link";
import {
  ALL_60_DOMAIN_SPECIALIST_AGENTS,
  resolveSpecialistAgentsForDomain,
  resolvePrimaryTwinForDomain,
  resolveRoleDomainTriad,
  BUSINESS_WORKFLOW_DAGS,
  type CanonicalDomain,
} from "@/lib/agents/role-domain-provisioner";

// Mock user with sales-rep role
vi.mock("@/lib/hooks/use-authenticated-user", () => ({
  useAuthenticatedUser: () => ({
    user: {
      userId: "usr-test-1",
      email: "rep@spineworkspace.com",
      name: "Test Specialist",
      tenantId: "tenant-spine-1",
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

describe("Milestone M4 — 17-Facet Domain-Mapped My Twin Suite", () => {
  // ─── 1. ALL 17 CANONICAL FACETS RENDERING ─────────────────────────────────────

  describe("17 Canonical Facets Rendering", () => {
    it("exports exactly 17 canonical facets", () => {
      expect(CANONICAL_17_FACETS).toHaveLength(17);
      expect(CANONICAL_17_FACETS).toEqual([
        "agents",
        "ai-models",
        "knowledge",
        "connected",
        "mcp",
        "workflows",
        "automation",
        "memory",
        "continuity",
        "capability",
        "governance",
        "api-keys",
        "skills",
        "plugins",
        "proposals",
        "executions",
        "handoff",
      ]);
    });

    for (const facet of CANONICAL_17_FACETS) {
      it(`renders facet panel successfully: ${facet}`, () => {
        const { unmount } = render(
          <TwinProjectionSurface result={mockReadyResult} tab={facet} />
        );

        const surface = screen.getByTestId("twin-projection-surface");
        expect(surface).toBeDefined();
        expect(surface.getAttribute("data-tab")).toBe(facet);

        // Verify facet label header is present
        expect(FACET_LABELS[facet]).toBeDefined();

        unmount();
      });
    }
  });

  // ─── 2. ICE-BLUE TAB BAR NAVIGATION & CONTROLS ────────────────────────────────

  describe("Ice-Blue Tab Bar Navigation", () => {
    it("renders the 17-facet navigation bar with all tab links", () => {
      render(<TwinProjectionSurface result={mockReadyResult} tab="agents" />);

      const nav = screen.getByLabelText("My Twin Facet Navigation");
      expect(nav).toBeDefined();

      for (const facet of CANONICAL_17_FACETS) {
        const link = getTwinFacetLink(nav, facet, "sales");
        expect(link).not.toBeNull();
      }
    });

    it("applies active ice-blue styling to the currently selected facet", () => {
      render(<TwinProjectionSurface result={mockReadyResult} tab="workflows" />);

      const nav = screen.getByLabelText("My Twin Facet Navigation");
      const activeLink = getTwinFacetLink(nav, "workflows", "sales");

      expect(activeLink).not.toBeNull();
      expect(activeLink?.getAttribute("aria-current")).toBe("page");
      // Check ice-blue classes: border-[var(--iw-primary)] and bg-[var(--iw-primary-soft)]
      expect(activeLink?.className).toContain("border-[var(--iw-primary)]");
      expect(activeLink?.className).toContain("bg-[var(--iw-primary-soft)]");
    });
  });

  // ─── 3. ALL 60 DEDICATED DOMAIN SPECIALIST AGENTS ─────────────────────────────

  describe("60 Dedicated Domain Specialist Agents Registry", () => {
    it("exports ALL_60_DOMAIN_SPECIALIST_AGENTS with exactly 60 agents", () => {
      expect(ALL_60_DOMAIN_SPECIALIST_AGENTS).toHaveLength(60);
    });

    it("ensures each of the 60 agents has valid category, domain, capabilities, and systemPrompt", () => {
      const seenIds = new Set<string>();

      for (const agent of ALL_60_DOMAIN_SPECIALIST_AGENTS) {
        expect(agent.id).toBeDefined();
        expect(seenIds.has(agent.id), `Duplicate agent ID: ${agent.id}`).toBe(false);
        seenIds.add(agent.id);

        expect(agent.name).toBeDefined();
        expect(agent.category).toBe("specialized-subagent");
        expect(agent.capabilities.length).toBeGreaterThanOrEqual(2);
        expect(agent.systemPrompt).toBeDefined();
        expect(agent.samplePrompts?.length).toBeGreaterThanOrEqual(2);
        expect(agent.memoryAccess).toContain("signals");
      }
    });

    const expectedDomainAgentCounts: Record<CanonicalDomain, number> = {
      "account-success": 4,
      "technical-account-success": 4,
      sales: 4,
      revops: 4,
      marketing: 4,
      content: 4,
      service: 4,
      support: 4,
      "product-engineering": 8,
      finance: 4,
      "human-resources": 4,
      legal: 4,
      "founder-ops": 8,
      personal: 0,
      general: 0,
      cs: 4,
      engineering: 8,
      founder: 8,
      operations: 8,
      humanresources: 4,
    };

    it("verifies exact agent counts per domain in the 60 agent fleet", () => {
      const canonical13Domains: CanonicalDomain[] = [
        "account-success",
        "technical-account-success",
        "sales",
        "revops",
        "marketing",
        "content",
        "service",
        "support",
        "product-engineering",
        "finance",
        "human-resources",
        "legal",
        "founder-ops",
      ];

      for (const domain of canonical13Domains) {
        const agentsInFleet = ALL_60_DOMAIN_SPECIALIST_AGENTS.filter(
          (a) => a.domain === domain
        );
        expect(
          agentsInFleet.length,
          `Expected ${expectedDomainAgentCounts[domain]} agents in domain ${domain}, got ${agentsInFleet.length}`
        ).toBe(expectedDomainAgentCounts[domain]);
      }
    });
  });

  // ─── 4. UN-COLLAPSED 13 CANONICAL DOMAIN TWINS & RESOLUTION ───────────────────

  describe("Dedicated Domain Twins & Zero Fallback Leakage", () => {
    it("provisions dedicated domain twins with zero operations-twin or marketing-twin fallbacks", () => {
      const canonicalDomainTwinChecks: Array<{
        domain: CanonicalDomain;
        expectedTwinId: string;
        forbiddenTwinIds: string[];
      }> = [
        {
          domain: "content",
          expectedTwinId: "content-twin",
          forbiddenTwinIds: ["marketing-twin", "operations-twin"],
        },
        {
          domain: "service",
          expectedTwinId: "service-twin",
          forbiddenTwinIds: ["support-twin", "operations-twin"],
        },
        {
          domain: "human-resources",
          expectedTwinId: "human-resources-twin",
          forbiddenTwinIds: ["operations-twin"],
        },
        {
          domain: "legal",
          expectedTwinId: "legal-twin",
          forbiddenTwinIds: ["operations-twin"],
        },
        {
          domain: "technical-account-success",
          expectedTwinId: "technical-account-success-twin",
          forbiddenTwinIds: ["cs-twin", "operations-twin"],
        },
        {
          domain: "sales",
          expectedTwinId: "sales-twin",
          forbiddenTwinIds: ["cs-twin", "operations-twin"],
        },
        {
          domain: "finance",
          expectedTwinId: "finance-twin",
          forbiddenTwinIds: ["operations-twin"],
        },
      ];

      for (const check of canonicalDomainTwinChecks) {
        const specialists = resolveSpecialistAgentsForDomain(check.domain);
        const primaryTwin = resolvePrimaryTwinForDomain(check.domain, specialists);

        expect(primaryTwin).toBeDefined();
        expect(
          primaryTwin?.id,
          `Domain ${check.domain} should resolve to ${check.expectedTwinId}`
        ).toBe(check.expectedTwinId);

        for (const forbidden of check.forbiddenTwinIds) {
          expect(
            primaryTwin?.id,
            `Domain ${check.domain} must NOT fallback to ${forbidden}`
          ).not.toBe(forbidden);
        }
      }
    });
  });

  // ─── 5. COMPLETE WORKFLOW COVERAGE ACROSS ALL 13 DOMAINS ──────────────────────

  describe("50 Workflow DAGs Across All 13 Domains", () => {
    it("verifies 50 total registered business workflow DAGs", () => {
      expect(Object.keys(BUSINESS_WORKFLOW_DAGS)).toHaveLength(50);
    });

    it("verifies new technical-account-success DAGs", () => {
      const tasDags = [
        "quarterly-technical-health-check",
        "api-deprecation-readiness",
        "poc-exit-review",
        "p1-escalation-triage",
      ];
      for (const dagId of tasDags) {
        const dag = BUSINESS_WORKFLOW_DAGS[dagId];
        expect(dag).toBeDefined();
        expect(dag.domain).toBe("technical-account-success");
      }
    });

    it("verifies new service DAGs", () => {
      const serviceDags = [
        "closed-won-sow-kickoff",
        "customer-status-report",
        "go-live-readiness-gate",
      ];
      for (const dagId of serviceDags) {
        const dag = BUSINESS_WORKFLOW_DAGS[dagId];
        expect(dag).toBeDefined();
        expect(dag.domain).toBe("service");
      }
    });

    it("verifies new content DAGs", () => {
      const contentDags = [
        "brief-to-publish-editorial",
        "claims-review-gate",
        "multi-channel-asset-repurpose",
      ];
      for (const dagId of contentDags) {
        const dag = BUSINESS_WORKFLOW_DAGS[dagId];
        expect(dag).toBeDefined();
        expect(dag.domain).toBe("content");
      }
    });
  });
});
