// @vitest-environment jsdom

import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  DepartmentProvider,
  useDepartment,
  resolveCanonicalDepartment,
  extractDomainFromWorkPath,
} from "./department-provider";
import { IASidebar } from "@/components/shell/ia-sidebar";
import { ProjectionRouteRuntime } from "@/components/projections/projection-route-runtime";
import { resetRoutedDepartmentProfileForTests } from "@/lib/department-profile-bridge";
import type { ProjectionRouteResult } from "@/lib/projection-route-loader";
import type { AuthorizedProjectionPayload } from "@/components/projections/domain-view-shell";
import type { ResolvedProjectionProfile } from "@spineworkspace/workbench-config";

const navigation = vi.hoisted(() => ({
  pathname: "/workspace/work/pipeline",
  view: ["pipeline"],
}));

vi.mock("next/navigation", () => ({
  usePathname: () => navigation.pathname,
  useParams: () => ({ view: navigation.view }),
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), back: vi.fn(), forward: vi.fn(), refresh: vi.fn(), prefetch: vi.fn() }),
  useSearchParams: () => new URLSearchParams(),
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
      {
        id: "server-home",
        label: "Server Home",
        href: "/workspace/home",
        requiredPermission: "common:read",
        group: "home" as const,
        description: "Server-owned home",
      },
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
    ecosystem: [],
    platform: [
      {
        id: "server-governance",
        label: "Server Governance",
        href: "https://platform.spineworkspace.com/governance",
        requiredPermission: "platform:governance:read",
        owner: "apps/platform" as const,
        group: "platform" as const,
        description: "Server-owned governance",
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
    stage: "qualify",
    metadata: { stage: "qualify" },
    tenant_id: "tenant-1",
    created_at: "2026-08-09T07:00:00.000Z",
    updated_at: "2026-08-09T07:55:00.000Z",
  };
  return {
    workbench: {
      workspace_id: "workspace-1",
      tenant_id: "tenant-1",
      projection_id: "sales",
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

function ContextProbe() {
  const context = useDepartment();
  return (
    <div>
      <span data-testid="resolved">{String(context.isDepartmentResolved)}</span>
      <span data-testid="slug">{context.slug ?? "null"}</span>
      <span data-testid="active-dept">{context.activeDepartment ?? "null"}</span>
      <span data-testid="views">{context.workViews.map((view) => view.label).join(",")}</span>
    </div>
  );
}

describe("server-resolved department profile", () => {
  afterEach(() => {
    cleanup();
    resetRoutedDepartmentProfileForTests();
  });

  beforeEach(() => {
    navigation.pathname = "/workspace/work/pipeline";
    navigation.view = ["pipeline"];
  });

  it("starts a general user on the Personal domain projection", async () => {
    const personalView = {
      id: "dashboard",
      label: "Personal home",
      path: "dashboard",
      kind: "dashboard" as const,
      entity: "personal_metric",
      description: "Personal overview",
    };
    const personalProfile: ResolvedProjectionProfile = {
      ...configuredProfile,
      projectionId: "personal",
      selectedView: personalView,
      navigation: {
        ...configuredProfile.navigation,
        work: [personalView],
      },
    };
    const getProfile = vi.fn(async () => personalProfile);
    render(
      <DepartmentProvider departmentSlug={null} profileClient={{ getProfile }}>
        <ContextProbe />
        <IASidebar />
      </DepartmentProvider>
    );
    await waitFor(() => expect(screen.getByTestId("views").textContent).toContain("Personal home"));
    expect(getProfile).toHaveBeenCalledWith("", "personal");
    expect(screen.queryByText("Founder / Executive")).toBeNull();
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

  it("loads the work view profile directly for bare /workspace/work/{view} routes", async () => {
    navigation.pathname = "/workspace/work/tickets";
    navigation.view = ["tickets"];
    const getProfile = vi.fn(async (requestedView: string) =>
      requestedView === "tickets"
        ? {
            ...configuredProfile,
            projectionId: "support" as const,
            selectedView: {
              id: "tickets",
              label: "Tickets",
              path: "tickets",
              kind: "table" as const,
              entity: "ticket",
              description: "Support tickets",
            },
            navigation: {
              ...configuredProfile.navigation,
              work: [
                {
                  id: "tickets",
                  label: "Tickets",
                  path: "tickets",
                  kind: "table" as const,
                  entity: "ticket",
                  description: "Support tickets",
                },
              ],
            },
          }
        : { ...configuredProfile, status: "unconfigured" as const, selectedView: null }
    );

    render(
      <DepartmentProvider departmentSlug="support" profileClient={{ getProfile }}>
        <ContextProbe />
      </DepartmentProvider>
    );

    await waitFor(() => expect(screen.getByTestId("resolved").textContent).toBe("true"));
    expect(getProfile).toHaveBeenCalledWith("tickets", "support");
    expect(getProfile).not.toHaveBeenCalledWith("");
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

  it("renders Common and Work navigation from the server profile with a frozen Platform section", async () => {
    render(
      <DepartmentProvider departmentSlug="sales" profileClient={profileClient(configuredProfile)}>
        <IASidebar variant="legacy" />
      </DepartmentProvider>
    );

    expect(await screen.findByRole("link", { name: "Home" })).toBeTruthy();
    // Work = Base Work + the sales package: the package owns the label (product topology).
    expect(screen.getByRole("link", { name: "All Work" })).toBeTruthy();
    expect(screen.getByRole("link", { name: "Pipeline" }).getAttribute("href")).toBe("/workspace/work/sales/pipeline");
    // Fixed sidebar: Platform is frozen and never driven by profile items.
    expect(screen.queryByText("Server Governance")).toBeNull();
    expect(screen.getByText("Platform")).toBeTruthy();
  });

  it("groups the stable common navigation without using industry as a sidebar axis", async () => {
    const groupedProfile = {
      ...configuredProfile,
      navigation: {
        ...configuredProfile.navigation,
        common: [
          ...configuredProfile.navigation.common,
          {
            id: "server-inbox",
            label: "Server Inbox",
            href: "/workspace/inbox",
            requiredPermission: "common:read",
            group: "my-work" as const,
            description: "Server-owned inbox",
          },
          {
            id: "server-email",
            label: "Server Email",
            href: "/workspace/communications/email",
            requiredPermission: "common:read",
            group: "communications" as const,
            description: "Server-owned email",
          },
          {
            id: "server-notes",
            label: "Server Notes",
            href: "/workspace/personal/notes",
            requiredPermission: "common:read",
            group: "personal" as const,
            description: "Server-owned notes",
          },
        ],
      },
    };

    render(
      <DepartmentProvider departmentSlug="sales" profileClient={profileClient(groupedProfile)}>
        <IASidebar variant="legacy" />
      </DepartmentProvider>
    );

    expect(await screen.findByRole("button", { name: "Collapse Work" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Expand Communications" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Expand Personal" })).toBeTruthy();
    expect(screen.queryByText("Industry")).toBeNull();
  });

  it("keeps the configured server profile on a server-returned Common route without requesting it as Work", async () => {
    navigation.pathname = "/workspace/home";
    navigation.view = ["home"];
    const getProfile = vi.fn(async (_requestedView: string) => configuredProfile);
    render(
      <DepartmentProvider departmentSlug="sales" profileClient={{ getProfile }}>
        <ContextProbe />
        <IASidebar variant="legacy" />
      </DepartmentProvider>
    );

    await waitFor(() => expect(screen.getByTestId("resolved").textContent).toBe("true"));
    expect(screen.getByRole("link", { name: "Home" })).toBeTruthy();
    expect(getProfile).toHaveBeenCalledWith("", "sales");
    expect(getProfile).not.toHaveBeenCalledWith("home", "sales");
  });

  it("renders the real view only after an authorized compose payload is returned", async () => {
    const result: ProjectionRouteResult = {
      status: "ready",
      authorityKey: "sales:pipeline",
      profile: configuredProfile,
      view: configuredProfile.selectedView,
      payload: authorizedPayload(),
      activeContext: null,
    };
    render(
      <DepartmentProvider departmentSlug="sales" profileClient={profileClient(configuredProfile)}>
        <ProjectionRouteRuntime result={result} />
      </DepartmentProvider>
    );

    expect(await screen.findByText("Sales Pipeline")).toBeTruthy();
    expect(screen.getByTestId("l1-domain-view")).toBeTruthy();
    expect(screen.getByText("Server authorized deal")).toBeTruthy();
    expect(screen.queryByText("Prospect Research")).toBeNull();
  });

  it("does not treat a configured profile as permission to show projection records", async () => {
    const result: ProjectionRouteResult = {
      status: "forbidden",
      message: "This projection was not authorized for the current session.",
    };
    render(
      <DepartmentProvider departmentSlug="sales" profileClient={profileClient(configuredProfile)}>
        <ProjectionRouteRuntime result={result} />
      </DepartmentProvider>
    );

    expect(await screen.findByRole("status", { name: "Access denied" })).toBeTruthy();
    expect(
      screen.getByText("This projection was not authorized for the current session.")
    ).toBeTruthy();
    expect(screen.queryByText("Server authorized deal")).toBeNull();
  });

  it("fails closed when the authorized compose profile does not match the selected route profile", async () => {
    const mismatchedProfile = {
      ...configuredProfile,
      selectedView: { ...configuredProfile.selectedView, path: "deals" },
    };
    const result: ProjectionRouteResult = {
      status: "ready",
      authorityKey: "sales:pipeline",
      profile: configuredProfile,
      view: configuredProfile.selectedView,
      payload: authorizedPayload(mismatchedProfile),
      activeContext: null,
    };
    render(
      <DepartmentProvider departmentSlug="sales" profileClient={profileClient(configuredProfile)}>
        <ProjectionRouteRuntime result={result} />
      </DepartmentProvider>
    );

    expect(
      await screen.findByRole("status", { name: "Authorized projection unavailable" })
    ).toBeTruthy();
    expect(screen.queryByText("Server authorized deal")).toBeNull();
  });
});

describe("R5.1 Canonical Department Resolution & URL Domain Synchronization", () => {
  afterEach(() => {
    cleanup();
    resetRoutedDepartmentProfileForTests();
  });

  it("resolves canonical department projection IDs from aliases and labels", () => {
    expect(resolveCanonicalDepartment("sales")).toBe("sales");
    expect(resolveCanonicalDepartment("revenue")).toBe("revops");
    expect(resolveCanonicalDepartment("revops")).toBe("revops");
    expect(resolveCanonicalDepartment("cs")).toBe("account-success");
    expect(resolveCanonicalDepartment("customer-success")).toBe("account-success");
    expect(resolveCanonicalDepartment("technical-account-success")).toBe("technical-account-success");
    expect(resolveCanonicalDepartment("tas")).toBe("technical-account-success");
    expect(resolveCanonicalDepartment("tam")).toBe("technical-account-success");
    expect(resolveCanonicalDepartment("engineering")).toBe("productengineering");
    expect(resolveCanonicalDepartment("product-engineering")).toBe("productengineering");
    expect(resolveCanonicalDepartment("operations")).toBe("operations");
    expect(resolveCanonicalDepartment("businessops")).toBe("operations");
    expect(resolveCanonicalDepartment("founder")).toBe("founderops");
    expect(resolveCanonicalDepartment("founder_ops")).toBe("founderops");
    expect(resolveCanonicalDepartment("contracts")).toBe("legal");
    expect(resolveCanonicalDepartment("legal")).toBe("legal");
    expect(resolveCanonicalDepartment("")).toBeNull();
    expect(resolveCanonicalDepartment(null)).toBeNull();
    expect(resolveCanonicalDepartment("unknown-domain-xyz")).toBeNull();
  });

  it("extracts canonical domain from /workspace/work/{domain} pathnames", () => {
    expect(extractDomainFromWorkPath("/workspace/work/sales/pipeline")).toBe("sales");
    expect(extractDomainFromWorkPath("/workspace/work/revenue/analytics")).toBe("revops");
    expect(extractDomainFromWorkPath("/workspace/work/revops/forecast")).toBe("revops");
    expect(extractDomainFromWorkPath("/workspace/work/cs/overview")).toBe("account-success");
    expect(extractDomainFromWorkPath("/workspace/work/founderops/company-overview")).toBe("founderops");
    expect(extractDomainFromWorkPath("/workspace/work/marketing")).toBe("marketing");
    expect(extractDomainFromWorkPath("/workspace/inbox")).toBeNull();
    expect(extractDomainFromWorkPath("/workspace/home")).toBeNull();
    expect(extractDomainFromWorkPath("/workspace/work/unknown-xyz")).toBeNull();
  });

  it("synchronizes activeDepartment with URL pathname domain segment", async () => {
    navigation.pathname = "/workspace/work/sales/pipeline";
    navigation.view = ["pipeline"];

    const salesProfile: ResolvedProjectionProfile = {
      ...configuredProfile,
      projectionId: "sales",
      selectedView: {
        id: "pipeline",
        label: "Sales Pipeline",
        path: "pipeline",
        kind: "table" as const,
        entity: "deal",
        description: "Sales Pipeline",
      },
    };

    const getProfile = vi.fn(async (_view: string, domain?: string) => {
      if (domain === "sales") return salesProfile;
      return configuredProfile;
    });

    render(
      <DepartmentProvider departmentSlug="founderops" profileClient={{ getProfile }}>
        <ContextProbe />
      </DepartmentProvider>
    );

    await waitFor(() => {
      expect(screen.getByTestId("resolved").textContent).toBe("true");
      expect(screen.getByTestId("active-dept").textContent).toBe("sales");
      expect(screen.getByTestId("slug").textContent).toBe("sales");
    });
    expect(getProfile).toHaveBeenCalledWith("pipeline", "sales");
  });
});
