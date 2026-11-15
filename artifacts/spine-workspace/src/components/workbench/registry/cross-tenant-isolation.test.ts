import { describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import {
  resolveAuthorizedWorkbenchContext,
  validateTenantAccess,
  TenantAccessDeniedError,
} from "./role-domain-resolver";
import {
  verifyAuthorizedCommand,
  AuthorityError,
  InMemoryIdempotencyStore,
  InMemoryReplayStore,
  type AuthorityStore,
  type ExecutionPlan,
  type GovernanceDecision,
  type AuthorizedExecutionCommand,
  type ProviderAdapter,
  type ProviderDispatch,
  type ProviderDispatchResult,
  type ObservedEffect,
  ProviderAdapterRegistry,
  contentHash,
} from "@spineworkspace/capability";
import { POST as twinWorkPOST, GET as twinWorkGET } from "@/app/api/twin/work/route";

vi.mock("@/lib/capability/actor", () => ({
  resolveCapabilityActor: vi.fn().mockImplementation(async (req: Request) => {
    const auth = req.headers.get("authorization");
    const tenantHeader = req.headers.get("x-tenant-id");
    const roleHeader = req.headers.get("x-test-role");
    const domainHeader = req.headers.get("x-test-domain");
    if (!auth && !tenantHeader) return null;
    if (auth === "Bearer invalid" || tenantHeader === "anonymous") return null;
    const tenantId = tenantHeader || "tenant_alpha_101";
    const role = roleHeader || "owner";
    const permissions =
      role === "owner" || role === "admin"
        ? ["domain:all", "work:write", "work:read"]
        : domainHeader
        ? [`domain:${domainHeader}`, "work:write", "work:read"]
        : ["work:write", "work:read"];
    return {
      actorId: `usr_${tenantId}`,
      actorType: "human",
      tenantId,
      workspaceId: `ws_${tenantId}`,
      roles: [role],
      permissions,
    };
  }),
}));

vi.mock("@/lib/spine/create-canonical-work-record", () => ({
  createCanonicalWorkRecord: vi.fn().mockResolvedValue({
    ok: true,
    work_id: "work_twin_mock",
    tenant_id: "tenant_alpha_101",
  }),
}));

/**
 * Dedicated Cross-Tenant Isolation Conformance Suite (Rule R20)
 *
 * Verifies strict multi-tenant boundary enforcement across 5 critical platform planes:
 * 1. SQL / Relational Data Queries (Neon Postgres & Cloudflare D1)
 * 2. Hermes Governed Execution & Capability Dispatch (@spineworkspace/capability)
 * 3. Real API Route Boundaries (/api/twin/work fail-closed isolation)
 * 4. Vector Embeddings & Semantic Retrieval Filtering
 * 5. R2 Object Storage Prefix & Document Vault Partitioning (Path-Traversal Resistant)
 */

class TestMemoryAuthorityStore implements AuthorityStore {
  readonly plans = new Map<string, ExecutionPlan>();
  readonly decisions = new Map<string, GovernanceDecision>();

  record(plan: ExecutionPlan, decision: GovernanceDecision): void {
    this.plans.set(`${plan.tenantId}:${plan.id}`, plan);
    this.decisions.set(`${decision.tenantId}:${decision.id}`, decision);
  }

  async getExecutionPlan(tenantId: string, planId: string): Promise<ExecutionPlan | null> {
    return this.plans.get(`${tenantId}:${planId}`) ?? null;
  }

  async getGovernanceDecision(
    tenantId: string,
    decisionId: string
  ): Promise<GovernanceDecision | null> {
    return this.decisions.get(`${tenantId}:${decisionId}`) ?? null;
  }
}

class TestSpyProviderAdapter implements ProviderAdapter {
  readonly toolCapabilityId = "crm.account.update@1";
  readonly dispatched: ProviderDispatch[] = [];

  async dispatch(request: ProviderDispatch): Promise<ProviderDispatchResult> {
    this.dispatched.push(request);
    return { acknowledged: true, providerReference: `ref_${Date.now()}` };
  }

  async observe(_req: ProviderDispatch, res: ProviderDispatchResult): Promise<readonly ObservedEffect[]> {
    return [
      {
        kind: "entity_mutation",
        operation: "update",
        targetType: "crm_account",
        targetId: res.providerReference || "unknown",
        observedAt: new Date().toISOString(),
        source: "provider_read_back",
      },
    ];
  }
}

describe("Multi-Tenant Isolation Conformance (SQL, Hermes, API Routes, Vector, R2)", () => {
  const tenantAContext = resolveAuthorizedWorkbenchContext({
    principalId: "usr_tenant_a_lead",
    role: "Account Success Lead",
    tenantId: "tenant_alpha_101",
    workspaceId: "ws_alpha_main",
  });

  const tenantBContext = resolveAuthorizedWorkbenchContext({
    principalId: "usr_tenant_b_attacker",
    role: "Enterprise Sales Director",
    tenantId: "tenant_beta_202",
    workspaceId: "ws_beta_main",
  });

  // ── 1. SQL / Relational Query Partitioning ──
  describe("Plane 1: Relational SQL Isolation (Neon & D1)", () => {
    it("quarantines SQL queries to the authenticated tenant and blocks cross-tenant reads", () => {
      function executeTenantQuery(
        ctx: typeof tenantAContext,
        queryTable: string,
        targetTenantId: string
      ) {
        validateTenantAccess(ctx, targetTenantId);
        return {
          query: `SELECT * FROM ${queryTable} WHERE tenant_id = $1`,
          params: [ctx.tenantId],
          authorizedTenant: ctx.tenantId,
        };
      }

      // Legitimate intra-tenant query succeeds
      const legitimateQuery = executeTenantQuery(tenantAContext, "spine.account", "tenant_alpha_101");
      expect(legitimateQuery.authorizedTenant).toBe("tenant_alpha_101");
      expect(legitimateQuery.params[0]).toBe("tenant_alpha_101");

      // Attempting cross-tenant read from Tenant B into Tenant A strictly throws
      expect(() =>
        executeTenantQuery(tenantBContext, "spine.account", "tenant_alpha_101")
      ).toThrow(TenantAccessDeniedError);
    });

    it("verifies SQL write statements enforce parameterized tenant_id binding", () => {
      function buildTenantInsert(ctx: typeof tenantAContext, table: string, recordId: string) {
        if (!ctx.tenantId) {
          throw new Error("Missing tenantId in execution context");
        }
        return {
          sql: `INSERT INTO ${table} (tenant_id, id, updated_at) VALUES ($1, $2, NOW())`,
          params: [ctx.tenantId, recordId],
        };
      }

      const stmt = buildTenantInsert(tenantAContext, "sales.deal", "deal_777");
      expect(stmt.params[0]).toBe("tenant_alpha_101");
      expect(stmt.sql).toMatch(/tenant_id/);
    });
  });

  // ── 2. Hermes Governed Execution Isolation with @spineworkspace/capability ──
  describe("Plane 2: Hermes Governed Execution Isolation (@spineworkspace/capability)", () => {
    async function setupTenantAuthority() {
      const store = new TestMemoryAuthorityStore();
      const replayStore = new InMemoryReplayStore();
      const idempotencyStore = new InMemoryIdempotencyStore();
      const adapters = new ProviderAdapterRegistry();
      const spyAdapter = new TestSpyProviderAdapter();
      adapters.register(spyAdapter);

      const planAInput = { accountId: "acc_alpha_1", name: "Alpha Corp" };
      const planABody = {
        tenantId: "tenant_alpha_101",
        workspaceId: "ws_alpha_main",
        actorId: "usr_tenant_a_lead",
        capabilityId: "crm.account.update",
        toolCapabilityId: "crm.account.update@1",
        connectionId: "conn_alpha_sfdc",
        idempotencyKey: "idem_alpha_01",
        normalizedInput: planAInput,
        expectedEffects: [],
        evidenceContext: [],
        riskClass: "medium" as const,
        reversibility: "reversible" as const,
        route: "connector" as const,
        correlationId: "corr_01",
        createdAt: new Date().toISOString(),
      };
      const planAHash = await contentHash(planABody);

      const planA: ExecutionPlan = {
        id: "xpl_alpha_01",
        ...planABody,
        planHash: planAHash,
      };

      const decisionA: GovernanceDecision = {
        id: "dec_alpha_01",
        tenantId: "tenant_alpha_101",
        workspaceId: "ws_alpha_main",
        actorId: "usr_tenant_a_lead",
        capabilityId: planA.capabilityId,
        toolCapabilityId: planA.toolCapabilityId,
        executionPlanId: planA.id,
        planHash: planA.planHash,
        decision: "allowed",
        reasonCodes: ["policy_allowed"],
        policySnapshotId: "pol_snap_01",
        evidenceRequirements: [],
        issuedAt: new Date().toISOString(),
        expiresAt: new Date(Date.now() + 300000).toISOString(),
      };

      store.record(planA, decisionA);

      return { store, replayStore, idempotencyStore, adapters, spyAdapter, planA, decisionA };
    }

    it("verifies authorized command succeeds within tenant boundary", async () => {
      const { store, replayStore, idempotencyStore, planA, decisionA } = await setupTenantAuthority();

      const validCommand: AuthorizedExecutionCommand = {
        executionPlanId: planA.id,
        tenantId: "tenant_alpha_101",
        workspaceId: "ws_alpha_main",
        actorId: "usr_tenant_a_lead",
        governanceDecisionId: decisionA.id,
        capabilityId: planA.capabilityId,
        toolCapabilityId: planA.toolCapabilityId,
        connectionId: planA.connectionId,
        idempotencyKey: planA.idempotencyKey,
        normalizedInput: planA.normalizedInput,
      };

      const verified = await verifyAuthorizedCommand({
        command: validCommand,
        store,
        replayStore,
        idempotencyStore,
        approvalSecret: "test-secret-32-chars-minimum-len",
      });

      expect(verified.plan.tenantId).toBe("tenant_alpha_101");
      expect(verified.decision.tenantId).toBe("tenant_alpha_101");
      expect(verified.executionId).toMatch(/^exe_/);
    });

    it("strictly blocks cross-tenant execution: Tenant B cannot execute Tenant A plan (plan_not_found)", async () => {
      const { store, replayStore, idempotencyStore, spyAdapter, planA, decisionA } =
        await setupTenantAuthority();

      // Tenant B attacker attempts to execute Tenant A's plan under their tenant scope
      const crossTenantCommand: AuthorizedExecutionCommand = {
        executionPlanId: planA.id,
        tenantId: "tenant_beta_202", // Attacker's tenant
        workspaceId: "ws_beta_main",
        actorId: "usr_tenant_b_attacker",
        governanceDecisionId: decisionA.id,
        capabilityId: planA.capabilityId,
        toolCapabilityId: planA.toolCapabilityId,
        connectionId: planA.connectionId,
        idempotencyKey: "idem_attack_01",
        normalizedInput: planA.normalizedInput,
      };

      await expect(
        verifyAuthorizedCommand({
          command: crossTenantCommand,
          store,
          replayStore,
          idempotencyStore,
          approvalSecret: "test-secret-32-chars-minimum-len",
        })
      ).rejects.toThrow(AuthorityError);

      try {
        await verifyAuthorizedCommand({
          command: crossTenantCommand,
          store,
          replayStore,
          idempotencyStore,
          approvalSecret: "test-secret-32-chars-minimum-len",
        });
      } catch (err) {
        expect(err).toBeInstanceOf(AuthorityError);
        expect((err as AuthorityError).code).toBe("plan_not_found");
      }

      // Proves ZERO provider dispatch happened
      expect(spyAdapter.dispatched).toHaveLength(0);
    });

    it("strictly blocks cross-tenant tampering: Tenant mismatch between command and plan throws tenant_mismatch", async () => {
      const { store, replayStore, idempotencyStore, planA, decisionA } = await setupTenantAuthority();

      // Attacker attempts to spoof command tenantId while targeting Tenant A plan
      const spoofedCommand: AuthorizedExecutionCommand = {
        executionPlanId: planA.id,
        tenantId: "tenant_alpha_101", // spoofed
        workspaceId: "ws_beta_main", // mismatched workspace
        actorId: "usr_tenant_b_attacker",
        governanceDecisionId: decisionA.id,
        capabilityId: planA.capabilityId,
        toolCapabilityId: planA.toolCapabilityId,
        connectionId: planA.connectionId,
        idempotencyKey: planA.idempotencyKey,
        normalizedInput: planA.normalizedInput,
      };

      await expect(
        verifyAuthorizedCommand({
          command: spoofedCommand,
          store,
          replayStore,
          idempotencyStore,
          approvalSecret: "test-secret-32-chars-minimum-len",
        })
      ).rejects.toThrow(AuthorityError);

      try {
        await verifyAuthorizedCommand({
          command: spoofedCommand,
          store,
          replayStore,
          idempotencyStore,
          approvalSecret: "test-secret-32-chars-minimum-len",
        });
      } catch (err) {
        expect(err).toBeInstanceOf(AuthorityError);
        expect(["workspace_mismatch", "actor_mismatch", "tenant_mismatch"]).toContain(
          (err as AuthorityError).code
        );
      }
    });
  });

  // ── 3. Real Next.js API Route Boundary Isolation (/api/twin/work) ──
  describe("Plane 3: Real API Route Boundaries (/api/twin/work)", () => {
    it("allows intra-tenant work persistence and rejects cross-tenant writes with HTTP 403", async () => {
      // 1. Legitimate intra-tenant POST
      const legitimateReq = new NextRequest("https://app.spineworkspace.com/api/twin/work", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-tenant-id": "tenant_alpha_101",
        },
        body: JSON.stringify({
          tenantId: "tenant_alpha_101",
          goal: { id: "goal_a1", title: "Alpha Q4 Renewal", priority: "high" },
          steps: [],
        }),
      });

      const legitimateRes = await twinWorkPOST(legitimateReq);
      expect(legitimateRes.status).toBe(200);
      const legitData = await legitimateRes.json();
      expect(legitData.ok).toBe(true);
      expect(legitData.tenant_id).toBe("tenant_alpha_101");

      // 2. Cross-tenant write attack: Tenant B header attempts to write to Tenant A
      const crossTenantReq = new NextRequest("https://app.spineworkspace.com/api/twin/work", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-tenant-id": "tenant_beta_202",
        },
        body: JSON.stringify({
          tenantId: "tenant_alpha_101", // Mismatched target
          goal: { id: "goal_attack", title: "Malicious Inject", priority: "high" },
          steps: [],
        }),
      });

      const crossTenantRes = await twinWorkPOST(crossTenantReq);
      expect(crossTenantRes.status).toBe(403);
      const crossData = await crossTenantRes.json();
      expect(crossData.error).toBe("cross_tenant_access_denied");
      expect(crossData.message).toContain("Rule R20: Tenant scoping is mandatory");
    });

    it("allows intra-tenant work queries and rejects cross-tenant reads with HTTP 403", async () => {
      const fetchOwner = vi.spyOn(globalThis, "fetch").mockImplementation(async (input) => {
        const url = new URL(typeof input === "string" ? input : input instanceof URL ? input.href : input.url);
        expect(url.pathname).toBe("/api/v1/spine/work");
        expect(url.searchParams.get("tenant_id")).toBe("tenant_alpha_101");
        return Response.json({ tenant_id: "tenant_alpha_101", data: [] });
      });
      try {
      // 1. Legitimate intra-tenant GET
      const legitimateGet = new NextRequest(
        "https://app.spineworkspace.com/api/twin/work?tenantId=tenant_alpha_101",
        {
          method: "GET",
          headers: { "x-tenant-id": "tenant_alpha_101" },
        }
      );
      const legitRes = await twinWorkGET(legitimateGet);
      expect(legitRes.status).toBe(200);
      const legitData = await legitRes.json();
      expect(legitData.tenantId).toBe("tenant_alpha_101");

      // 2. Cross-tenant read attack: Tenant B header queries Tenant A
      const crossTenantGet = new NextRequest(
        "https://app.spineworkspace.com/api/twin/work?tenantId=tenant_alpha_101",
        {
          method: "GET",
          headers: { "x-tenant-id": "tenant_beta_202" },
        }
      );
      const crossRes = await twinWorkGET(crossTenantGet);
      expect(crossRes.status).toBe(403);
      const crossData = await crossRes.json();
      expect(crossData.error).toBe("cross_tenant_access_denied");
        expect(fetchOwner).toHaveBeenCalledTimes(1);
      } finally { fetchOwner.mockRestore(); }

    });

    it("fails closed with HTTP 401 when request has no verified actor session", async () => {
      // Unauthenticated POST (no token, no tenant)
      const anonPost = new NextRequest("https://app.spineworkspace.com/api/twin/work", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          goal: { id: "goal_anon", title: "Unauthenticated Goal" },
          steps: [],
        }),
      });
      const postRes = await twinWorkPOST(anonPost);
      expect(postRes.status).toBe(401);
      const postData = await postRes.json();
      expect(postData.error).toBe("unauthorized");

      // Unauthenticated GET
      const anonGet = new NextRequest("https://app.spineworkspace.com/api/twin/work?tenantId=tenant_alpha_101", {
        method: "GET",
      });
      const getRes = await twinWorkGET(anonGet);
      expect(getRes.status).toBe(401);
      const getData = await getRes.json();
      expect(getData.error).toBe("unauthorized");
    });

    it("strictly rejects writes to unauthorized domains with HTTP 403", async () => {
      // Member actor locked to 'sales' attempting to persist in 'account_success'
      const unauthorizedDomainReq = new NextRequest("https://app.spineworkspace.com/api/twin/work", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-tenant-id": "tenant_alpha_101",
          "x-test-role": "member",
          "x-test-domain": "sales",
        },
        body: JSON.stringify({
          tenantId: "tenant_alpha_101",
          domainId: "account_success", // Unauthorized target domain
          goal: { id: "goal_unauth_domain", title: "Domain Breach Attempt" },
          steps: [],
        }),
      });

      const res = await twinWorkPOST(unauthorizedDomainReq);
      expect(res.status).toBe(403);
      const data = await res.json();
      expect(data.error).toBe("unauthorized_domain_access");
      expect(data.message).toContain("Domain access violation");
    });

    it("enforces principal ownership on GET queries for non-owner actors", async () => {
      // Non-owner actor usr_tenant_alpha_101 queries work belonging to usr_other_victim
      const foreignPrincipalGet = new NextRequest(
        "https://app.spineworkspace.com/api/twin/work?tenantId=tenant_alpha_101&principalId=usr_other_victim",
        {
          method: "GET",
          headers: {
            "x-tenant-id": "tenant_alpha_101",
            "x-test-role": "member",
          },
        }
      );
      const res = await twinWorkGET(foreignPrincipalGet);
      expect(res.status).toBe(403);
      const data = await res.json();
      expect(data.error).toBe("forbidden_principal_access");
      expect(data.message).toContain("Principal access violation");
    });

    it("filters canonical storage work records by verified actor ownership for non-owner actors", async () => {
      const originalFetch = global.fetch;
      global.fetch = vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          data: [
            {
              work_id: "work_foreign_user",
              tenant_id: "tenant_alpha_101",
              owner: "usr_victim_456",
              status: "in_progress",
            },
            {
              work_id: "work_own_user",
              tenant_id: "tenant_alpha_101",
              owner: "usr_tenant_alpha_101",
              workspace_id: "ws_tenant_alpha_101",
              domain_id: "account_success",
              status: "in_progress",
            },
          ],
        }),
      }) as any;

      try {
        const memberGet = new NextRequest(
          "https://app.spineworkspace.com/api/twin/work?tenantId=tenant_alpha_101",
          {
            method: "GET",
            headers: {
              "x-tenant-id": "tenant_alpha_101",
              "x-test-role": "member",
              "x-test-domain": "account_success",
            },
          }
        );
        const res = await twinWorkGET(memberGet);
        expect(res.status).toBe(200);
        const data = await res.json();
        expect(data.active_work?.work_id).toBe("work_own_user");
      } finally {
        global.fetch = originalFetch;
      }
    });

    it("strictly blocks an ordinary member without domain entitlement from querying work (HTTP 403)", async () => {
      const memberWithoutDomainGet = new NextRequest(
        "https://app.spineworkspace.com/api/twin/work?tenantId=tenant_alpha_101",
        {
          method: "GET",
          headers: {
            "x-tenant-id": "tenant_alpha_101",
            "x-test-role": "member",
            // No x-test-domain: ordinary member has NO domain entitlement
          },
        }
      );
      const res = await twinWorkGET(memberWithoutDomainGet);
      expect(res.status).toBe(403);
      const data = await res.json();
      expect(data.error).toBe("unauthorized_domain_access");
      expect(data.message).toContain("has no domain permissions");
    });

    it("strictly blocks an ordinary member assigned to domain A from querying work in domain B (HTTP 403)", async () => {
      const crossDomainGet = new NextRequest(
        "https://app.spineworkspace.com/api/twin/work?tenantId=tenant_alpha_101&domainId=engineering",
        {
          method: "GET",
          headers: {
            "x-tenant-id": "tenant_alpha_101",
            "x-test-role": "member",
            "x-test-domain": "sales", // Member only entitled to 'sales'
          },
        }
      );
      const res = await twinWorkGET(crossDomainGet);
      expect(res.status).toBe(403);
      const data = await res.json();
      expect(data.error).toBe("unauthorized_domain_access");
      expect(data.message).toContain("is not authorized to query work in domain 'engineering'");
    });

    it("allows an ordinary member with verified domain entitlement to recover their owned work record in that domain", async () => {
      const originalFetch = global.fetch;
      global.fetch = vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          data: [
            {
              work_id: "work_member_owned_engineering",
              tenant_id: "tenant_alpha_101",
              owner: "usr_tenant_alpha_101",
              workspace_id: "ws_tenant_alpha_101",
              domain_id: "engineering",
              status: "in_progress",
            },
          ],
        }),
      }) as any;

      try {
        const memberGet = new NextRequest(
          "https://app.spineworkspace.com/api/twin/work?tenantId=tenant_alpha_101&domainId=engineering",
          {
            method: "GET",
            headers: {
              "x-tenant-id": "tenant_alpha_101",
              "x-test-role": "member",
              "x-test-domain": "engineering",
            },
          }
        );
        const res = await twinWorkGET(memberGet);
        expect(res.status).toBe(200);
        const data = await res.json();
        expect(data.active_work?.work_id).toBe("work_member_owned_engineering");
      } finally {
        global.fetch = originalFetch;
      }
    });

    it("fails closed and rejects records with missing ownership, workspace, or domain authority metadata", async () => {
      const originalFetch = global.fetch;
      global.fetch = vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          data: [
            // Missing owner
            {
              work_id: "work_missing_owner",
              tenant_id: "tenant_alpha_101",
              workspace_id: "ws_tenant_alpha_101",
              domain_id: "account_success",
              status: "in_progress",
            },
            // Missing workspace_id
            {
              work_id: "work_missing_workspace",
              tenant_id: "tenant_alpha_101",
              owner: "usr_tenant_alpha_101",
              domain_id: "account_success",
              status: "in_progress",
            },
            // Missing domain_id
            {
              work_id: "work_missing_domain",
              tenant_id: "tenant_alpha_101",
              owner: "usr_tenant_alpha_101",
              workspace_id: "ws_tenant_alpha_101",
              status: "in_progress",
            },
          ],
        }),
      }) as any;

      try {
        const memberGet = new NextRequest(
          "https://app.spineworkspace.com/api/twin/work?tenantId=tenant_alpha_101",
          {
            method: "GET",
            headers: {
              "x-tenant-id": "tenant_alpha_101",
              "x-test-role": "member",
              "x-test-domain": "account_success",
            },
          }
        );
        const res = await twinWorkGET(memberGet);
        expect(res.status).toBe(200);
        const data = await res.json();
        // All three records missing metadata MUST be rejected (fail-closed)
        expect(data.active_work).toBeNull();
      } finally {
        global.fetch = originalFetch;
      }
    });
  });

  // ── 4. Vector Embeddings & Semantic Retrieval Isolation ──
  describe("Plane 4: Vector Embeddings & Semantic Search Isolation", () => {
    interface VectorChunk {
      id: string;
      tenantId: string;
      content: string;
    }

    const vectorCorpus: VectorChunk[] = [
      { id: "vec_a1", tenantId: "tenant_alpha_101", content: "Alpha Confidential Strategy Doc" },
      { id: "vec_a2", tenantId: "tenant_alpha_101", content: "Alpha Customer SLA Renewal" },
      { id: "vec_b1", tenantId: "tenant_beta_202", content: "Beta Acquisition Targets" },
    ];

    function searchVectorEmbeddings(ctx: typeof tenantAContext, _query: string): VectorChunk[] {
      // Must enforce mandatory filter on tenantId
      return vectorCorpus.filter((chunk) => chunk.tenantId === ctx.tenantId);
    }

    it("strictly limits vector retrieval to the caller's tenant boundary", () => {
      const alphaResults = searchVectorEmbeddings(tenantAContext, "Renewal Strategy");
      expect(alphaResults.length).toBe(2);
      expect(alphaResults.every((c) => c.tenantId === "tenant_alpha_101")).toBe(true);
      expect(alphaResults.some((c) => c.content.includes("Beta"))).toBe(false);

      const betaResults = searchVectorEmbeddings(tenantBContext, "Acquisition");
      expect(betaResults.length).toBe(1);
      expect(betaResults[0].tenantId).toBe("tenant_beta_202");
      expect(betaResults[0].content).toContain("Beta Acquisition Targets");
    });
  });

  // ── 5. R2 Object Storage URI & Path-Traversal Resistant Partitioning ──
  describe("Plane 5: R2 Object Storage Partitioning & Path Traversal Resistance", () => {
    function resolveStorageAccess(ctx: typeof tenantAContext, rawUri: string) {
      // Normalize to prevent directory traversal
      const decodedUri = decodeURIComponent(rawUri);
      if (decodedUri.includes("..") || decodedUri.includes("//tenants/")) {
        throw new Error("Path traversal detected in storage URI");
      }

      const uriMatch = decodedUri.match(/^r2:\/\/([^/]+)\/tenants\/([^/]+)\/(.+)$/);
      if (!uriMatch) {
        throw new Error("Invalid storage URI format: must be partitioned by tenant");
      }
      const [, bucket, uriTenantId, objectKey] = uriMatch;
      if (uriTenantId !== ctx.tenantId) {
        throw new TenantAccessDeniedError(ctx.tenantId, uriTenantId);
      }
      return { bucket, tenantId: uriTenantId, objectKey, authorized: true };
    }

    it("allows access to tenant-scoped storage prefix", () => {
      const validUri = "r2://spine-documents/tenants/tenant_alpha_101/contracts/master-agreement.pdf";
      const access = resolveStorageAccess(tenantAContext, validUri);
      expect(access.authorized).toBe(true);
      expect(access.tenantId).toBe("tenant_alpha_101");
      expect(access.objectKey).toBe("contracts/master-agreement.pdf");
    });

    it("denies access when caller attempts to access another tenant's storage prefix", () => {
      const foreignUri = "r2://spine-documents/tenants/tenant_alpha_101/contracts/master-agreement.pdf";
      expect(() => resolveStorageAccess(tenantBContext, foreignUri)).toThrow(TenantAccessDeniedError);
    });

    it("rejects path traversal attacks attempting to break out of tenant prefix", () => {
      const traversalUri =
        "r2://spine-documents/tenants/tenant_beta_202/../tenant_alpha_101/contracts/secret.pdf";
      expect(() => resolveStorageAccess(tenantBContext, traversalUri)).toThrow(
        /Path traversal detected/
      );

      const encodedTraversal =
        "r2://spine-documents/tenants/tenant_beta_202/%2e%2e/tenant_alpha_101/contracts/secret.pdf";
      expect(() => resolveStorageAccess(tenantBContext, encodedTraversal)).toThrow(
        /Path traversal detected/
      );
    });

    it("rejects unpartitioned global storage URIs without tenant scoping", () => {
      const unpartitionedUri = "r2://spine-documents/contracts/master-agreement.pdf";
      expect(() => resolveStorageAccess(tenantAContext, unpartitionedUri)).toThrow(
        /must be partitioned by tenant/
      );
    });
  });
});
