import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import {
  getOrganizations,
  getUsers,
  getWorkspaces,
  getConnectors,
  getMcpServers,
  getEstateStatus,
  getPendingApprovals,
  decideProposal,
  getEstateOverview,
  getConsoleContext,
} from "./estate-api";

describe("estate-api truthful governance contracts", () => {
  const originalFetch = globalThis.fetch;

  beforeEach(() => {
    vi.restoreAllMocks();
  });

  afterEach(() => {
    globalThis.fetch = originalFetch;
  });

  describe("getOrganizations", () => {
    it("preserves genuine tenantId without renaming iw-customer-zero or inventing plans", async () => {
      globalThis.fetch = vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        json: async () => ({
          tenantId: "iw-customer-zero",
          state: "ready",
          entitlement: "unknown",
          generatedAt: "2026-10-16T12:00:00.000Z",
        }),
      } as any);

      const orgs = await getOrganizations();
      expect(orgs).toHaveLength(1);
      expect(orgs[0].id).toBe("iw-customer-zero");
      expect(orgs[0].name).toBe("iw-customer-zero"); // NEVER renamed to "Customer Zero"
      expect(orgs[0].plan).toBeUndefined(); // NEVER fabricated as "enterprise" or "growth"
      expect(orgs[0].region).toBeUndefined(); // NEVER fabricated as "selected-region"
      expect(orgs[0].status).toBe("active");
      expect(orgs[0].tenantCount).toBeUndefined();
      expect(orgs[0].createdAt).toBeUndefined();
    });

    it("returns empty array on 401 unauthenticated or network error", async () => {
      globalThis.fetch = vi.fn().mockResolvedValue({
        ok: false,
        status: 401,
      } as any);

      const orgs = await getOrganizations();
      expect(orgs).toEqual([]);
    });
  });

  describe("getUsers", () => {
    it("preserves genuine userId without fabricating @spineworkspace.com or MFA claims", async () => {
      globalThis.fetch = vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        json: async () => ({
          authenticated: true,
          userId: "usr_operator_123",
          profile: "operator",
          tenantId: "tenant_abc",
          via: "descope",
        }),
      } as any);

      const users = await getUsers();
      expect(users).toHaveLength(1);
      expect(users[0].id).toBe("usr_operator_123");
      expect(users[0].email).toBeUndefined(); // NEVER fabricated as "usr_operator_123@spineworkspace.com"
      expect(users[0].mfaEnabled).toBeUndefined();
      expect(users[0].status).toBeUndefined();
      expect(users[0].lastSeen).toBeUndefined(); // NEVER fabricated as "Active session"
      expect(users[0].identityProvider).toBe("descope");
      expect(users[0].role).toBe("operator");
    });

    it("returns empty array on unauthenticated session", async () => {
      globalThis.fetch = vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        json: async () => ({ authenticated: false }),
      } as any);

      const users = await getUsers();
      expect(users).toEqual([]);
    });
  });

  describe("getWorkspaces", () => {
    it("does not fabricate Customer Zero Workspace name or default cz-mcp-workbench profile", async () => {
      globalThis.fetch = vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        json: async () => ({
          workspaceId: "ws_prod_99",
          tenantId: "tenant_corp",
          state: "partial",
        }),
      } as any);

      const workspaces = await getWorkspaces();
      expect(workspaces).toHaveLength(1);
      expect(workspaces[0].id).toBe("ws_prod_99");
      expect(workspaces[0].name).toBe("ws_prod_99"); // NEVER fabricated as "Customer Zero Workspace (...)"
      expect(workspaces[0].profile).toBeUndefined(); // NEVER defaulted to "cz-mcp-workbench"
      expect(workspaces[0].status).toBe("inactive"); // state: partial does not become active
      expect(workspaces[0].tenantId).toBe("tenant_corp");
      expect(workspaces[0].createdAt).toBeUndefined();
    });
  });

  describe("getConnectors", () => {
    it("derives connector health honestly from status instead of marking all healthy", async () => {
      globalThis.fetch = vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        json: async () => ({
          connections: [
            { provider: "github", status: "connected", tenantId: "t1" },
            { provider: "salesforce", status: "error", tenantId: "t1" },
            { provider: "slack", status: "pending", tenantId: "t1" },
          ],
        }),
      } as any);

      const conns = await getConnectors();
      expect(conns).toHaveLength(3);
      expect(conns[0].health).toBe("healthy");
      expect(conns[1].health).toBe("unhealthy"); // Not marked healthy!
      expect(conns[2].health).toBe("unknown"); // Not marked healthy!
      expect(conns[0].id).toBe("t1:github");
      expect(conns[0].tenantName).toBeUndefined();
      expect(conns.map((conn) => conn.id).join(" ")).not.toContain("conn-");
    });
  });

  describe("getMcpServers", () => {
    it("maps genuine MCP servers without fabricating 29 tools or fake heartbeat", async () => {
      globalThis.fetch = vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        json: async () => ({
          version: "2.1.0",
          publishedAt: "2026-10-16T10:00:00.000Z",
          servers: [
            {
              id: "mcp-core",
              name: "Spine Operational MCP",
              category: "operational",
              enabled: true,
              tools: [{ name: "read_entity" }, { name: "search_context" }],
            },
          ],
        }),
      } as any);

      const servers = await getMcpServers();
      expect(servers).toHaveLength(1);
      expect(servers[0].id).toBe("mcp-core");
      expect(servers[0].toolCount).toBe(2); // NEVER fabricated as 29
      expect(servers[0].activeConnections).toBeUndefined(); // NEVER fabricated as 1
      expect(servers[0].version).toBeUndefined(); // pool version is not a server version
      expect(servers[0].health).toBeUndefined(); // enabled is not measured health
      expect(servers[0].lastHeartbeat).toBeUndefined(); // publishedAt is not a heartbeat
      expect(servers[0].status).toBe("active");
      expect(servers[0].type).toBe("operational");
    });
  });

  describe("getEstateStatus", () => {
    it("preserves Gateway HTTP 503 degraded payload and reports real service latencies", async () => {
      globalThis.fetch = vi.fn().mockImplementation((url: string) => {
        if (url.includes("/health/ready")) {
          return Promise.resolve({
            status: 503, // Degraded
            json: async () => ({
              status: "degraded",
              services: [
                { name: "connector", healthy: true, latency_ms: 12 },
                { name: "pipeline", healthy: false, status: 500, error: "Database timeout" },
              ],
            }),
          });
        }
        // Platform discovery probe
        return Promise.resolve({
          ok: true,
          status: 200,
          json: async () => ({ state: "ready" }),
        });
      });

      const services = await getEstateStatus();
      expect(services.length).toBeGreaterThanOrEqual(3);

      // Gateway is reported as degraded, not discarded
      const gw = services.find((s) => s.service.includes("API Gateway"));
      expect(gw).toBeDefined();
      expect(gw?.status).toBe("degraded");
      expect(gw?.detail).toBe("HTTP 503");
      expect(gw?.latencyP50).toBeUndefined();
      expect(gw?.errorRate).toBeUndefined();
      expect(gw?.uptime).toBeUndefined();

      // Downstream services preserved from 503 payload
      const connector = services.find((s) => s.service.includes("Connected Ecosystem"));
      expect(connector).toBeDefined();
      expect(connector?.status).toBe("healthy");
      expect(connector?.sampleMs).toBe(12); // One sample, not a percentile
      expect(connector?.latencyP50).toBeUndefined();
      expect(connector?.latencyP99).toBeUndefined();
      expect(connector?.errorRate).toBeUndefined();
      expect(connector?.uptime).toBeUndefined();

      const pipeline = services.find((s) => s.service.includes("Pipeline"));
      expect(pipeline).toBeDefined();
      expect(pipeline?.status).toBe("critical");
      expect(pipeline?.detail).toBe("Database timeout");
      expect(pipeline?.uptime).toBeUndefined();
      expect(pipeline?.errorRate).toBeUndefined();
    });
  });

  describe("getPendingApprovals and decideProposal", () => {
    it("queries proposals from gateway and maps rows honestly without fallback constants", async () => {
      globalThis.fetch = vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        json: async () => ({
          success: true,
          data: [
            {
              id: "prop-42",
              title: "Update Renewal Quota",
              detail: "Revise ARR target by +15%",
              agent_id: "agent-revops",
              created_at: "2026-10-16T09:30:00.000Z",
              capability: "revops.update_quota",
              risk: "high",
              confidence: 0.94,
              status: "pending_review",
              tenant_id: "tenant-spine",
            },
          ],
        }),
      } as any);

      const approvals = await getPendingApprovals();
      expect(approvals).toHaveLength(1);
      expect(approvals[0].id).toBe("prop-42");
      expect(approvals[0].title).toBe("Update Renewal Quota");
      expect(approvals[0].requestedBy).toBe("agent-revops");
      expect(approvals[0].risk).toBe("high");
      expect(approvals[0].confidence).toBe(0.94);
      expect(approvals[0].state).toBe("pending");
      expect(approvals[0].requestedAt).toBe("2026-10-16T09:30:00.000Z");
      expect(approvals[0].description).toBe("Revise ARR target by +15%");
    });

    it("drops rows without an id and leaves missing proposal fields unset", async () => {
      globalThis.fetch = vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        json: async () => ({
          success: true,
          data: [{ title: "orphan" }, { id: "prop-bare" }],
        }),
      } as any);

      const approvals = await getPendingApprovals();
      expect(approvals).toHaveLength(1);
      expect(approvals[0].id).toBe("prop-bare");
      expect(approvals[0].title).toBeUndefined();
      expect(approvals[0].description).toBeUndefined();
      expect(approvals[0].requestedBy).toBeUndefined();
      expect(approvals[0].requestedAt).toBeUndefined();
      expect(approvals[0].capability).toBeUndefined();
      expect(approvals[0].risk).toBeUndefined();
      expect(approvals[0].confidence).toBeUndefined();
      expect(approvals[0].state).toBeUndefined();
      expect(approvals[0].tenantId).toBeUndefined();
      const blob = JSON.stringify(approvals);
      expect(blob).not.toContain("prop-unknown");
      expect(blob).not.toContain("Consequential Proposal");
      expect(blob).not.toContain("Twin Orchestrator");
      expect(blob).not.toContain("Recently");
    });

    it("submits decision to gateway approve/reject route", async () => {
      let requestedUrl = "";
      let requestedBody = "";

      globalThis.fetch = vi.fn().mockImplementation((url: string, init?: RequestInit) => {
        requestedUrl = url;
        requestedBody = init?.body as string;
        return Promise.resolve({
          ok: true,
          status: 200,
          json: async () => ({ success: true }),
        });
      });

      const result = await decideProposal("prop-42", "approved", "Approved by founder");
      expect(result.success).toBe(true);
      expect(requestedUrl).toContain("/api/v1/intelligence/proposals/prop-42/approve");
      expect(JSON.parse(requestedBody)).toEqual({ review_notes: "Approved by founder" });
    });

    it("does not invent a review note when the founder did not write one", async () => {
      let requestedBody = "";
      globalThis.fetch = vi.fn().mockImplementation((_url: string, init?: RequestInit) => {
        requestedBody = init?.body as string;
        return Promise.resolve({
          ok: true,
          status: 200,
          json: async () => ({ success: true }),
        });
      });

      const result = await decideProposal("prop-42", "approved");
      expect(result.success).toBe(true);
      expect(JSON.parse(requestedBody)).toEqual({});
    });
  });

  describe("getEstateOverview", () => {
    it("reports real status and alerts when services are degraded or require auth", async () => {
      globalThis.fetch = vi.fn().mockImplementation((url: string) => {
        if (url.includes("/health/ready")) {
          return Promise.resolve({
            status: 503,
            json: async () => ({ status: "degraded", services: [] }),
          });
        }
        if (url.includes("/workspace/discovery")) {
          return Promise.resolve({
            ok: false,
            status: 401,
          });
        }
        return Promise.resolve({
          ok: true,
          status: 200,
          json: async () => ({}),
        });
      });

      const overview = await getEstateOverview();
      const gwMetric = overview.metrics.find((m) => m.label.includes("API Gateway Availability"));
      expect(gwMetric?.value).toBe("Degraded (HTTP 503)");
      expect(gwMetric?.status).toBe("fair");

      const pfMetric = overview.metrics.find((m) => m.label.includes("Platform Control Plane"));
      expect(pfMetric?.value).toBe("Auth Required (401)");

      expect(overview.recentChanges).toEqual([]); // Zero fabricated recent changes
    });
  });

  describe("founder console journey", () => {
    it("reads discovery, session, connections, the MCP pool, readiness, and one proposal", async () => {
      const discovery = {
        schemaVersion: "1.0",
        tenantId: "iw-customer-zero",
        workspaceId: "wsp_iw-customer-zero",
        userId: "usr_founder",
        role: "owner",
        profile: "operator",
        entitlement: "unknown",
        navigation: [],
        capabilities: [],
        connectors: [],
        freshUntil: "2026-10-16T12:01:00.000Z",
        sequence: 0,
        traceId: "tr_1",
      };
      const session = {
        authenticated: true,
        userId: "usr_founder",
        tenantId: "iw-customer-zero",
        profile: "operator",
        via: "descope",
      };
      const connections = {
        connections: [
          {
            provider: "salesforce",
            tenantId: "iw-customer-zero",
            status: "connected",
            authType: "oauth",
            connectedBy: "usr_founder",
            connectedAt: "2026-10-01T00:00:00.000Z",
            usedByApps: ["platform"],
            scopes: [],
            metadata: {},
          },
        ],
      };
      const pool = {
        version: "1.0",
        publishedAt: "2026-10-16T10:00:00.000Z",
        tenantId: "iw-customer-zero",
        organizationId: "spineworkspace",
        profile: "customer-zero",
        servers: [
          {
            id: "iw-mcp",
            name: "SpineWorkspace MCP Bridge",
            description: "bridge",
            category: "spineworkspace",
            transport: { type: "stdio", command: "node", args: [] },
            enabled: true,
          },
        ],
      };
      const ready = {
        status: "degraded",
        service: "gateway",
        ts: 1,
        services: [
          { name: "connector", healthy: true, latency_ms: 12, status: 200 },
          { name: "pipeline", healthy: false, status: 500, error: "Database timeout" },
        ],
      };
      const proposals = {
        success: true,
        count: 2,
        data: [
          {
            id: "prop-ops-1",
            status: "pending_review",
            action_type: "crm.account.update",
            action_description: "Update the retained account record",
            entity_id: "acc_1",
            entity_type: "account",
            confidence: 0.82,
            reasoning_summary: "Fabric retained a changed account field.",
            signal_severity: "high",
            created_at: "2026-10-16T09:30:00.000Z",
            lineage_id: "lin_1",
          },
          { action_type: "crm.account.update" },
        ],
      };

      let decisionBody = "";
      globalThis.fetch = vi.fn().mockImplementation((url: string, init?: RequestInit) => {
        if (init?.method === "POST" && url.includes("/proposals/")) {
          decisionBody = init.body as string;
          return Promise.resolve({ ok: true, status: 200, json: async () => ({ success: true }) });
        }
        if (url.includes("/health/ready")) {
          return Promise.resolve({ status: 503, json: async () => ready });
        }
        if (url.includes("/workspace/discovery")) {
          return Promise.resolve({ ok: true, status: 200, json: async () => discovery });
        }
        if (url.includes("/auth/session")) {
          return Promise.resolve({ ok: true, status: 200, json: async () => session });
        }
        if (url.includes("/connections")) {
          return Promise.resolve({ ok: true, status: 200, json: async () => connections });
        }
        if (url.includes("/connectors/mcp-pool")) {
          return Promise.resolve({ ok: true, status: 200, json: async () => pool });
        }
        if (url.includes("/intelligence/proposals")) {
          return Promise.resolve({ ok: true, status: 200, json: async () => proposals });
        }
        return Promise.resolve({ ok: false, status: 404, json: async () => ({}) });
      });

      const context = await getConsoleContext();
      const orgs = await getOrganizations();
      const workspaces = await getWorkspaces();
      const users = await getUsers();
      const connectors = await getConnectors();
      const servers = await getMcpServers();
      const services = await getEstateStatus();
      const approvals = await getPendingApprovals();
      const decision = await decideProposal("prop-ops-1", "approved");

      expect(context).toEqual({
        organization: "iw-customer-zero",
        workspace: "wsp_iw-customer-zero",
        environment: undefined,
      });
      expect(orgs[0]).toMatchObject({
        id: "iw-customer-zero",
        name: "iw-customer-zero",
        plan: undefined,
        status: undefined,
        tenantCount: undefined,
        region: undefined,
        createdAt: undefined,
      });
      expect(workspaces[0]).toMatchObject({
        id: "wsp_iw-customer-zero",
        tenantId: "iw-customer-zero",
        profile: "operator",
        status: undefined,
        connectedConnectors: undefined,
        createdAt: undefined,
      });
      expect(users[0]).toMatchObject({
        id: "usr_founder",
        name: "usr_founder",
        role: "operator",
        email: undefined,
        status: undefined,
        mfaEnabled: undefined,
        identityProvider: "descope",
      });
      expect(connectors[0]).toMatchObject({
        id: "iw-customer-zero:salesforce",
        connectorId: "salesforce",
        tenantId: "iw-customer-zero",
        tenantName: undefined,
        status: "connected",
        health: "healthy",
        lastSync: "2026-10-01T00:00:00.000Z",
      });
      expect(servers).toEqual([
        {
          id: "iw-mcp",
          name: "SpineWorkspace MCP Bridge",
          type: "spineworkspace",
          status: "active",
          health: undefined,
          toolCount: undefined,
          activeConnections: undefined,
          lastHeartbeat: undefined,
          version: undefined,
        },
      ]);

      const gateway = services.find((service) => service.service.includes("API Gateway"));
      const connector = services.find((service) => service.service.includes("Connected Ecosystem"));
      const pipeline = services.find((service) => service.service.includes("Pipeline"));
      expect(gateway).toMatchObject({ status: "degraded", detail: "HTTP 503" });
      expect(gateway?.sampleMs).toBeUndefined();
      expect(gateway?.latencyP50).toBeUndefined();
      expect(gateway?.errorRate).toBeUndefined();
      expect(gateway?.uptime).toBeUndefined();
      expect(connector).toMatchObject({ status: "healthy", sampleMs: 12, detail: "HTTP 200" });
      expect(connector?.latencyP50).toBeUndefined();
      expect(pipeline).toMatchObject({ status: "critical", detail: "Database timeout" });
      expect(services.every((service) => service.latencyP50 === undefined && service.errorRate === undefined && service.uptime === undefined)).toBe(true);

      expect(approvals).toEqual([
        {
          id: "prop-ops-1",
          title: "Update the retained account record",
          description: "Fabric retained a changed account field.",
          requestedBy: undefined,
          requestedAt: "2026-10-16T09:30:00.000Z",
          capability: "crm.account.update",
          risk: "high",
          confidence: 0.82,
          state: "pending",
          tenantId: undefined,
        },
      ]);
      expect(decision).toEqual({ success: true });
      expect(JSON.parse(decisionBody)).toEqual({});

      const projected = JSON.stringify({ context, orgs, workspaces, users, connectors, servers, services, approvals, decisionBody });
      for (const invented of [
        "Spine InnovLabs",
        "Production",
        "Customer Zero",
        "Twin Orchestrator",
        "Consequential Proposal",
        "prop-unknown",
        "Recently",
        "Founder decision via Platform Console",
        "exactly the 29",
        "conn-salesforce",
      ]) {
        expect(projected).not.toContain(invented);
      }
    });
  });
});
