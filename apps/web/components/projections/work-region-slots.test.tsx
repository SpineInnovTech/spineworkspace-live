// @vitest-environment jsdom
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { ResolvedProjectionProfile, ResolvedWorkView } from "@spineworkspace/workbench-config";

import { WorkRegionSlots } from "./work-region-slots";

const apiFetch = vi.fn();

vi.mock("@/components/projections/domain-view-shell", () => ({
  DomainViewShell: () => <div data-testid="domain-view-shell">Views body</div>,
}));
vi.mock("@/components/l1/domain-view-runtime-registry", () => ({
  getRuntimeDomainView: (domainId: string, viewId: string) =>
    domainId === "content" && viewId === "articles"
      ? () => <div data-testid="mock-l1-articles">L1 Articles</div>
      : undefined,
}));
vi.mock("@/components/canvas/interactive-canvas-surface", () => ({
  InteractiveCanvasSurface: () => <div data-testid="canvas-surface" />,
}));
vi.mock("@/lib/projection-registry/registry", () => ({
  getProjectionOrNull: (id: string) =>
    id === "sales"
      ? {
          id: "sales",
          views: [
            {
              id: "pipeline",
              path: "pipeline",
              label: "Pipeline",
              canvas: [{ id: "board", type: "table", title: "Deal board" }],
            },
          ],
        }
      : null,
}));
vi.mock("@/lib/api-client", () => ({
  ApiError: class ApiError extends Error {
    status: number;
    constructor(message: string, status = 500) {
      super(message);
      this.status = status;
    }
  },
  apiFetch: (...args: unknown[]) => apiFetch(...args),
}));

afterEach(() => {
  cleanup();
  apiFetch.mockReset();
});

const view: ResolvedWorkView = {
  id: "pipeline",
  label: "Pipeline",
  path: "pipeline",
  kind: "board",
  entity: "deal",
  description: "Pipeline",
};

function baseProfile(): ResolvedProjectionProfile {
  return {
    status: "configured",
    projectionId: "sales",
    selectedView: view,
    dimensions: {
      tenantId: "t1",
      workspaceId: "w1",
      principalId: "p1",
      hostname: "sales.spineworkspace.com",
      roleIds: ["sales"],
      departmentIds: ["sales"],
      industryId: null,
      activeEntityId: null,
      activeWorkId: null,
      policySnapshotId: "pol-1",
    },
    navigation: { common: [], work: [], ecosystem: [], platform: [] },
    fieldVisibility: [],
    contextLimits: {
      maxEntities: 100,
      maxRelationships: 500,
      relationshipDepth: 2,
      maxFields: 50,
      maxContextBytes: 131_072,
    },
    capabilities: [],
    skills: [],
    agents: [],
    workflows: [],
    pipelines: [],
    interactionPolicy: {
      twinState: "silent",
      placement: "contextual",
      globalSticky: false,
      controls: [],
    },
  };
}

const payload = {
  workbench: {
    entities: {},
    relationships: [],
    timeline: [],
    signals: [],
    capabilities: [],
    governance: [],
    actions: [],
    twinContext: { recent_proposals: [] },
  },
} as any;

describe("WorkRegionSlots", () => {
  it("always exposes Views / Canvas / Memory as first-class Work slots", async () => {
    const user = userEvent.setup();
    const profile = baseProfile();
    profile.projectionId = "content";
    render(
      <WorkRegionSlots
        authorityKey="k1"
        profile={profile}
        view={{ ...view, id: "dashboard", path: "dashboard" }}
        authorizedPayload={payload}
        activeContext={null}
        activeContextState="not_requested"
      />
    );
    expect(screen.getByRole("navigation", { name: "Work region slots" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Views" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Canvas" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Memory" })).toBeTruthy();
    expect(screen.getByTestId("domain-view-shell")).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "Memory" }));
    expect(screen.getByRole("region", { name: "Memory" })).toBeTruthy();
    expect(screen.getByText("Org memory")).toBeTruthy();
    expect(screen.getByText("User memory")).toBeTruthy();
    expect(screen.getByText("Work continuity")).toBeTruthy();
    expect(screen.getByText("Active Work")).toBeTruthy();
    expect(screen.getByText("Active context not requested")).toBeTruthy();
    expect(
      screen.getByRole("link", { name: "Open Memory & Continuity" }).getAttribute("href")
    ).toBe("/platform/memory-continuity");
    expect(screen.getByRole("link", { name: "Open notes" }).getAttribute("href")).toBe(
      "/workspace/personal/notes"
    );
  });

  it("surfaces compose memory excerpts and active Work ids in Memory", async () => {
    const user = userEvent.setup();
    const profile = baseProfile();
    profile.dimensions.activeWorkId = "work-42";
    profile.dimensions.activeEntityId = "acct-9";
    const richPayload = {
      ...payload,
      workbench: {
        ...payload.workbench,
        memory: [
          {
            id: "m1",
            summary: "Keep pipeline forecast under governed propose",
            observedAt: "2026-10-03T12:00:00.000Z",
          },
        ],
      },
    };
    render(
      <WorkRegionSlots
        authorityKey="k-mem"
        profile={profile}
        view={view}
        authorizedPayload={richPayload}
        activeContext={null}
        activeContextState="not_requested"
      />
    );
    await user.click(screen.getByRole("button", { name: "Memory" }));
    expect(screen.getByText("Keep pipeline forecast under governed propose")).toBeTruthy();
    expect(screen.getByText("work-42")).toBeTruthy();
    expect(screen.getByText("acct-9")).toBeTruthy();
  });

  it("prefers registered L1 domain views over DomainViewShell", () => {
    const profile = baseProfile();
    profile.projectionId = "content";
    render(
      <WorkRegionSlots
        authorityKey="k1"
        profile={profile}
        view={{ ...view, id: "articles", path: "articles", label: "Articles" }}
        authorizedPayload={payload}
        activeContext={null}
        activeContextState="not_requested"
      />
    );
    expect(screen.getByTestId("l1-domain-view")).toBeTruthy();
    expect(screen.getByTestId("mock-l1-articles")).toBeTruthy();
    expect(screen.getByText("L1 Articles")).toBeTruthy();
    expect(screen.queryByTestId("domain-view-shell")).toBeNull();
  });

  it("shows agentic slots when declared and switches content", async () => {
    const user = userEvent.setup();
    const profile = baseProfile();
    profile.skills = [
      {
        id: "forecast",
        label: "Forecast",
        description: "Pipeline forecast skill",
        capabilityRef: "sales.forecast",
        execution: { kind: "descriptor" },
      },
    ];
    profile.interactionPolicy = {
      twinState: "silent",
      placement: "contextual",
      globalSticky: false,
      controls: [{ id: "ask-twin", label: "Ask your Twin" }],
    };

    render(
      <WorkRegionSlots
        authorityKey="k1"
        profile={profile}
        view={view}
        authorizedPayload={payload}
        activeContext={null}
        activeContextState="not_requested"
      />
    );

    expect(screen.getByRole("navigation", { name: "Work region slots" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Canvas" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Memory" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Skills" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Twin OODA" })).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Agents" })).toBeNull();

    await user.click(screen.getByRole("button", { name: "Skills" }));
    expect(screen.getByRole("region", { name: "Skills" })).toBeTruthy();
    expect(screen.getByText("Forecast")).toBeTruthy();

    apiFetch.mockResolvedValueOnce({ status: "pending_approval" });
    await user.click(screen.getByRole("button", { name: "Propose execution" }));
    await waitFor(() => {
      expect(apiFetch).toHaveBeenCalledWith(
        "/api/v1/workbench/capabilities/sales.forecast/invoke",
        expect.objectContaining({ method: "POST" })
      );
      expect(screen.getByText("Forecast proposed — pending approval")).toBeTruthy();
    });

    await user.click(screen.getByRole("button", { name: "Twin OODA" }));
    expect(screen.getByRole("region", { name: "Twin OODA" })).toBeTruthy();
    expect(screen.getByText("Ask your Twin")).toBeTruthy();
  });
});
