import { describe, expect, it } from "vitest";
import app from "./index";
import { verifyEffectiveInvocation, type EffectiveAuthorizationEnvelope } from "./effective-auth";

const NOW = "2026-11-24T00:00:00.000Z";
const SHA = "a".repeat(64);

function makeEnvelope(
  overrides: Partial<EffectiveAuthorizationEnvelope> = {}
): EffectiveAuthorizationEnvelope {
  return {
    caller: {
      tenantId: "tenant-1",
      workspaceId: "ws-1",
      principalId: "user-1",
      role: "member",
      permissions: ["mcp:tools:read", "mcp:tools:invoke"],
      hostId: "workbench",
    },
    pool: {
      version: "tenant-mcp-pool.v1",
      tenantId: "tenant-1",
      state: "active",
    },
    projection: {
      version: "mcp-pool-projection.v1",
      tenantId: "tenant-1",
      workspaceId: "ws-1",
      principalId: "user-1",
      generatedAt: NOW,
      entries: [
        {
          instanceId: "spine",
          grantId: "grant-1",
          authorizationState: "authorized",
          instanceState: "active",
          grantState: "active",
          discoveryState: "verified",
          tools: [
            { name: "connections.get", schemaHash: SHA },
            { name: "connections.create", schemaHash: SHA },
          ],
          evidenceReferences: [`audit:${SHA}`, `grant:grant-1`],
        },
      ],
    },
    host: { kind: "first_party", hostId: "workbench" },
    policies: [
      {
        version: "tenant-mcp-tool-policy.v1",
        tenantId: "tenant-1",
        instanceId: "spine",
        tool: "connections.get",
        risk: "read",
        approval: "none",
        roles: ["owner", "admin", "member", "integrator", "viewer"],
        hosts: null,
        state: "active",
        updatedBy: "admin-1",
        updatedAt: NOW,
      },
      {
        version: "tenant-mcp-tool-policy.v1",
        tenantId: "tenant-1",
        instanceId: "spine",
        tool: "connections.create",
        risk: "write",
        approval: "required",
        roles: ["owner", "admin", "member"],
        hosts: null,
        state: "active",
        updatedBy: "admin-1",
        updatedAt: NOW,
      },
    ],
    instanceId: "spine",
    tool: "connections.get",
    ...overrides,
  };
}

describe("Effective MCP tool authorization inside MCP Registry / Pool (SEC-04)", () => {
  it("allows an authorized read tool when pool, grant, host, role, permission and policy align", () => {
    const decision = verifyEffectiveInvocation(makeEnvelope(), {
      tenantId: "tenant-1",
      workspaceId: "ws-1",
      userId: "user-1",
    });
    expect(decision.allowed).toBe(true);
    if (decision.allowed) {
      expect(decision.tool?.tool).toBe("connections.get");
    }
  });

  it("denies invocation when the tenant pool is suspended", () => {
    const decision = verifyEffectiveInvocation(
      makeEnvelope({
        pool: { version: "tenant-mcp-pool.v1", tenantId: "tenant-1", state: "suspended" },
      }),
      { tenantId: "tenant-1", workspaceId: "ws-1", userId: "user-1" }
    );
    expect(decision).toMatchObject({
      allowed: false,
      code: "governance_denied",
      error: "pool_not_active",
    });
  });

  it("denies invocation when the workspace grant or OAuth host scope is unauthorized", () => {
    const decision = verifyEffectiveInvocation(
      makeEnvelope({
        host: {
          kind: "oauth_client",
          hostId: "chatgpt",
          tenantId: "tenant-1",
          active: true,
          scopes: ["profile:read"],
        },
        caller: {
          tenantId: "tenant-1",
          workspaceId: "ws-1",
          principalId: "user-1",
          role: "member",
          permissions: ["mcp:tools:read"],
          hostId: "chatgpt",
        },
      }),
      { tenantId: "tenant-1", workspaceId: "ws-1", userId: "user-1" }
    );
    expect(decision).toMatchObject({
      allowed: false,
      code: "governance_denied",
      error: "host_not_authorized",
    });
  });

  it("denies approval-required write tools without verified Governance approval and executionPlanId", () => {
    const noRef = verifyEffectiveInvocation(
      makeEnvelope({ tool: "connections.create" }),
      { tenantId: "tenant-1", workspaceId: "ws-1", userId: "user-1" }
    );
    expect(noRef).toMatchObject({
      allowed: false,
      code: "governance_denied",
      error: "approval_required",
    });

    const unverifiedRef = verifyEffectiveInvocation(
      makeEnvelope({
        tool: "connections.create",
        approvalReference: "apr_123",
        verifiedApproval: false,
      }),
      { tenantId: "tenant-1", workspaceId: "ws-1", userId: "user-1", executionPlanId: "plan_1" }
    );
    expect(unverifiedRef).toMatchObject({
      allowed: false,
      code: "governance_denied",
      error: "approval_verification_required",
    });

    const verifiedRef = verifyEffectiveInvocation(
      makeEnvelope({
        tool: "connections.create",
        approvalReference: "apr_123",
        verifiedApproval: true,
      }),
      { tenantId: "tenant-1", workspaceId: "ws-1", userId: "user-1", executionPlanId: "plan_1" }
    );
    expect(verifiedRef.allowed).toBe(true);
  });

  it("redacts /health services when unauthenticated and blocks suspended pool /invoke before binding fetch", async () => {
    let downstreamCalls = 0;
    const spineFetcher = {
      fetch: async () => {
        downstreamCalls += 1;
        return Response.json({ ok: true });
      },
    } as unknown as Fetcher;

    const env = {
      ENVIRONMENT: "production",
      MCP_POOL_API_KEY: "pool-secret",
      PROVIDER_MANAGEMENT: spineFetcher,
      INTEGRATION_MANAGEMENT: spineFetcher,
      TASK_MANAGEMENT: spineFetcher,
      SPINE: spineFetcher,
      DEPLOYMENT: spineFetcher,
      DEV_MCP: spineFetcher,
    };

    const unauthHealth = await app.request("/health", undefined, env);
    expect(unauthHealth.status).toBe(200);
    const unauthPayload = (await unauthHealth.json()) as {
      success: boolean;
      data: { services: unknown[]; total: number };
    };
    expect(unauthPayload.data.services).toEqual([]);
    expect(unauthPayload.data.total).toBeGreaterThan(0);

    const suspendedInvoke = await app.request(
      "/invoke",
      {
        method: "POST",
        headers: {
          "content-type": "application/json",
          Authorization: "Bearer pool-secret",
          "x-tenant-id": "tenant-1",
          "x-workspace-id": "ws-1",
          "x-user-id": "user-1",
        },
        body: JSON.stringify({
          capability: "connections.get",
          args: { id: "conn-1" },
          context: {
            tenantId: "tenant-1",
            workspaceId: "ws-1",
            userId: "user-1",
            effectiveAuthorization: makeEnvelope({
              pool: { version: "tenant-mcp-pool.v1", tenantId: "tenant-1", state: "suspended" },
            }),
          },
        }),
      },
      env
    );
    expect(suspendedInvoke.status).toBe(403);
    expect(downstreamCalls).toBe(0);

    const unapprovedWrite = await app.request(
      "/invoke",
      {
        method: "POST",
        headers: {
          "content-type": "application/json",
          Authorization: "Bearer pool-secret",
          "x-tenant-id": "tenant-1",
          "x-workspace-id": "ws-1",
          "x-user-id": "user-1",
        },
        body: JSON.stringify({
          capability: "connections.create",
          args: { name: "test" },
          context: {
            tenantId: "tenant-1",
            workspaceId: "ws-1",
            userId: "user-1",
          },
        }),
      },
      env
    );
    expect(unapprovedWrite.status).toBe(403);
    expect(downstreamCalls).toBe(0);
  });
});
