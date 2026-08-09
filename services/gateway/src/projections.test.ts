import { describe, expect, it } from "vitest";

import {
  adaptProjectionManifest,
  adaptRegistryProjection,
  createExplicitProjectionPolicyOverlay,
  EXPLICIT_PROJECTION_POLICY_VIEW_IDS,
  parseProjectionAuthorityGrant,
  resolveAuthenticatedProjectionContext,
  routeProjectionRequest,
  type AuthenticatedProjectionContext,
  type ProjectionPolicyOverlay,
} from "./projections";
import type { Env } from "./index";
import {
  HOST_TO_PROJECTION,
  PROJECTION_REGISTRY,
  getProjection,
} from "../../../apps/web/lib/projection-registry/registry";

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

function spineReadTracker(): { env: Env; reads: () => number } {
  let count = 0;
  return {
    env: {
      DB: {
        prepare() {
          count += 1;
          return {
            bind() {
              return { all: async () => ({ results: [] }), first: async () => null };
            },
          };
        },
      },
    } as unknown as Env,
    reads: () => count,
  };
}

describe("Gateway projection profile boundary", () => {
  it.each(Object.entries(HOST_TO_PROJECTION))(
    "adapts the real %s host registry and policy overlay",
    async (subdomain, projectionId) => {
      const manifest = getProjection(projectionId);
      const view = manifest.views[0];
      const response = await routeProjectionRequest(
        new Request(
          `https://gateway.integratewise.ai/api/v1/projections/profile?view=${view.path}`
        ),
        env,
        {
          ...trusted,
          hostname: `${subdomain}.spineworkspace.com`,
          roleIds: manifest.roleRules.length ? [...manifest.roleRules] : [projectionId],
          departmentIds: [projectionId],
          entitlements: [`${projectionId}-workbench`],
          effectiveCapabilities: ["*"],
        }
      );
      const payload = (await response.json()) as Record<string, any>;
      expect(response.status).toBe(200);
      expect(payload.profile).toMatchObject({ status: "configured", projectionId });
    }
  );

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

  it("rejects unknown-host composition before any Spine read", async () => {
    const tracker = spineReadTracker();
    const response = await routeProjectionRequest(
      new Request(
        "https://gateway.integratewise.ai/api/v1/projections/compose/sales?view=pipeline"
      ),
      tracker.env,
      { ...trusted, hostname: "unknown.spineworkspace.com" }
    );

    expect(response.status).toBe(404);
    expect(tracker.reads()).toBe(0);
  });

  it("rejects invalid-view composition before any Spine read", async () => {
    const tracker = spineReadTracker();
    const response = await routeProjectionRequest(
      new Request(
        "https://gateway.integratewise.ai/api/v1/projections/compose/sales?view=not-a-real-view"
      ),
      tracker.env,
      trusted
    );

    expect(response.status).toBe(400);
    expect(tracker.reads()).toBe(0);
  });

  it("rejects forbidden-view composition before any Spine read", async () => {
    const tracker = spineReadTracker();
    const response = await routeProjectionRequest(
      new Request(
        "https://gateway.integratewise.ai/api/v1/projections/compose/sales?view=pipeline"
      ),
      tracker.env,
      { ...trusted, roleIds: ["support"] }
    );

    expect(response.status).toBe(403);
    expect(tracker.reads()).toBe(0);
  });

  it("rejects unconfigured governance composition before any Spine read", async () => {
    const tracker = spineReadTracker();
    const response = await routeProjectionRequest(
      new Request(
        "https://gateway.integratewise.ai/api/v1/projections/governance/board?view=pipeline"
      ),
      tracker.env,
      { ...trusted, hostname: "unknown.spineworkspace.com" }
    );

    expect(response.status).toBe(404);
    expect(tracker.reads()).toBe(0);
  });

  it("returns a typed response and no partial data when the serialized envelope cannot fit", async () => {
    const response = await routeProjectionRequest(
      new Request(
        "https://gateway.integratewise.ai/api/v1/projections/compose/sales?view=pipeline"
      ),
      spineReadTracker().env,
      { ...trusted, contextLimits: { ...trusted.contextLimits, maxContextBytes: 0 } }
    );
    expect(response.status).toBe(413);
    await expect(response.json()).resolves.toEqual({ error: "PROJECTION_CONTEXT_BUDGET_EXCEEDED" });
  });
});

describe("trusted projection authority boundary", () => {
  const identity = {
    tenantId: "tenant-real",
    workspaceId: "workspace-real",
    principalId: "principal-real",
  };
  const authority = {
    roleIds: trusted.roleIds,
    departmentIds: trusted.departmentIds,
    industryId: trusted.industryId,
    policySnapshotId: trusted.policySnapshotId,
    activeEntityId: null,
    activeWorkId: null,
    permissions: trusted.permissions,
    entitlements: trusted.entitlements,
    effectiveCapabilities: trusted.effectiveCapabilities,
    fieldPolicy: trusted.fieldPolicy,
    contextLimits: trusted.contextLimits,
    interaction: trusted.interaction,
    executableBindings: trusted.executableBindings,
  };

  it("fails unavailable when either required authoritative provider is unavailable", async () => {
    const unavailableAuthority = await resolveAuthenticatedProjectionContext(identity, "", {
      authority: { resolve: async () => null },
      audience: { resolve: async () => ({ hostname: "sales.spineworkspace.com" }) },
    });
    const unavailableAudience = await resolveAuthenticatedProjectionContext(identity, "", {
      authority: { resolve: async () => authority },
      audience: { resolve: async () => null },
    });

    expect(unavailableAuthority).toEqual({ status: "unavailable" });
    expect(unavailableAudience).toEqual({ status: "unavailable" });
  });

  it("uses the session-bound audience and treats Origin only as a consistency check", async () => {
    const ports = {
      authority: { resolve: async () => authority },
      audience: { resolve: async () => ({ hostname: "sales.spineworkspace.com" }) },
    };

    await expect(
      resolveAuthenticatedProjectionContext(identity, "https://founder.spineworkspace.com", ports)
    ).resolves.toEqual({ status: "forbidden" });
    await expect(
      resolveAuthenticatedProjectionContext(identity, "https://sales.spineworkspace.com", ports)
    ).resolves.toMatchObject({ status: "ok", context: { hostname: "sales.spineworkspace.com" } });
  });

  it.each([
    ["missing nested field policy", { ...authority, fieldPolicy: {} }],
    [
      "non-finite context limit",
      { ...authority, contextLimits: { ...authority.contextLimits, maxFields: Number.NaN } },
    ],
    [
      "out-of-range context limit",
      { ...authority, contextLimits: { ...authority.contextLimits, maxEntities: 101 } },
    ],
    [
      "malformed interaction",
      {
        ...authority,
        interaction: {
          materialSignal: "yes",
          pendingProposalId: null,
          canApprovePendingProposal: false,
        },
      },
    ],
    ["extra authority property", { ...authority, unexpectedGrant: true }],
  ])("rejects %s instead of fabricating authority", (_label, candidate) => {
    expect(parseProjectionAuthorityGrant(candidate)).toBeNull();
  });

  it("projects a valid authority payload onto the exact allowlisted shape", () => {
    expect(parseProjectionAuthorityGrant(authority)).toEqual(authority);
  });

  it.each(["tenantId", "workspaceId", "principalId", "hostname"])(
    "does not let authority override trusted %s",
    async (key) => {
      const result = await resolveAuthenticatedProjectionContext(identity, "", {
        authority: { resolve: async () => ({ ...authority, [key]: "attacker" }) as any },
        audience: { resolve: async () => ({ hostname: "sales.spineworkspace.com" }) },
      });
      expect(result).toMatchObject({
        status: "ok",
        context: { ...identity, hostname: "sales.spineworkspace.com" },
      });
    }
  );

  it("fails closed when a live view lacks required server policy metadata", () => {
    const manifest = {
      id: "sales",
      name: "Sales",
      description: "Sales",
      views: [
        {
          id: "pipeline",
          label: "Pipeline",
          path: "pipeline",
          kind: "board",
          entity: "deal",
          description: "Deals",
        },
      ],
      skills: [],
      agents: [],
      workflows: [],
      capabilityRefs: [],
      roleRules: ["sales"],
      industryRules: [],
    } as any;
    const missing: ProjectionPolicyOverlay = { views: {} };

    expect(adaptProjectionManifest(manifest, missing)).toBeNull();
  });

  it("requires exact two-way coverage between the real registry and explicit production policy", () => {
    expect(
      adaptRegistryProjection("sales", PROJECTION_REGISTRY, EXPLICIT_PROJECTION_POLICY_VIEW_IDS)
    ).not.toBeNull();

    const missing = {
      ...EXPLICIT_PROJECTION_POLICY_VIEW_IDS,
      sales: EXPLICIT_PROJECTION_POLICY_VIEW_IDS.sales.filter((id) => id !== "pipeline"),
    };
    const extra = {
      ...EXPLICIT_PROJECTION_POLICY_VIEW_IDS,
      sales: [...EXPLICIT_PROJECTION_POLICY_VIEW_IDS.sales, "not-in-registry"],
    };

    expect(adaptRegistryProjection("sales", PROJECTION_REGISTRY, missing)).toBeNull();
    expect(adaptRegistryProjection("sales", PROJECTION_REGISTRY, extra)).toBeNull();
  });

  it("rejects malformed authority-bearing production policy metadata", () => {
    const manifest = getProjection("sales");
    const overlay = createExplicitProjectionPolicyOverlay(manifest);
    const malformed = {
      ...overlay,
      views: {
        ...overlay.views,
        pipeline: { ...overlay.views.pipeline, requiredCapabilities: [] },
      },
    };
    expect(adaptProjectionManifest(manifest, malformed)).toBeNull();
  });
});
