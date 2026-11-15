import { encodeTenantSelection, TENANT_SELECTION_COOKIE } from "@/lib/auth/tenant-selection";
import { describe, expect, it, vi } from "vitest";

import { decideContextActions } from "@/components/context-actions/context-action-slot";
import { loadMyWorkProjection, loadProjectionRoute } from "./projection-route-loader";
import { type AuthenticatedProjectionContext } from "../../../services/gateway/src/projections";

describe("scoped Workbench transport", () => {
  it.each(["team", "organization"] as const)("loads verified %s work through the Vercel HTTP canvas", async (scope) => {
    vi.stubEnv("VERCEL", "1"); vi.stubEnv("GATEWAY_INTERNAL_URL", "http://gateway.private:8080/service");
    const actor = authority("scope-fixture");
    const profile = configuredProfile(actor);
    const network = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      expect(String(input)).toBe("http://gateway.private:8080/service/api/v1/workspace/canvas");
      expect(new Headers(init?.headers).get("authorization")).toBe("Bearer real-user-session");
      expect(new Headers(init?.headers).get("x-request-origin")).toBe("http://localhost:3000");
      expect(JSON.parse(String(init?.body))).toMatchObject({ op: "canvas", canvas: {
        projectionId: "support", viewPath: "tickets", scope: { scope, teamId: "team-a" },
      } });
      return Response.json({ status: 200, body: {
        profile, payload: composedPayload(actor, profile), activeContextState: "not_requested",
        activeScope: scope, activeTeamId: "team-a", scopeAccess: { teamIds: ["team-a"], organization: true },
      } });
    });
    vi.stubGlobal("fetch", network);
    try {
      const result = await loadProjectionRoute({ viewPath: "tickets", projectionId: "support",
        gatewayOrigin: "https://gateway.spineworkspace.com", scope: { scope, teamId: "team-a" },
        requestHeaders: new Headers({ authorization: "Bearer real-user-session", host: "[::1]:36859",
          "x-forwarded-host": "localhost:3000", "x-forwarded-proto": "http" }),
      });
      expect(result.status).toBe("ready");
      expect(result).toMatchObject({ activeScope: scope });
      expect(network).toHaveBeenCalledOnce();
    } finally { vi.unstubAllEnvs(); vi.unstubAllGlobals(); }
  });

  it("passes the credential-bound selected organization into the direct Canvas query", async () => {
    vi.stubEnv("IW_ONBOARDING_SECRET", "fixture-signing-secret-not-live");
    try {
      const bearer = "Bearer header.payload.signature";
      const cookie = await encodeTenantSelection({ principalId: "principal-tenant-b", tenantId: "tenant-b", bearer });
      const actor = authority("tenant-b");
      const profile = configuredProfile(actor);
      const query = vi.fn(async () => ({ status: 200, body: { profile, payload: composedPayload(actor, profile), activeContextState: "not_requested" } }));
      await loadProjectionRoute({ viewPath: "tickets", projectionId: "support", gatewayOrigin: "https://gateway.spineworkspace.com",
        requestHeaders: new Headers({ authorization: bearer, cookie: `${TENANT_SELECTION_COOKIE}=${cookie}` }), canvas: { query } });
      expect(query).toHaveBeenCalledWith(expect.objectContaining({ op: "canvas", bearerToken: "header.payload.signature", requestedTenantId: "tenant-b" }));
    } finally { vi.unstubAllEnvs(); }
  });

  it.each(["personal", "wrong-team", "missing-access"] as const)("rejects %s echoes under a requested Team destination", async (mismatch) => {
    const actor = authority("scope-fixture");
    const profile = configuredProfile(actor);
    const result = await loadProjectionRoute({
      viewPath: "tickets", projectionId: "support", gatewayOrigin: "https://gateway.spineworkspace.com",
      requestHeaders: new Headers(), scope: { scope: "team", teamId: "team-a" },
      canvas: { query: async () => ({ status: 200, body: {
        profile, payload: composedPayload(actor, profile), activeContextState: "not_requested",
        activeScope: mismatch === "personal" ? "personal" : "team",
        activeTeamId: mismatch === "wrong-team" ? "team-b" : "team-a",
        scopeAccess: { teamIds: mismatch === "missing-access" ? [] : ["team-a"], organization: false },
      } }) },
    });
    expect(result.status).toBe("forbidden");
  });

  it("accepts the verified requested Team scope and denies an ungranted Organization echo", async () => {
    const actor = authority("scope-fixture");
    const profile = configuredProfile(actor);
    for (const scope of ["team", "organization"] as const) {
      const result = await loadProjectionRoute({
        viewPath: "tickets", projectionId: "support", gatewayOrigin: "https://gateway.spineworkspace.com",
        requestHeaders: new Headers(), scope: { scope, teamId: "team-a" },
        canvas: { query: async () => ({ status: 200, body: {
          profile, payload: composedPayload(actor, profile), activeContextState: "not_requested",
          activeScope: scope, activeTeamId: "team-a", scopeAccess: { teamIds: ["team-a"], organization: false },
        } }) },
      });
      expect(result.status).toBe(scope === "team" ? "ready" : "forbidden");
    }
  });

  it.each(["team", "organization"] as const)("does not replace %s work with an unscoped REST result", async (scope) => {
    const actor = authority("scope-fixture");
    const profile = configuredProfile(actor);
    const fetcher = vi.fn(async (url: RequestInfo | URL) => Response.json(
      new URL(String(url)).pathname.endsWith("/profile") ? { profile } : composedPayload(actor, profile)
    ));
    const result = await loadProjectionRoute({
      viewPath: "tickets", projectionId: "support", gatewayOrigin: "https://gateway.test.spineworkspace.com",
      requestHeaders: new Headers({ authorization: "Bearer fixture" }),
      scope: { scope, teamId: scope === "team" ? "fixture-team" : undefined },
      canvas: null, fetcher,
    });
    expect(result.status).toBe("error");
    expect(fetcher).not.toHaveBeenCalled();
  });
});

function authority(tenantId: string): AuthenticatedProjectionContext {
  return {
    tenantId,
    workspaceId: `workspace-${tenantId}`,
    principalId: `principal-${tenantId}`,
    hostname: "support.spineworkspace.com",
    roleIds: ["support-agent"],
    departmentIds: ["support"],
    industryId: null,
    policySnapshotId: `policy-${tenantId}`,
    permissions: ["common:read", "work:read", "context:read", "twin:ask"],
    entitlements: ["support-workbench"],
    effectiveCapabilities: ["support.*", "twin.ask"],
    fieldPolicy: { allowedFieldIds: ["*"], deniedFieldIds: [] },
    contextLimits: {
      maxEntities: 10,
      maxRelationships: 10,
      relationshipDepth: 1,
      maxFields: 20,
      maxContextBytes: 131_072,
    },
    interaction: {
      materialSignal: false,
      pendingProposalId: null,
      canApprovePendingProposal: false,
    },
    executableBindings: [],
  };
}

function configuredProfile(
  authenticated: AuthenticatedProjectionContext,
  activeEntityId: string | null = null
) {
  return {
    status: "configured",
    projectionId: "support",
    dimensions: {
      tenantId: authenticated.tenantId,
      workspaceId: authenticated.workspaceId,
      principalId: authenticated.principalId,
      hostname: authenticated.hostname,
      roleIds: authenticated.roleIds,
      departmentIds: authenticated.departmentIds,
      industryId: null,
      activeEntityId,
      activeWorkId: null,
      policySnapshotId: authenticated.policySnapshotId,
    },
    navigation: {
      common: [],
      work: [
        {
          id: "tickets",
          label: "Tickets",
          path: "tickets",
          kind: "table",
          entity: "ticket",
          description: "Tickets",
        },
      ],
      ecosystem: [],
      platform: [],
    },
    selectedView: {
      id: "tickets",
      label: "Tickets",
      path: "tickets",
      kind: "table",
      entity: "ticket",
      description: "Tickets",
    },
    fieldVisibility: [],
    contextLimits: authenticated.contextLimits,
    capabilities: [],
    skills: [],
    agents: [],
    workflows: [],
    pipelines: [],
    interactionPolicy: {
      placement: "contextual",
      globalSticky: false,
      twinState: "silent",
      controls: [
        {
          id: "ask-twin",
          label: "Ask your Twin",
          visible: true,
          enabled: true,
        },
      ],
    },
  };
}

function composedPayload(
  authenticated: AuthenticatedProjectionContext,
  profile: ReturnType<typeof configuredProfile>
) {
  const stamp = "2026-08-09T08:00:00.000Z";
  const provenance = {
    spine_read_at: stamp,
    knowledge_read_at: stamp,
    signals_read_at: stamp,
    composed_at: stamp,
    projection_version: "1",
    source_tenants: [authenticated.tenantId],
    entity_counts: {},
    signal_counts: {},
    knowledge_topics: 0,
    compose_duration_ms: 1,
    cache_hits: [],
    cache_misses: [],
  };
  const knowledge = {
    topic_summaries: [],
    learnings: [],
    recent_conversations: [],
    embeddings_available: false,
  };
  return {
    workbench: {
      workspace_id: authenticated.workspaceId,
      tenant_id: authenticated.tenantId,
      projection_id: "support",
      department: "support",
      domain: "SERVICE",
      profile,
      entities: {},
      relationships: [],
      timeline: [],
      memory: [],
      knowledge,
      signals: [],
      capabilities: [],
      governance: [],
      actions: [],
      twinContext: {
        department: "support",
        domain: "SERVICE",
        entities: [],
        relationships: [],
        signals: [],
        memory: [],
        knowledge,
        recent_proposals: [],
        active_capabilities: [],
        governance_summary: [],
      },
      readiness: {
        department: "support",
        overall_score: 0,
        overall_state: "off",
        buckets: [],
        calculated_at: stamp,
      },
      provenance,
      composed_at: stamp,
      composed_by: "projection-engine",
      projection_version: "1",
    },
    metadata: provenance,
  };
}

function contextBundle(authenticated: AuthenticatedProjectionContext, entityId: string) {
  const stamp = "2026-08-09T08:00:00.000Z";
  return {
    contextId: "context-ticket-1",
    tenantId: authenticated.tenantId,
    principal: {
      principalId: authenticated.principalId,
      workspaceId: authenticated.workspaceId,
      sessionId: "session-1",
      roles: authenticated.roleIds,
      permissions: authenticated.permissions,
    },
    projection: {
      projectionId: "support",
      viewId: "tickets",
      requestedScopes: ["entity", "evidence", "capabilities"],
      relationshipTraversal: { requested: 1, applied: 1, maximum: 2 },
    },
    selection: { entityId, entityType: "ticket", fields: {} },
    entityContext: {},
    entity360: null,
    formation: {},
    knowledge: { items: [], completeness: "none", missingSources: [] },
    memory: { session: [], user: [], work: [], entity: [], organization: [] },
    evidence: { items: [], aiOutputs: [] },
    capabilities: [],
    policy: {},
    freshness: { status: "recent", sources: [] },
    uncertainty: { items: [], unresolvedLinkCount: 0 },
    returnState: {
      route: "/work/tickets",
      projectionId: "support",
      selectionId: entityId,
      ownerId: entityId,
    },
    expiresAt: "2026-08-09T09:00:00.000Z",
    composedAt: stamp,
  };
}

describe("authorized URL entity selection", () => {
  function fixture() {
    const actor = authority("selected-tenant");
    const profile = configuredProfile(actor, "ticket-a");
    const payload = composedPayload(actor, profile);
    Object.assign(payload.workbench.entities, {
      support_case: [{
        id: "ticket-b", entity_type: "support_case", name: "Authorized case",
        tenant_id: actor.tenantId, metadata: {},
        created_at: "2026-08-09T08:00:00.000Z", updated_at: "2026-08-09T08:00:00.000Z",
      }],
    });
    const context = {
      ...contextBundle(actor, "ticket-b"),
      principal: { ...contextBundle(actor, "ticket-b").principal, workspaceId: actor.workspaceId },
      selection: { entityId: "ticket-b", entityType: "support_case", fields: {} },
    };
    return { actor, profile, payload, context };
  }

  it.each(["rest", "rpc", "my-work"] as const)("replaces prior context through %s only after checking the authorized slice", async (transport) => {
    const { actor, profile, payload, context } = fixture();
    const requests: Array<{ path: string; init?: RequestInit }> = [];
    const fetcher: typeof fetch = async (input, init) => {
      const path = new URL(String(input)).pathname;
      requests.push({ path, init });
      if (path.endsWith("/profile")) return Response.json({ profile });
      if (path.includes("/compose/")) return Response.json(payload);
      return Response.json(context);
    };
    const canvas = transport === "rest" ? null : {
      query: async () => ({ status: 200, body: {
        profile, payload, activeContext: contextBundle(actor, "ticket-a"), activeContextState: "available",
      } }),
    };
    const input = {
      viewPath: "tickets", requestHeaders: new Headers({ authorization: "Bearer verified-session", "x-tenant-id": "attacker" }),
      gatewayOrigin: "https://gateway.spineworkspace.com", selection: { entityId: "ticket-b" }, fetcher, canvas,
    };
    const result = transport === "my-work" ? await loadMyWorkProjection(input) : await loadProjectionRoute(input);
    expect(result.status).toBe("ready");
    if (result.status !== "ready") throw new Error("Expected authorized selection");
    expect(result.activeContextState).toBe("available");
    expect(result.activeContext?.selection.entityId).toBe("ticket-b");
    expect(result.profile.dimensions.activeEntityId).toBe("ticket-a");
    expect(result.authorityKey).not.toContain(":entity:");
    const contextReads = requests.filter(({ path }) => path.endsWith("context:fetch"));
    expect(contextReads).toHaveLength(1);
    expect(JSON.parse(String(contextReads[0].init?.body))).toMatchObject({
      projection: { projectionId: "support", viewId: "tickets" },
      selection: { entityId: "ticket-b", entityType: "support_case" },
    });
    const headers = new Headers(contextReads[0].init?.headers);
    expect(headers.get("authorization")).toBe("Bearer verified-session");
    expect(headers.has("x-tenant-id")).toBe(false);
  });

  it("denies a requested entity outside the authorized compose slice without fetching it", async () => {
    const { profile, payload } = fixture();
    const fetcher = vi.fn(async (input: RequestInfo | URL) => String(input).includes("/profile") ? Response.json({ profile }) : Response.json(payload));
    const result = await loadProjectionRoute({
      viewPath: "tickets", requestHeaders: new Headers(), gatewayOrigin: "https://gateway.spineworkspace.com",
      selection: { entityId: "unscoped-secret" }, fetcher,
    });
    expect(result.status).toBe("forbidden");
    expect(fetcher.mock.calls.some(([url]) => String(url).includes("context:fetch"))).toBe(false);
  });

  it.each(["entity", "type", "tenant", "principal", "workspace", "projection", "view"] as const)("rejects a context with mismatched %s authority", async (dimension) => {
    const { profile, payload, context } = fixture();
    if (dimension === "entity") context.selection.entityId = "ticket-a";
    if (dimension === "type") context.selection.entityType = "account";
    if (dimension === "tenant") context.tenantId = "other-tenant";
    if (dimension === "principal") context.principal.principalId = "other-principal";
    if (dimension === "workspace") context.principal.workspaceId = "other-workspace";
    if (dimension === "projection") context.projection.projectionId = "sales";
    if (dimension === "view") context.projection.viewId = "dashboard";
    const result = await loadProjectionRoute({
      viewPath: "tickets", requestHeaders: new Headers(), gatewayOrigin: "https://gateway.spineworkspace.com",
      selection: { entityId: "ticket-b" },
      fetcher: async (input) => String(input).includes("/profile") ? Response.json({ profile })
        : String(input).includes("/compose/") ? Response.json(payload) : Response.json(context),
    });
    expect(result.status).toBe("forbidden");
  });

  it.each(["failed", "malformed", "missing-workspace", "denied"] as const)("never retains the previous RPC owner after a %s selected-context read", async (state) => {
    const { actor, profile, payload, context } = fixture();
    const response = state === "failed" ? new Response(null, { status: 503 })
      : state === "denied" ? new Response(null, { status: 403 })
      : state === "malformed" ? Response.json({ broken: true })
      : Response.json({ ...context, principal: { ...context.principal, workspaceId: undefined } });
    const result = await loadProjectionRoute({
      viewPath: "tickets", requestHeaders: new Headers(), gatewayOrigin: "https://gateway.spineworkspace.com",
      selection: { entityId: "ticket-b" }, fetcher: async () => response,
      canvas: { query: async () => ({ status: 200, body: {
        profile, payload, activeContext: contextBundle(actor, "ticket-a"), activeContextState: "available",
      } }) },
    });
    if (state === "denied") expect(result.status).toBe("forbidden");
    else {
      expect(result.status).toBe("ready");
      if (result.status !== "ready") throw new Error("Expected context unavailable");
      expect(result.activeContext).toBeNull();
      expect(result.activeContextState).toBe(state === "malformed" ? "malformed" : "unavailable");
    }
  });
});

describe("default profile entity context authority", () => {
  it.each(["rest", "rpc"] as const)("withholds malformed KPI context on %s while preserving the authorized Work view", async (transport) => {
    const actor = authority("malformed-business-context");
    const profile = configuredProfile(actor, "ticket-a");
    const payload = composedPayload(actor, profile);
    const context = {
      ...contextBundle(actor, "ticket-a"),
      businessContext: { chainComplete: false, source: "projection_engine", kpis: { length: 1 } },
    };
    const result = await loadProjectionRoute({
      viewPath: "tickets", requestHeaders: new Headers(), gatewayOrigin: "https://gateway.spineworkspace.com",
      canvas: transport === "rpc" ? { query: async () => ({ status: 200, body: { profile, payload, activeContext: context, activeContextState: "available" } }) } : null,
      fetcher: async (input) => String(input).includes("/profile") ? Response.json({ profile })
        : String(input).includes("/compose/") ? Response.json(payload) : Response.json(context),
    });
    expect(result.status).toBe("ready");
    if (result.status !== "ready") throw new Error("Expected the authorized Work view to remain available");
    expect(result.payload).toEqual(payload);
    expect(result.activeContext).toBeNull();
    expect(result.activeContextState).toBe("malformed");
  });

  it.each(["rest", "rpc"] as const)("accepts a matching default context on %s without changing the composition identity", async (transport) => {
    const actor = authority("default-context");
    const profile = configuredProfile(actor, "ticket-a");
    const payload = composedPayload(actor, profile);
    const context = contextBundle(actor, "ticket-a");
    const result = await loadProjectionRoute({
      viewPath: "tickets", requestHeaders: new Headers(), gatewayOrigin: "https://gateway.spineworkspace.com",
      canvas: transport === "rpc" ? { query: async () => ({ status: 200, body: { profile, payload, activeContext: context, activeContextState: "available" } }) } : null,
      fetcher: async (input) => String(input).includes("/profile") ? Response.json({ profile })
        : String(input).includes("/compose/") ? Response.json(payload) : Response.json(context),
    });
    expect(result.status).toBe("ready");
    if (result.status !== "ready") throw new Error("Expected trusted context");
    expect(result.activeContextState).toBe("available");
    expect(result.activeContext?.selection.entityId).toBe("ticket-a");
    expect(result.authorityKey).not.toContain(":entity:");
  });

  it.each(["rest", "rpc"] as const)("rejects mismatched default context dimensions on %s", async (transport) => {
    for (const field of ["tenant", "principal", "workspace", "projection", "view", "entity", "type", "return-owner"] as const) {
      const actor = authority("default-context");
      const profile = configuredProfile(actor, "ticket-a");
      const payload = composedPayload(actor, profile);
      const context = contextBundle(actor, "ticket-a");
      if (field === "tenant") context.tenantId = "other";
      if (field === "principal") context.principal.principalId = "other";
      if (field === "workspace") context.principal.workspaceId = "other";
      if (field === "projection") context.projection.projectionId = "other";
      if (field === "view") context.projection.viewId = "other";
      if (field === "entity") context.selection.entityId = "other";
      if (field === "type") context.selection.entityType = "other";
      if (field === "return-owner") context.returnState.ownerId = "other";
      const result = await loadProjectionRoute({
        viewPath: "tickets", requestHeaders: new Headers(), gatewayOrigin: "https://gateway.spineworkspace.com",
        canvas: transport === "rpc" ? { query: async () => ({ status: 200, body: { profile, payload, activeContext: context, activeContextState: "available" } }) } : null,
        fetcher: async (input) => String(input).includes("/profile") ? Response.json({ profile })
          : String(input).includes("/compose/") ? Response.json(payload) : Response.json(context),
      });
      expect(result.status, field).toBe("forbidden");
    }
  });

  it.each(["workspace", "view", "profile-owner"] as const)("withholds default context when %s proof is missing", async (field) => {
    const actor = authority("default-context");
    const profile = configuredProfile(actor, field === "profile-owner" ? null : "ticket-a");
    const context = contextBundle(actor, "ticket-a");
    const { workspaceId: _workspace, ...principal } = context.principal;
    const { viewId: _view, ...projection } = context.projection;
    const result = await loadProjectionRoute({
      viewPath: "tickets", requestHeaders: new Headers(), gatewayOrigin: "https://gateway.spineworkspace.com",
      canvas: { query: async () => ({ status: 200, body: { profile, payload: composedPayload(actor, profile),
        activeContext: { ...context, principal: field === "workspace" ? principal : context.principal, projection: field === "view" ? projection : context.projection }, activeContextState: "available" } }) },
    });
    expect(result.status).toBe("ready");
    if (result.status !== "ready") throw new Error("Expected withheld context");
    expect(result.activeContext).toBeNull();
    expect(result.activeContextState).toBe("unavailable");
  });
});

describe("verified Work context continuity", () => {
  function fixture() {
    const actor = authority("work-context");
    const profile = configuredProfile(actor, "ticket-a");
    const payload = composedPayload(actor, profile);
    Object.assign(payload.workbench.entities, { ticket: ["ticket-a", "ticket-b"].map(id => ({
      id, entity_type: "ticket", name: id, tenant_id: actor.tenantId, metadata: {},
      created_at: "2026-08-09T08:00:00.000Z", updated_at: "2026-08-09T08:00:00.000Z",
    })) });
    const context = {
      ...contextBundle(actor, "ticket-b"),
      returnState: { ...contextBundle(actor, "ticket-b").returnState, workId: "work-1" },
      workRoot: { workId: "work-1", title: "Verified work", status: "open", priority: "medium", linkedEntityId: "ticket-b", updatedAt: "2026-08-09T08:00:00.000Z", neighborhood: { entityIds: ["ticket-b"] }, source: "spine_work_item" },
    };
    return { actor, profile, payload, context };
  }

  it.each(["rest", "rpc"] as const)("forwards the Work hint through the existing %s context read and binds the returned root", async (transport) => {
    const { profile, payload, context } = fixture();
    const bodies: Record<string, unknown>[] = [];
    const result = await loadProjectionRoute({
      viewPath: "tickets", requestHeaders: new Headers(), gatewayOrigin: "https://gateway.spineworkspace.com",
      selection: { entityId: "ticket-b", workId: "work-1" },
      canvas: transport === "rpc" ? { query: async () => ({ status: 200, body: { profile, payload, activeContextState: "not_requested" } }) } : null,
      fetcher: async (input, init) => {
        if (String(input).includes("/profile")) return Response.json({ profile });
        if (String(input).includes("/compose/")) return Response.json(payload);
        bodies.push(JSON.parse(String(init?.body)));
        return Response.json(context);
      },
    });
    expect(bodies).toEqual([expect.objectContaining({ workId: "work-1", selection: { entityId: "ticket-b", entityType: "ticket" }, returnState: expect.objectContaining({ workId: "work-1" }) })]);
    expect(result.status).toBe("ready");
    if (result.status !== "ready") throw new Error("Expected verified Work");
    expect(result.workContextState).toBe("available");
    expect(result.activeContext?.workRoot?.workId).toBe("work-1");
    expect(result.profile.dimensions.activeWorkId).toBeNull();
  });

  it("uses the trusted profile owner when only a Work hint is supplied and permits another readable linked entity", async () => {
    const { actor, profile, payload, context } = fixture();
    let body: unknown;
    const result = await loadProjectionRoute({
      viewPath: "tickets", requestHeaders: new Headers(), gatewayOrigin: "https://gateway.spineworkspace.com",
      selection: { workId: "work-1" },
      canvas: { query: async () => ({ status: 200, body: { profile, payload, activeContextState: "not_requested" } }) },
      fetcher: async (_input, init) => { body = JSON.parse(String(init?.body)); return Response.json({ ...contextBundle(actor, "ticket-a"), workRoot: context.workRoot }); },
    });
    expect(body).toMatchObject({ workId: "work-1", selection: { entityId: "ticket-a" } });
    expect(result.status).toBe("ready");
    if (result.status !== "ready") throw new Error("Expected readable Work neighborhood");
    expect(result.workContextState).toBe("available");
  });

  it.each(["work-id", "unreadable-link", "return-work"] as const)("rejects mismatched %s without retaining prior Work context", async (field) => {
    const { profile, payload, context } = fixture();
    if (field === "work-id") context.workRoot.workId = "other-work";
    if (field === "unreadable-link") context.workRoot.linkedEntityId = "unreadable-task";
    if (field === "return-work") context.returnState.workId = "other-work";
    const result = await loadProjectionRoute({
      viewPath: "tickets", requestHeaders: new Headers(), gatewayOrigin: "https://gateway.spineworkspace.com", selection: { entityId: "ticket-b", workId: "work-1" },
      canvas: { query: async () => ({ status: 200, body: { profile, payload, activeContextState: "not_requested" } }) }, fetcher: async () => Response.json(context),
    });
    expect(result.status).toBe("forbidden");
  });

  it("keeps the entity view available while an unresolved Work root stays explicitly unavailable", async () => {
    const { actor, profile, payload } = fixture();
    const result = await loadProjectionRoute({
      viewPath: "tickets", requestHeaders: new Headers(), gatewayOrigin: "https://gateway.spineworkspace.com", selection: { entityId: "ticket-b", workId: "missing-work" },
      canvas: { query: async () => ({ status: 200, body: { profile, payload, activeContextState: "not_requested" } }) }, fetcher: async () => Response.json(contextBundle(actor, "ticket-b")),
    });
    expect(result.status).toBe("ready");
    if (result.status !== "ready") throw new Error("Expected entity view");
    expect(result.activeContextState).toBe("available");
    expect(result.workContextState).toBe("unavailable");
    expect(result.activeContext?.workRoot).toBeUndefined();
  });
});

describe("server projection route loader", () => {
  it("opens My Work on the profile home view and ignores a client tenant", async () => {
    const authenticated = authority("tenant-a");
    const profile = configuredProfile(authenticated);
    const requests: string[] = [];

    const result = await loadMyWorkProjection({
      requestHeaders: new Headers({
        authorization: "Bearer session-token",
        "x-tenant-id": "tenant-attacker",
      }),
      gatewayOrigin: "https://gateway.spineworkspace.com",
      fetcher: async (input, init) => {
        const url = String(input);
        requests.push(url);
        const headers = new Headers(init?.headers);
        expect(headers.has("x-tenant-id")).toBe(false);
        if (url.endsWith("/api/v1/projections/profile")) return Response.json({ profile });
        if (url.includes("/projections/profile")) return Response.json({ profile });
        return Response.json(composedPayload(authenticated, profile));
      },
    });

    expect(result.status).toBe("ready");
    if (result.status !== "ready") throw new Error("Expected My Work to resolve");
    expect(result.view.path).toBe("tickets");
    expect(result.profile.projectionId).toBe("support");
    expect(requests[0]).toBe("https://gateway.spineworkspace.com/api/v1/projections/profile");
    expect(
      requests.filter((url) => url.includes("/api/v1/projections/profile")).length
    ).toBe(1);
    expect(requests).toContain(
      "https://gateway.spineworkspace.com/api/v1/projections/compose/support?view=tickets&projection=support"
    );
  });

  it("starts a general user on the Personal projection when the app host has no department view", async () => {
    const authenticated = authority("tenant-user-ada");
    const personalProfile = {
      ...configuredProfile(authenticated),
      projectionId: "personal",
      selectedView: {
        id: "dashboard",
        label: "Dashboard",
        path: "dashboard",
        kind: "dashboard",
        entity: "personal_metric",
        description: "Personal overview",
      },
    };
    const requests: string[] = [];
    const result = await loadMyWorkProjection({
      requestHeaders: new Headers({ authorization: "Bearer session-token" }),
      gatewayOrigin: "https://gateway.spineworkspace.com",
      fetcher: async (input) => {
        const url = String(input);
        requests.push(url);
        if (url.includes("/compose/")) {
          const composed = composedPayload(authenticated, personalProfile);
          composed.workbench.projection_id = "personal";
          return Response.json(composed);
        }
        if (url.includes("projection=personal")) {
          return Response.json({ profile: personalProfile });
        }
        return Response.json({ profile: { status: "unconfigured", projectionId: null } });
      },
    });
    expect(requests.some((url) => url.includes("projection=personal"))).toBe(true);
    expect(result.status).toBe("ready");
    if (result.status === "ready") expect(result.profile.projectionId).toBe("personal");
  });

  it("honors a lens projection hint (?projection=) before the default app-host profile", async () => {
    const authenticated = authority("tenant-user-ada");
    const serviceProfile = {
      ...configuredProfile(authenticated),
      projectionId: "service",
      selectedView: {
        id: "dashboard",
        label: "Dashboard",
        path: "dashboard",
        kind: "dashboard",
        entity: "service_metric",
        description: "Services overview",
      },
    };
    const requests: string[] = [];
    const result = await loadMyWorkProjection({
      requestHeaders: new Headers({ authorization: "Bearer session-token" }),
      projectionHint: "service",
      gatewayOrigin: "https://gateway.spineworkspace.com",
      fetcher: async (input) => {
        const url = String(input);
        requests.push(url);
        if (url.includes("/compose/service")) {
          const composed = composedPayload(authenticated, serviceProfile);
          composed.workbench.projection_id = "service";
          return Response.json(composed);
        }
        if (url.includes("projection=service")) {
          return Response.json({ profile: serviceProfile });
        }
        return Response.json({ profile: configuredProfile(authenticated) });
      },
    });
    expect(requests.some((url) => url.includes("projection=service"))).toBe(true);
    expect(result.status).toBe("ready");
    if (result.status === "ready") expect(result.profile.projectionId).toBe("service");
  });

  it("uses only the configured Gateway origin and rejects a same-view compose payload from another authority", async () => {
    const profileAuthority = authority("tenant-a");
    const composeAuthority = authority("tenant-b");
    const requests: Array<{ url: string; headers: Headers }> = [];

    const result = await loadProjectionRoute({
      viewPath: "tickets",
      requestHeaders: new Headers({
        authorization: "Bearer session-token",
        cookie: "session=trusted",
        host: "sales.spineworkspace.com",
        origin: "https://sales.spineworkspace.com",
        "x-correlation-id": "correlation-1",
        "x-forwarded-host": "sales.spineworkspace.com",
        "x-forwarded-proto": "https",
        "x-tenant-id": "tenant-attacker",
      }),
      gatewayOrigin: "https://gateway.spineworkspace.com",
      fetcher: async (input, init) => {
        const url = String(input);
        const headers = new Headers(init?.headers);
        requests.push({ url, headers });
        const authenticated = url.includes("/compose/") ? composeAuthority : profileAuthority;
        const profile = configuredProfile(authenticated);
        if (!url.includes("/compose/")) return Response.json({ profile });
        return Response.json(composedPayload(authenticated, profile));
      },
    });

    expect(result).toEqual({
      status: "forbidden",
      message: "The composed projection does not match the resolved server authority.",
    });
    expect(requests.map((request) => request.url)).toEqual([
      "https://gateway.spineworkspace.com/api/v1/projections/profile?view=tickets",
      "https://gateway.spineworkspace.com/api/v1/projections/compose/support?view=tickets",
    ]);
    for (const request of requests) {
      expect(request.headers.get("authorization")).toBe("Bearer session-token");
      expect(request.headers.get("cookie")).toBe("session=trusted");
      expect(request.headers.has("origin")).toBe(false);
      expect(request.headers.get("x-correlation-id")).toBe("correlation-1");
      expect(request.headers.has("x-tenant-id")).toBe(false);
    }
  });

  it("round-trips the trusted selected owner through Gateway context and enables its contextual Twin action", async () => {
    const authenticated = authority("tenant-a");
    const selectedEntityId = "ticket-1";
    const profile = configuredProfile(authenticated, selectedEntityId);
    let contextRequestBody: unknown;

    const result = await loadProjectionRoute({
      viewPath: "tickets",
      requestHeaders: new Headers({ authorization: "Bearer session-token" }),
      gatewayOrigin: "https://gateway.spineworkspace.com",
      fetcher: async (input, init) => {
        const url = String(input);
        if (url.includes("/projections/profile")) return Response.json({ profile });
        if (url.includes("/projections/compose/")) {
          return Response.json(composedPayload(authenticated, profile));
        }
        contextRequestBody = JSON.parse(String(init?.body));
        return Response.json(contextBundle(authenticated, selectedEntityId));
      },
    });

    expect(contextRequestBody).toMatchObject({
      selection: { entityId: selectedEntityId, entityType: "ticket" },
      returnState: {
        route: "/workspace/work/support/tickets",
        projectionId: "support",
        selectionId: selectedEntityId,
        ownerId: selectedEntityId,
      },
    });
    expect(result.status).toBe("ready");
    if (result.status !== "ready") throw new Error("Expected a ready projection route");
    expect(result.activeContextState).toBe("available");
    expect(result.activeContext?.returnState.ownerId).toBe(selectedEntityId);

    const decision = decideContextActions({
      controls: result.profile.interactionPolicy.controls,
      contextBundle: result.activeContext,
      expected: {
        tenantId: authenticated.tenantId,
        principalId: authenticated.principalId,
        projectionId: "support",
        viewId: "tickets",
        selectionId: selectedEntityId,
        selectionType: "ticket",
        returnRoute: "/work/tickets",
        owner: { kind: "record", id: selectedEntityId },
      },
      capabilityIds: [],
      bindings: { askTwin: true },
      now: "2026-08-09T08:30:00.000Z",
    });
    expect(decision.askTwin).toBe("available");
  });

  it("fails closed without a configured Gateway and never derives a credential target from Host", async () => {
    let called = false;
    const result = await loadProjectionRoute({
      viewPath: "deals",
      requestHeaders: new Headers({
        authorization: "Bearer secret",
        cookie: "session=secret",
        host: "attacker.evil.example",
      }),
      gatewayOrigin: "",
      fetcher: async () => {
        called = true;
        return new Response();
      },
    });

    expect(called).toBe(false);
    expect(result).toEqual({
      status: "error",
      message: "The server Gateway target is not configured.",
    });
  });

  it("overlaps compose and context:fetch when activeEntityId is set", async () => {
    const authenticated = authority("tenant-a");
    const selectedEntityId = "ticket-1";
    const profile = configuredProfile(authenticated, selectedEntityId);
    let composeStarted = false;
    let contextStarted = false;
    let overlapped = false;

    const result = await loadProjectionRoute({
      viewPath: "tickets",
      requestHeaders: new Headers({ authorization: "Bearer session-token" }),
      gatewayOrigin: "https://gateway.spineworkspace.com",
      fetcher: async (input) => {
        const url = String(input);
        if (url.includes("/projections/profile")) return Response.json({ profile });
        if (url.includes("/projections/compose/")) {
          composeStarted = true;
          if (contextStarted) overlapped = true;
          return Response.json(composedPayload(authenticated, profile));
        }
        if (url.includes("/context:fetch")) {
          contextStarted = true;
          if (composeStarted) overlapped = true;
          return Response.json(contextBundle(authenticated, selectedEntityId));
        }
        return new Response(null, { status: 404 });
      },
    });

    expect(result.status).toBe("ready");
    expect(overlapped).toBe(true);
  });

  it("reports an upstream route 404 as a Gateway outage rather than a missing Work view", async () => {
    const result = await loadProjectionRoute({
      viewPath: "deals",
      requestHeaders: new Headers({ authorization: "Bearer session-token" }),
      gatewayOrigin: "https://gateway.spineworkspace.com",
      fetcher: async () => new Response("not deployed", { status: 404 }),
    });

    expect(result).toEqual({
      status: "error",
      message: "The server projection profile Gateway route is unavailable.",
    });
  });
});

describe("consolidated canvas read (op:canvas)", () => {
  function canvasBinding(calls: Array<Record<string, unknown>>, respond: (input: {
    op: string;
    bearerToken: string;
    requestOrigin?: string;
    correlationId?: string;
    canvas?: { viewPath?: string; projectionId?: string };
  }) => { status: number; body: unknown }) {
    return {
      query: async (input: Parameters<typeof respond>[0]) => {
        calls.push(input as Record<string, unknown>);
        return respond(input);
      },
    };
  }

  it("answers the whole view with one governed canvas query", async () => {
    const authenticated = authority("tenant-a");
    const profile = configuredProfile(authenticated);
    const calls: Array<Record<string, unknown>> = [];

    const result = await loadProjectionRoute({
      viewPath: "support/tickets",
      requestHeaders: new Headers({ authorization: "Bearer session-token" }),
      gatewayOrigin: "https://gateway.spineworkspace.com",
      canvas: canvasBinding(calls, (input) => {
        expect(input.op).toBe("canvas");
        expect(input.bearerToken).toBe("session-token");
        expect(input.canvas).toEqual({ viewPath: "tickets", projectionId: "support" });
        return {
          status: 200,
          body: {
            profile: { profile },
            payload: composedPayload(authenticated, profile),
            activeContext: null,
            activeContextState: "not_requested",
          },
        };
      }),
    });

    expect(result.status).toBe("ready");
    if (result.status !== "ready") throw new Error("Expected canvas read to resolve");
    expect(result.view.path).toBe("tickets");
    expect(result.profile.projectionId).toBe("support");
    expect(calls).toHaveLength(1);
  });

  it("returns the canvas active context when present", async () => {
    const authenticated = authority("tenant-a");
    const profile = configuredProfile(authenticated, "ticket-1");
    const result = await loadProjectionRoute({
      viewPath: "tickets",
      requestHeaders: new Headers({ authorization: "Bearer session-token" }),
      gatewayOrigin: "https://gateway.spineworkspace.com",
      canvas: canvasBinding([], () => ({
        status: 200,
        body: {
          profile,
          payload: composedPayload(authenticated, profile),
          activeContext: contextBundle(authenticated, "ticket-1"),
          activeContextState: "available",
        },
      })),
    });

    expect(result.status).toBe("ready");
    if (result.status !== "ready") throw new Error("Expected canvas read to resolve");
    expect(result.activeContextState).toBe("available");
    expect(result.activeContext?.contextId).toBe("context-ticket-1");
  });

  it("maps governed denials instead of falling back", async () => {
    const result = await loadProjectionRoute({
      viewPath: "tickets",
      requestHeaders: new Headers({ authorization: "Bearer session-token" }),
      gatewayOrigin: "https://gateway.spineworkspace.com",
      canvas: canvasBinding([], () => ({ status: 403, body: { error: "CANVAS_SESSION_DENIED" } })),
    });
    expect(result.status).toBe("forbidden");
  });

  it("degrades to the multi-read path when the canvas RPC throws", async () => {
    const authenticated = authority("tenant-a");
    const profile = configuredProfile(authenticated);
    const urls: string[] = [];
    const result = await loadProjectionRoute({
      viewPath: "tickets",
      requestHeaders: new Headers({ authorization: "Bearer session-token" }),
      gatewayOrigin: "https://gateway.spineworkspace.com",
      canvas: canvasBinding([], () => {
        throw new Error("rpc down");
      }),
      fetcher: async (input) => {
        const url = String(input);
        urls.push(url);
        if (url.includes("/projections/profile")) return Response.json({ profile });
        if (url.includes("/projections/compose/")) {
          return Response.json(composedPayload(authenticated, profile));
        }
        return new Response(null, { status: 404 });
      },
    });

    expect(result.status).toBe("ready");
    expect(urls.some((u) => u.includes("/projections/profile"))).toBe(true);
    expect(urls.some((u) => u.includes("/projections/compose/"))).toBe(true);
  });

  it("enforces that all domain views bind strictly to the single session tenant and rejects cross-tenant entities", async () => {
    const sessionTenantId = "tenant-customer-zero";
    const authenticated = authority(sessionTenantId);

    // Canonical domain projections verified against single-tenant fabric binding
    const testDomains = ["sales", "support", "finance", "engineering", "marketing"];

    for (const domain of testDomains) {
      const baseProfile = configuredProfile(authenticated);
      const profile = {
        ...baseProfile,
        projectionId: domain,
        dimensions: {
          ...baseProfile.dimensions,
          projectionId: domain,
        },
      };

      // 1. Success case: All entities across domains are bound to the session's single tenant
      const validPayload = composedPayload(authenticated, profile as any);
      validPayload.workbench.projection_id = domain;
      validPayload.workbench.entities = {
        primary: [
          {
            id: `${domain}-1`,
            entity_type: "record",
            name: `${domain} Entity 1`,
            status: "active",
            metadata: {},
            tenant_id: sessionTenantId,
            created_at: "2026-08-09T08:00:00.000Z",
            updated_at: "2026-08-09T08:00:00.000Z",
          } as any,
        ],
      };

      const validResult = await loadProjectionRoute({
        viewPath: "tickets",
        requestHeaders: new Headers({ authorization: "Bearer session-token" }),
        gatewayOrigin: "https://gateway.spineworkspace.com",
        fetcher: async (input) => {
          const url = String(input);
          if (url.includes("/projections/profile")) return Response.json({ profile });
          return Response.json(validPayload);
        },
      });

      expect(validResult.status).toBe("ready");
      if (validResult.status === "ready") {
        expect(validResult.payload.workbench.tenant_id).toBe(sessionTenantId);
        expect(validResult.payload.metadata.source_tenants).toEqual([sessionTenantId]);
      }

      // 2. Rejection case: If an entity from another tenant leaks into ANY domain view, it must be rejected with forbidden
      const contaminatedPayload = composedPayload(authenticated, profile as any);
      contaminatedPayload.workbench.projection_id = domain;
      contaminatedPayload.workbench.entities = {
        primary: [
          {
            id: `${domain}-rogue`,
            entity_type: "record",
            name: `${domain} Rogue Entity`,
            status: "active",
            metadata: {},
            tenant_id: "tenant-other-org", // Leaked from different tenant fabric
            created_at: "2026-08-09T08:00:00.000Z",
            updated_at: "2026-08-09T08:00:00.000Z",
          } as any,
        ],
      };

      const contaminatedResult = await loadProjectionRoute({
        viewPath: "tickets",
        requestHeaders: new Headers({ authorization: "Bearer session-token" }),
        gatewayOrigin: "https://gateway.spineworkspace.com",
        fetcher: async (input) => {
          const url = String(input);
          if (url.includes("/projections/profile")) return Response.json({ profile });
          return Response.json(contaminatedPayload);
        },
      });

      expect(contaminatedResult.status).toBe("forbidden");
      if (contaminatedResult.status === "forbidden") {
        expect(contaminatedResult.message).toBe(
          "The composed projection does not match the resolved server authority."
        );
      }
    }
  });
});
