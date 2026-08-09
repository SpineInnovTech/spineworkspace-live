// @vitest-environment jsdom

import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { DepartmentProvider, useDepartment } from "./department-provider";
import { IASidebar } from "@/components/shell/ia-sidebar";
import WorkViewPage from "@/app/(workspace)/[...view]/page";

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

function profileClient(profile: any) {
  return { getProfile: async () => profile };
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

  it.each(["unconfigured", "forbidden_view", "invalid_view"])(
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
    const getProfile = vi.fn(async (requestedView: string) => configuredProfile);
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

  it("renders only server-permitted binding descriptors for the selected view", async () => {
    render(
      <DepartmentProvider departmentSlug="sales" profileClient={profileClient(configuredProfile)}>
        <WorkViewPage />
      </DepartmentProvider>
    );

    expect(await screen.findByText("Server Pipeline")).toBeTruthy();
    expect(screen.getByText("Server Permitted Skill")).toBeTruthy();
    expect(screen.getByText("Server Permitted Agent")).toBeTruthy();
    expect(screen.getByText("Server Permitted Workflow")).toBeTruthy();
    expect(screen.queryByText("Prospect Research")).toBeNull();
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
