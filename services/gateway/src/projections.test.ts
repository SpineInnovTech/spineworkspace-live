import { describe, expect, it } from "vitest";

import { routeProjectionRequest, type AuthenticatedProjectionContext } from "./projections";
import type { Env } from "./index";

const trusted: AuthenticatedProjectionContext = {
  tenantId: "tenant-real",
  workspaceId: "workspace-real",
  principalId: "principal-real",
  hostname: "sales.spineworkspace.com",
  roleIds: ["sales"],
  departmentIds: ["sales"],
  industryId: null,
  policySnapshotId: "policy-real",
  permissions: [
    "common:read",
    "work:read",
    "context:read",
    "platform:integrations:read",
    "twin:ask",
  ],
  entitlements: ["sales-workbench"],
  effectiveCapabilities: ["sales.*", "analytics.pipeline-velocity", "twin.ask"],
  fieldPolicy: { allowedFieldIds: ["*"], deniedFieldIds: [] },
  contextLimits: {
    maxEntities: 100,
    maxRelationships: 500,
    relationshipDepth: 2,
    maxFields: 50,
    maxContextBytes: 131_072,
  },
  interaction: {
    materialSignal: false,
    pendingProposalId: null,
    canApprovePendingProposal: false,
  },
  executableBindings: [],
};

const env = {} as Env;

describe("Gateway projection profile boundary", () => {
  it("builds the profile from authenticated context and ignores browser authority overrides", async () => {
    const url = new URL("https://gateway.integratewise.ai/api/v1/projections/profile");
    url.searchParams.set("view", "pipeline");
    url.searchParams.set("tenantId", "tenant-attacker");
    url.searchParams.set("workspaceId", "workspace-attacker");
    url.searchParams.set("principalId", "principal-attacker");
    url.searchParams.set("hostname", "founder.spineworkspace.com");
    url.searchParams.set("roleIds", "founder,owner");
    url.searchParams.set("departmentIds", "founder");
    url.searchParams.set("industryId", "attacker");
    url.searchParams.set("policySnapshotId", "policy-attacker");
    url.searchParams.set("permissions", "*");
    url.searchParams.set("entitlements", "*");
    url.searchParams.set("effectiveCapabilities", "billing.admin");

    const response = await routeProjectionRequest(new Request(url), env, trusted);
    const payload = (await response.json()) as Record<string, any>;

    expect(response.status).toBe(200);
    expect(payload.profile).toMatchObject({
      status: "configured",
      projectionId: "sales",
      dimensions: {
        tenantId: "tenant-real",
        workspaceId: "workspace-real",
        principalId: "principal-real",
        hostname: "sales.spineworkspace.com",
        roleIds: ["sales"],
        departmentIds: ["sales"],
        industryId: null,
        policySnapshotId: "policy-real",
      },
      selectedView: { path: "pipeline" },
    });
    expect(payload.profile.capabilities).not.toContain("billing.admin");
    expect(
      payload.profile.navigation.platform.every((item: any) =>
        item.href.startsWith("https://platform.spineworkspace.com/")
      )
    ).toBe(true);
  });

  it("takes active entity/work selection only from authenticated server context", async () => {
    const url = new URL("https://gateway.integratewise.ai/api/v1/projections/profile");
    url.searchParams.set("view", "pipeline");
    url.searchParams.set("activeEntityId", "entity-attacker");
    url.searchParams.set("activeWorkId", "work-attacker");

    const response = await routeProjectionRequest(new Request(url), env, trusted);
    const payload = (await response.json()) as Record<string, any>;

    expect(payload.profile.dimensions.activeEntityId).toBeNull();
    expect(payload.profile.dimensions.activeWorkId).toBeNull();
  });

  it("requires an authenticated projection context instead of trusting request headers", async () => {
    const request = new Request(
      "https://gateway.integratewise.ai/api/v1/projections/profile?view=pipeline",
      {
        headers: {
          "x-tenant-id": "tenant-attacker",
          "x-user-id": "principal-attacker",
          "x-user-role": "owner",
          "x-forwarded-host": "founder.spineworkspace.com",
        },
      }
    );

    const response = await routeProjectionRequest(request, env);

    expect(response.status).toBe(401);
    await expect(response.json()).resolves.toEqual({ error: "AUTHENTICATED_CONTEXT_REQUIRED" });
  });

  it("fails closed for an authenticated but unknown hostname", async () => {
    const response = await routeProjectionRequest(
      new Request("https://gateway.integratewise.ai/api/v1/projections/profile?view=dashboard"),
      env,
      { ...trusted, hostname: "unknown.spineworkspace.com" }
    );
    const payload = (await response.json()) as Record<string, any>;

    expect(response.status).toBe(404);
    expect(payload.profile).toMatchObject({
      status: "unconfigured",
      projectionId: null,
      selectedView: null,
    });
  });
});
