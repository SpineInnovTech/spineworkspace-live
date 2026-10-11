// @vitest-environment jsdom

import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import type { ProjectionRouteResult } from "@/lib/projection-route-loader";

import { renderWorkViewPage as WorkViewPage } from "@/lib/workbench/work-view-page";

vi.mock("next/navigation", () => ({
  redirect: (url: string) => {
    throw new Error(`NEXT_REDIRECT:${url}`);
  },
  usePathname: () => "/workspace/work/deals",
  useSearchParams: () => new URLSearchParams(),
  useRouter: () => ({
    push: vi.fn(),
    replace: vi.fn(),
    back: vi.fn(),
    forward: vi.fn(),
    refresh: vi.fn(),
    prefetch: vi.fn(),
  }),
  useParams: () => ({ view: ["deals"] }),
}));

vi.mock("@/components/projections/work-region-slots", () => ({
  WorkRegionSlots: () => <div data-testid="work-region">Work region rendered</div>,
}));

describe("server-resolved Work route", () => {
  afterEach(cleanup);

  it("awaits the server loader and renders an honest not-found state", async () => {
    const requestHeaders = new Headers({ host: "sales.spineworkspace.com" });
    const loadRoute = vi.fn(async () => ({
      status: "not_found" as const,
      message: "The selected server Work view was not found.",
    }));

    const page = await WorkViewPage({
      params: Promise.resolve({ view: ["unknown-work-view"] }),
      requestHeaders,
      loadRoute,
    });
    render(page);

    expect(screen.getByRole("status", { name: "View not found" })).toBeTruthy();
    expect(screen.getByText("The selected server Work view was not found.")).toBeTruthy();
    expect(loadRoute).toHaveBeenCalledWith({
      viewPath: "unknown-work-view",
      requestHeaders,
    });
  });

  it("surfaces a tenant/role denial when the server loader returns forbidden", async () => {
    const requestHeaders = new Headers({ host: "sales.spineworkspace.com" });
    const loadRoute = vi.fn(async () => ({
      status: "forbidden" as const,
      message: "The server projection profile is not permitted.",
    }));

    const page = await WorkViewPage({
      params: Promise.resolve({ view: ["deals"] }),
      requestHeaders,
      loadRoute,
    });
    render(page);

    expect(screen.getByRole("status", { name: "Access denied" })).toBeTruthy();
    expect(screen.getByText("The server projection profile is not permitted.")).toBeTruthy();
    expect(loadRoute).toHaveBeenCalledWith({
      viewPath: "deals",
      requestHeaders,
    });
  });

  it("renders the authorized projection region when the server loader returns ready", async () => {
    const requestHeaders = new Headers({ host: "sales.spineworkspace.com" });
    const readyResult: ProjectionRouteResult = {
      status: "ready",
      authorityKey: "tenant:workspace:principal:sales:deals:deals:table:deal:policy",
      profile: {
        status: "configured",
        projectionId: "sales",
        dimensions: {
          tenantId: "tenant-1",
          workspaceId: "ws-1",
          principalId: "principal-1",
          hostname: "sales.spineworkspace.com",
          roleIds: ["sales-agent"],
          departmentIds: ["sales"],
          industryId: null,
          activeEntityId: null,
          activeWorkId: null,
          policySnapshotId: "policy-1",
        },
        navigation: { common: [], work: [], ecosystem: [], platform: [] },
        selectedView: {
          id: "deals",
          label: "Deals",
          path: "deals",
          kind: "table",
          entity: "deal",
          description: "Deals",
        },
        fieldVisibility: [],
        contextLimits: {
          maxEntities: 10,
          maxRelationships: 10,
          relationshipDepth: 1,
          maxFields: 20,
          maxContextBytes: 131_072,
        },
        capabilities: [],
        skills: [],
        agents: [],
        workflows: [],
        pipelines: [],
        interactionPolicy: {
          placement: "contextual",
          globalSticky: false,
          twinState: "silent",
          controls: [],
        },
      } as never,
      view: {
        id: "deals",
        label: "Deals",
        path: "deals",
        kind: "table",
        entity: "deal",
        description: "Deals",
      } as never,
      payload: {
        workbench: {
          workspace_id: "ws-1",
          tenant_id: "tenant-1",
          projection_id: "sales",
          department: "sales",
          domain: "SALES",
          profile: {},
          entities: {},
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
            domain: "SALES",
            entities: [],
            relationships: [],
            signals: [],
            memory: [],
            knowledge: { topic_summaries: [], learnings: [], recent_conversations: [], embeddings_available: false },
            recent_proposals: [],
            active_capabilities: [],
            governance_summary: [],
          },
          readiness: {
            department: "sales",
            overall_score: 0,
            overall_state: "off",
            buckets: [],
            calculated_at: "2026-10-03T00:00:00.000Z",
          },
          provenance: {
            spine_read_at: "2026-10-03T00:00:00.000Z",
            knowledge_read_at: "2026-10-03T00:00:00.000Z",
            signals_read_at: "2026-10-03T00:00:00.000Z",
            composed_at: "2026-10-03T00:00:00.000Z",
            projection_version: "1",
            source_tenants: ["tenant-1"],
            entity_counts: {},
            signal_counts: {},
            knowledge_topics: 0,
            compose_duration_ms: 1,
            cache_hits: [],
            cache_misses: [],
          },
          composed_at: "2026-10-03T00:00:00.000Z",
          composed_by: "projection-engine",
          projection_version: "1",
        },
        metadata: {
          spine_read_at: "2026-10-03T00:00:00.000Z",
          knowledge_read_at: "2026-10-03T00:00:00.000Z",
          signals_read_at: "2026-10-03T00:00:00.000Z",
          composed_at: "2026-10-03T00:00:00.000Z",
          projection_version: "1",
          source_tenants: ["tenant-1"],
          entity_counts: {},
          signal_counts: {},
          knowledge_topics: 0,
          compose_duration_ms: 1,
          cache_hits: [],
          cache_misses: [],
        },
      } as never,
      activeContext: null,
      activeContextState: "not_requested",
    };
    const loadRoute = vi.fn(async () => readyResult);

    const page = await WorkViewPage({
      params: Promise.resolve({ view: ["deals"] }),
      requestHeaders,
      loadRoute,
    });
    render(page);

    expect(screen.getByTestId("work-region")).toBeTruthy();
    expect(screen.queryByRole("status", { name: "Access denied" })).toBeNull();
    expect(loadRoute).toHaveBeenCalledWith({
      viewPath: "deals",
      requestHeaders,
    });
  });
});
