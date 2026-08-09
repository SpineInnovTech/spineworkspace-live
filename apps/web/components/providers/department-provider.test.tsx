// @vitest-environment jsdom

import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { DepartmentProvider, useDepartment } from "./department-provider";
import { IASidebar } from "@/components/shell/ia-sidebar";
import WorkViewPage, {
  createProjectionRuntimeClient,
  WorkViewRuntime,
  type ProjectionRuntimeClient,
  type ProjectionRuntimeResult,
} from "@/app/(workspace)/[...view]/page";
import type { AuthorizedProjectionPayload } from "@/components/projections/domain-view-shell";
import type { ResolvedProjectionProfile } from "@integratewise/workbench-config";

const navigation = vi.hoisted(() => ({ pathname: "/pipeline", view: ["pipeline"] }));

vi.mock("next/navigation", () => ({
  usePathname: () => navigation.pathname,
  useParams: () => ({ view: navigation.view }),
}));

const configuredProfile = {
  status: "configured" as const,
  projectionId: "sales",
  dimensions: {
    tenantId: "tenant-1",
    workspaceId: "workspace-1",
    principalId: "principal-1",
    hostname: "sales.spineworkspace.com",
    roleIds: ["sales"],
    departmentIds: ["sales"],
    industryId: null,
    activeEntityId: null,
    activeWorkId: null,
    policySnapshotId: "policy-1",
  },
  navigation: {
    common: [
      { id: "server-home", label: "Server Home", href: "/home", requiredPermission: "common:read" },
    ],
    work: [
      {
        id: "pipeline",
        label: "Server Pipeline",
        path: "pipeline",
        kind: "board" as const,
        entity: "deal",
        description: "Server-selected deals",
      },
    ],
    platform: [
      {
        id: "server-governance",
        label: "Server Governance",
        href: "https://platform.spineworkspace.com/governance",
        requiredPermission: "platform:governance:read",
        owner: "apps/platform" as const,
      },
    ],
  },
  selectedView: {
    id: "pipeline",
    label: "Server Pipeline",
    path: "pipeline",
    kind: "board" as const,
    entity: "deal",
    description: "Server-selected deals",
  },
  fieldVisibility: [],
  contextLimits: {
    maxEntities: 10,
    maxRelationships: 10,
    relationshipDepth: 1,
    maxFields: 10,
    maxContextBytes: 4096,
  },
  capabilities: ["sales.pipeline.read"],
  skills: [
    {
      id: "permitted-skill",
      label: "Server Permitted Skill",
      description: "Permitted",
      execution: { kind: "descriptor" as const },
    },
  ],
  agents: [
    {
      id: "permitted-agent",
      label: "Server Permitted Agent",
      description: "Permitted",
      execution: { kind: "descriptor" as const },
    },
  ],
  workflows: [
    {
      id: "permitted-workflow",
      label: "Server Permitted Workflow",
      description: "Permitted",
      trigger: "manual" as const,
      execution: { kind: "descriptor" as const },
    },
  ],
  pipelines: [],
  interactionPolicy: {
    placement: "contextual" as const,
    globalSticky: false as const,
    twinState: "silent" as const,
    controls: [],
  },
};

function profileClient(profile: ResolvedProjectionProfile) {
  return { getProfile: async () => profile };
}

const composeProvenance = {
  spine_read_at: "2026-08-09T07:55:00.000Z",
  knowledge_read_at: "2026-08-09T07:55:00.000Z",
  signals_read_at: "2026-08-09T07:55:00.000Z",
  composed_at: "2026-08-09T07:56:00.000Z",
  projection_version: "1.0.0",
  source_tenants: ["tenant-1"],
  entity_counts: { deal: 1 },
  signal_counts: {},
  knowledge_topics: 0,
  compose_duration_ms: 12,
  cache_hits: ["spine"],
  cache_misses: [],
};

function authorizedPayload(selectedProfile = configuredProfile): AuthorizedProjectionPayload {
  const record = {
    id: "deal-1",
    entity_type: "deal",
    name: "Server authorized deal",
    status: "open",
    metadata: { stage: "review" },
    tenant_id: "tenant-1",
    created_at: "2026-08-09T07:00:00.000Z",
    updated_at: "2026-08-09T07:55:00.000Z",
  };
  return {
    workbench: {
      workspace_id: "workspace-1",
      tenant_id: "tenant-1",
      department: "sales",
      domain: "revenue",
      profile: selectedProfile,
      entities: { deal: [record] },
      relationships: [],
      timeline: [],
      memory: [],
      knowledge: {
        topic_summaries: [],
        learnings: [],
        recent_conversations: [],
        embeddings_available: true,
      },
      signals: [],
      capabilities: [],
      governance: [],
      actions: [],
      twinContext: {
        department: "sales",
        domain: "revenue",
        entities: [record],
        relationships: [],
        signals: [],
        memory: [],
        knowledge: {
          topic_summaries: [],
          learnings: [],
          recent_conversations: [],
          embeddings_available: true,
        },
        recent_proposals: [],
        active_capabilities: [],
        governance_summary: [],
      },
      readiness: {
        department: "sales",
        overall_score: 1,
        overall_state: "live",
        buckets: [],
        calculated_at: "2026-08-09T07:56:00.000Z",
      },
      provenance: composeProvenance,
      composed_at: "2026-08-09T07:56:00.000Z",
      composed_by: "projection-engine",
      projection_version: "1.0.0",
    },
    metadata: composeProvenance,
  };
}

function runtimeClient(result: ProjectionRuntimeResult): ProjectionRuntimeClient {
  return { load: async () => result };
}

function ContextProbe() {
  const context = useDepartment();
  return (
    <div>
      <span data-testid="resolved">{String(context.isDepartmentResolved)}</span>
      <span data-testid="views">{context.workViews.map((view) => view.label).join(",")}</span>
    </div>
  );
}

describe("server-resolved department profile", () => {
  afterEach(cleanup);

  beforeEach(() => {
    navigation.pathname = "/pipeline";
    navigation.view = ["pipeline"];
  });

  it("exposes only Work views returned by the profile endpoint", async () => {
    render(
      <DepartmentProvider departmentSlug="sales" profileClient={profileClient(configuredProfile)}>
        <ContextProbe />
      </DepartmentProvider>
    );

    await waitFor(() => expect(screen.getByTestId("resolved").textContent).toBe("true"));
    expect(screen.getByTestId("views").textContent).toContain("Server Pipeline");
    expect(screen.getByTestId("views").textContent).not.toContain("Deals");
  });

  it.each(["unconfigured", "forbidden_view", "invalid_view"] as const)(
    "fails closed for a %s server profile",
    async (status) => {
      render(
        <DepartmentProvider
          departmentSlug="sales"
          profileClient={profileClient({ ...configuredProfile, status, selectedView: null })}
        >
          <ContextProbe />
        </DepartmentProvider>
      );

      await waitFor(() => expect(screen.getByTestId("resolved").textContent).toBe("false"));
      expect(screen.getByTestId("views").textContent).toBe("");
    }
  );

  it("renders Common, Work, and Platform navigation only from the server profile", async () => {
    render(
      <DepartmentProvider departmentSlug="sales" profileClient={profileClient(configuredProfile)}>
        <IASidebar />
      </DepartmentProvider>
    );

    expect(await screen.findByText("Server Home")).toBeTruthy();
    expect(screen.getByText("Server Pipeline")).toBeTruthy();
    expect(screen.getByText("Server Governance")).toBeTruthy();
  });

  it("keeps the configured server profile on a server-returned Common route without requesting it as Work", async () => {
    navigation.pathname = "/home";
    navigation.view = ["home"];
    const getProfile = vi.fn(async (_requestedView: string) => configuredProfile);
    render(
      <DepartmentProvider departmentSlug="sales" profileClient={{ getProfile }}>
        <ContextProbe />
        <IASidebar />
      </DepartmentProvider>
    );

    await waitFor(() => expect(screen.getByTestId("resolved").textContent).toBe("true"));
    expect(screen.getByText("Server Home")).toBeTruthy();
    expect(getProfile).toHaveBeenCalledWith("");
    expect(getProfile).not.toHaveBeenCalledWith("home");
  });

  it("renders the real view only after an authorized compose payload is returned", async () => {
    render(
      <DepartmentProvider departmentSlug="sales" profileClient={profileClient(configuredProfile)}>
        <WorkViewRuntime
          runtimeClient={runtimeClient({
            status: "ready",
            payload: authorizedPayload(),
            activeContext: null,
          })}
        />
      </DepartmentProvider>
    );

    expect(await screen.findByText("Server Pipeline")).toBeTruthy();
    expect(screen.getByText("Server authorized deal")).toBeTruthy();
    expect(screen.queryByText("Server Permitted Skill")).toBeNull();
    expect(screen.queryByText("Server Permitted Agent")).toBeNull();
    expect(screen.queryByText("Server Permitted Workflow")).toBeNull();
    expect(screen.queryByText("Prospect Research")).toBeNull();
  });

  it("does not treat a configured profile as permission to show projection records", async () => {
    render(
      <DepartmentProvider departmentSlug="sales" profileClient={profileClient(configuredProfile)}>
        <WorkViewRuntime runtimeClient={runtimeClient({ status: "forbidden" })} />
      </DepartmentProvider>
    );

    expect(await screen.findByRole("status", { name: "Projection forbidden" })).toBeTruthy();
    expect(screen.queryByText("Server authorized deal")).toBeNull();
  });

  it("fails closed when the authorized compose profile does not match the selected route profile", async () => {
    const mismatchedProfile = {
      ...configuredProfile,
      selectedView: { ...configuredProfile.selectedView, path: "deals" },
    };
    render(
      <DepartmentProvider departmentSlug="sales" profileClient={profileClient(configuredProfile)}>
        <WorkViewRuntime
          runtimeClient={runtimeClient({
            status: "ready",
            payload: authorizedPayload(mismatchedProfile),
            activeContext: null,
          })}
        />
      </DepartmentProvider>
    );

    expect(
      await screen.findByRole("status", { name: "Authorized projection unavailable" })
    ).toBeTruthy();
    expect(screen.queryByText("Server authorized deal")).toBeNull();
  });

  it("rejects an incomplete compose envelope before it reaches the view shell", async () => {
    const incompletePayload = {
      ...authorizedPayload(),
      metadata: {},
    };
    const fetcher = vi.fn(
      async () =>
        new Response(JSON.stringify(incompletePayload), {
          status: 200,
          headers: { "content-type": "application/json" },
        })
    );

    const result = await createProjectionRuntimeClient(fetcher).load({
      projectionId: "sales",
      viewId: "pipeline",
      viewPath: "pipeline",
      entityType: "deal",
      activeEntityId: null,
    });

    expect(result).toEqual({
      status: "error",
      message: "The Gateway returned an invalid projection envelope.",
    });
  });

  it("rejects a tampered route that does not match the server-selected view", async () => {
    navigation.pathname = "/admin-secret";
    navigation.view = ["admin-secret"];
    render(
      <DepartmentProvider departmentSlug="sales" profileClient={profileClient(configuredProfile)}>
        <WorkViewPage />
      </DepartmentProvider>
    );

    expect(await screen.findByText("View Not Available")).toBeTruthy();
    expect(screen.queryByText("Server Permitted Skill")).toBeNull();
  });
});
