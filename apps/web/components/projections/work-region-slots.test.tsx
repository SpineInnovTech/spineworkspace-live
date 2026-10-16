// @vitest-environment jsdom
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { ResolvedProjectionProfile, ResolvedWorkView } from "@spineworkspace/workbench-config";

import { WorkRegionSlots } from "./work-region-slots";

const apiFetch = vi.fn();
const routerRefresh = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({ refresh: routerRefresh }),
}));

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
const salesPipelineCanvas = [{ id: "board", type: "table" as const, title: "Deal board" }];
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
    workspace_id: "w1",
    tenant_id: "t1",
    projection_id: "sales",
    profile: baseProfile(),
    entities: {},
    relationships: [],
    timeline: [],
    signals: [],
    capabilities: [],
    governance: [],
    actions: [],
    twinContext: { recent_proposals: [] },
  },
  metadata: { source_tenants: ["t1"] },
} as any;

function payloadFor(profile: ResolvedProjectionProfile, selected: ResolvedWorkView) {
  const aligned = { ...profile, status: "configured" as const, selectedView: selected };
  return {
    ...payload,
    metadata: { source_tenants: [profile.dimensions.tenantId] },
    workbench: {
      ...payload.workbench,
      tenant_id: profile.dimensions.tenantId,
      workspace_id: profile.dimensions.workspaceId,
      projection_id: profile.projectionId,
      profile: aligned,
    },
  };
}

describe("WorkRegionSlots", () => {
  it("always exposes Views / Canvas / Memory as first-class Work slots", async () => {
    const user = userEvent.setup();
    const profile = baseProfile();
    profile.projectionId = "content";
    const selected = { ...view, id: "dashboard", path: "dashboard", label: "Dashboard" };
    profile.selectedView = selected;
    render(
      <WorkRegionSlots
        authorityKey="k1"
        profile={profile}
        view={selected}
        authorizedPayload={payloadFor(profile, selected)}
        activeContext={null}
        activeContextState="not_requested"
      />
    );
    expect(screen.getByRole("navigation", { name: "Work region slots" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Views" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Canvas" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Memory" })).toBeTruthy();
    expect(screen.getByRole("status", { name: "Domain view unavailable" })).toBeTruthy();
    expect(screen.queryByTestId("domain-view-shell")).toBeNull();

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

  it("hydrates Canvas nodes from authorized entities (never demo fabrications)", async () => {
    const user = userEvent.setup();
    const profile = baseProfile();
    profile.projectionId = "sales";
    const entityPayload = {
      ...payload,
      workbench: {
        ...payload.workbench,
        entities: {
          opportunity: [
            {
              id: "opp-1",
              name: "Acme renewal",
              entity_type: "opportunity",
              status: "open",
            },
          ],
        },
      },
    };
    render(
      <WorkRegionSlots
        authorityKey="k-canvas"
        profile={profile}
        view={{ ...view, id: "pipeline", path: "pipeline", entity: "opportunity", label: "Pipeline" }}
        canvasBlocks={salesPipelineCanvas}
        authorizedPayload={entityPayload}
        activeContext={null}
        activeContextState="not_requested"
      />
    );
    await user.click(screen.getByRole("button", { name: "Canvas" }));
    expect(screen.getByTestId("canvas-node-count").textContent).toMatch(/1 authorized/);
    expect(screen.getByTestId("canvas-surface")).toBeTruthy();
  });

  it("shows the Account Success dashboard and canvas together", async () => {
    const user = userEvent.setup();
    const profile = baseProfile();
    profile.projectionId = "account-success";
    profile.dimensions.hostname = "cs.spineworkspace.com";
    profile.capabilities = ["cs.account.read"];
    const selected = { ...view, id: "dashboard", path: "dashboard", label: "Accounts", entity: "account" };
    profile.selectedView = selected;
    const entityPayload = {
      ...payloadFor(profile, selected),
      workbench: {
        ...payloadFor(profile, selected).workbench,
        projection_id: "account-success",
        entities: {
          account: [{ id: "acct-1", name: "Northwind", entity_type: "account", status: "open" }],
        },
        twinContext: {
          recent_proposals: [
            { id: "draft-1", title: "Renewal note", description: "Draft a check-in.", status: "pending" },
          ],
        },
      },
    };
    render(
      <WorkRegionSlots
        authorityKey="k-cs"
        profile={profile}
        view={selected}
        authorizedPayload={entityPayload}
        activeContext={null}
        activeContextState="not_requested"
      />
    );
    expect(screen.getByTestId("account-success-work")).toBeTruthy();
    expect(screen.getByRole("region", { name: "Dashboard" })).toBeTruthy();
    expect(screen.getByRole("region", { name: "Canvas" })).toBeTruthy();
    expect(screen.getByText(/This role can read them\./)).toBeTruthy();
    expect(screen.getByText("Northwind")).toBeTruthy();
    expect(screen.getByLabelText("Page notes")).toBeTruthy();
    expect(screen.getByText("Renewal note")).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Views" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Canvas" })).toBeNull();

    await user.click(screen.getByRole("button", { name: "Memory" }));
    expect(screen.getByRole("region", { name: "Memory" })).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Work" }));
    expect(screen.getByRole("region", { name: "Dashboard" })).toBeTruthy();
  });

  it("prefers registered L1 domain views over DomainViewShell", () => {
    const profile = baseProfile();
    profile.projectionId = "content";
    const selected = { ...view, id: "articles", path: "articles", label: "Articles" };
    profile.selectedView = selected;
    render(
      <WorkRegionSlots
        authorityKey="k1"
        profile={profile}
        view={selected}
        authorizedPayload={payloadFor(profile, selected)}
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

    apiFetch
      .mockResolvedValueOnce({
        status: "pending_approval",
        plan: { id: "wcp-unit-forecast" },
      })
      .mockResolvedValueOnce({ status: "reconciled", reconciled: true });
    await user.click(screen.getByRole("button", { name: "Propose execution" }));
    await waitFor(() => {
      expect(apiFetch).toHaveBeenCalledWith(
        "/api/v1/workbench/capabilities/sales.forecast/invoke",
        expect.objectContaining({ method: "POST" })
      );
      expect(screen.getByText("Forecast proposed — pending approval")).toBeTruthy();
    });

    await user.click(screen.getByRole("button", { name: "Approve" }));
    await waitFor(() => {
      expect(apiFetch).toHaveBeenCalledWith(
        "/api/v1/workbench/capability-plans/wcp-unit-forecast/approve",
        expect.objectContaining({ method: "POST" })
      );
      expect(screen.getByText(/executed and reconciled/i)).toBeTruthy();
    });

    await user.click(screen.getByRole("button", { name: "Twin OODA" }));
    expect(screen.getByRole("region", { name: "Twin OODA" })).toBeTruthy();
    expect(screen.getByText("Ask your Twin")).toBeTruthy();
  });

  it.each([
    ["sales", "sales.spineworkspace.com"],
    ["finance", "finance.spineworkspace.com"],
    ["support", "support.spineworkspace.com"],
    ["engineering", "productengineering.spineworkspace.com"],
  ] as const)(
    "Work host %s always mounts Views · Canvas · Memory (not sales-only)",
    async (projectionId, hostname) => {
      const user = userEvent.setup();
      const profile = baseProfile();
      profile.projectionId = projectionId;
      profile.dimensions.hostname = hostname;
      profile.dimensions.activeWorkId = `work-${projectionId}`;
      render(
        <WorkRegionSlots
          authorityKey={`k-${projectionId}`}
          profile={profile}
          view={{ ...view, id: "dashboard", path: "dashboard", label: "Dashboard" }}
          authorizedPayload={payload}
          activeContext={null}
          activeContextState="not_requested"
        />
      );
      expect(screen.getByRole("button", { name: "Views" })).toBeTruthy();
      expect(screen.getByRole("button", { name: "Canvas" })).toBeTruthy();
      expect(screen.getByRole("button", { name: "Memory" })).toBeTruthy();
      await user.click(screen.getByRole("button", { name: "Memory" }));
      expect(screen.getByRole("region", { name: "Memory" })).toBeTruthy();
      expect(screen.getByText("Org memory")).toBeTruthy();
      expect(screen.getByText("User memory")).toBeTruthy();
      expect(screen.getByText(`work-${projectionId}`)).toBeTruthy();
      expect(screen.getByRole("region", { name: "Memory" }).textContent).toContain(
        projectionId
      );
    }
  );

  it("agentic Skills slot works on non-sales Work hosts when declared", async () => {
    const user = userEvent.setup();
    const profile = baseProfile();
    profile.projectionId = "finance";
    profile.dimensions.hostname = "finance.spineworkspace.com";
    profile.skills = [
      {
        id: "invoice-review",
        label: "Invoice review",
        description: "Governed invoice skill",
        capabilityRef: "finance.invoice.review",
        execution: { kind: "descriptor" },
      },
    ];
    render(
      <WorkRegionSlots
        authorityKey="k-finance-skills"
        profile={profile}
        view={{ ...view, id: "invoices", path: "invoices", label: "Invoices" }}
        authorizedPayload={payload}
        activeContext={null}
        activeContextState="not_requested"
      />
    );
    expect(screen.getByRole("button", { name: "Memory" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Skills" })).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Skills" }));
    expect(screen.getByText("Invoice review")).toBeTruthy();
    apiFetch.mockResolvedValueOnce({ status: "pending_approval" });
    await user.click(screen.getByRole("button", { name: "Propose execution" }));
    await waitFor(() => {
      expect(apiFetch).toHaveBeenCalledWith(
        "/api/v1/workbench/capabilities/finance.invoice.review/invoke",
        expect.objectContaining({ method: "POST" })
      );
    });
  });
});
