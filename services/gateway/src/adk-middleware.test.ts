/**
 * ADK Middleware Integration Tests
 *
 * Test capability routing, context assembly, and execution paths
 */

import { describe, it, expect, beforeEach } from "vitest";
import { assembleContext, CapabilityRouter, adkMiddleware } from "./adk-middleware";
import type { PlatformContext, Capability } from "@integratewise/sdk/contracts";

describe("ADK Middleware", () => {
  describe("assembleContext()", () => {
    it("should extract identity from JWT", () => {
      const request = new Request("http://localhost/test", {
        headers: {
          Authorization: "Bearer token123",
        },
      });

      const jwtPayload = {
        sub: "user-123",
        org_id: "org-456",
        tenant_id: "tenant-789",
        workspace_id: "ws-000",
      };

      const context = assembleContext(request, jwtPayload);

      expect(context.identity.userId).toBe("user-123");
      expect(context.identity.organizationId).toBe("org-456");
      expect(context.identity.tenantId).toBe("tenant-789");
    });

    it("should generate request ID if not provided", () => {
      const request = new Request("http://localhost/test");
      const jwtPayload = { sub: "user-123", tenant_id: "tenant-789" };

      const context = assembleContext(request, jwtPayload);

      expect(context.request.id).toMatch(/^req-\d+$/);
    });

    it("should use provided request ID header", () => {
      const request = new Request("http://localhost/test", {
        headers: { "x-request-id": "custom-req-id" },
      });
      const jwtPayload = { sub: "user-123", tenant_id: "tenant-789" };

      const context = assembleContext(request, jwtPayload);

      expect(context.request.id).toBe("custom-req-id");
    });

    it("should extract workspace context from JWT", () => {
      const request = new Request("http://localhost/test");
      const jwtPayload = {
        sub: "user-123",
        tenant_id: "tenant-789",
        workspace_id: "ws-123",
      };

      const context = assembleContext(request, jwtPayload);

      expect(context.workspace?.workspaceId).toBe("ws-123");
    });
  });

  describe("CapabilityRouter", () => {
    let router: CapabilityRouter;
    let mockResolver: any;
    let mockEnv: any;

    beforeEach(() => {
      mockResolver = {
        resolve: async (id: string) => {
          const capabilities: Record<string, Capability> = {
            "salesforce:read-accounts": {
              id: "salesforce:read-accounts",
              name: "Read Accounts",
              description: "Fetch accounts from Salesforce",
              ownerService: "salesforce",
              inputSchema: { limit: "number" },
              outputSchema: { accounts: "array" },
              tags: ["crm", "read"],
              runtime: "adk",
              requiresApproval: false,
              version: "1.0.0",
              availableSince: Date.now(),
            },
            "slack:send-message": {
              id: "slack:send-message",
              name: "Send Message",
              description: "Send message to Slack",
              ownerService: "slack",
              inputSchema: { channel: "string", message: "string" },
              outputSchema: { success: "boolean" },
              tags: ["messaging"],
              runtime: "mcp",
              requiresApproval: false,
              version: "1.0.0",
              availableSince: Date.now(),
            },
          };
          return capabilities[id];
        },
      };

      mockEnv = {
        INTELLIGENCE: {
          fetch: async () => new Response(JSON.stringify({ success: true })),
        },
        MCP_CONNECTOR: {
          fetch: async () => new Response(JSON.stringify({ success: true })),
        },
        ADK_CACHE: {
          get: async () => null,
          put: async () => {},
        },
      };

      router = new CapabilityRouter(mockResolver as any, mockEnv as any);
    });

    it("should route ADK capability to Intelligence service", async () => {
      const context: PlatformContext = {
        identity: { userId: "user-123", organizationId: "org-456", tenantId: "tenant-789" },
        request: { id: "req-123", timestamp: Date.now(), version: "1.0" },
      };

      const request = new Request(
        "http://localhost/api/v1/capabilities/salesforce:read-accounts/execute",
        {
          method: "POST",
          body: JSON.stringify({ limit: 10 }),
        }
      );

      // Mock the fetch to capture the call
      let capturedRequest: any;
      mockEnv.INTELLIGENCE.fetch = async (req: Request) => {
        capturedRequest = req;
        return new Response(JSON.stringify({ success: true }));
      };

      const response = await router.routeRequest(request, context);

      expect(response).toBeDefined();
      expect(response?.status).toBe(200);
    });

    it("should route MCP capability to MCP-CONNECTOR service", async () => {
      const context: PlatformContext = {
        identity: { userId: "user-123", organizationId: "org-456", tenantId: "tenant-789" },
        request: { id: "req-123", timestamp: Date.now(), version: "1.0" },
      };

      const request = new Request(
        "http://localhost/api/v1/capabilities/slack:send-message/execute",
        {
          method: "POST",
          body: JSON.stringify({ channel: "general", message: "Hello" }),
        }
      );

      mockEnv.MCP_CONNECTOR.fetch = async () => new Response(JSON.stringify({ success: true }));

      const response = await router.routeRequest(request, context);

      expect(response).toBeDefined();
      expect(response?.status).toBe(200);
    });

    it("should return 404 for unknown capability", async () => {
      const context: PlatformContext = {
        identity: { userId: "user-123", organizationId: "org-456", tenantId: "tenant-789" },
        request: { id: "req-123", timestamp: Date.now(), version: "1.0" },
      };

      mockResolver.resolve = async () => null;

      const request = new Request(
        "http://localhost/api/v1/capabilities/unknown:capability/execute",
        {
          method: "POST",
          body: JSON.stringify({}),
        }
      );

      const response = await router.routeRequest(request, context);

      expect(response?.status).toBe(404);
    });

    it("should pass through non-capability requests", async () => {
      const context: PlatformContext = {
        identity: { userId: "user-123", organizationId: "org-456", tenantId: "tenant-789" },
        request: { id: "req-123", timestamp: Date.now(), version: "1.0" },
      };

      const request = new Request("http://localhost/api/v1/other-endpoint");

      const response = await router.routeRequest(request, context);

      expect(response).toBeNull();
    });
  });

  describe("Context isolation", () => {
    it("should prevent tenant ID tampering in path", () => {
      const request = new Request("http://localhost/tenants/evil-tenant/data", {
        headers: { "x-tenant-id": "evil-tenant" },
      });

      const jwtPayload = {
        sub: "user-123",
        tenant_id: "legitimate-tenant",
      };

      // This should fail in real middleware due to tenant mismatch
      const context = assembleContext(request, jwtPayload);

      expect(context.identity.tenantId).toBe("legitimate-tenant");
    });

    it("should maintain tenant context through routing", () => {
      const request = new Request("http://localhost/api/v1/capabilities/crm:read/execute", {
        method: "POST",
      });

      const jwtPayload = {
        sub: "user-123",
        tenant_id: "tenant-abc",
        org_id: "org-xyz",
      };

      const context = assembleContext(request, jwtPayload);

      expect(context.identity.tenantId).toBe("tenant-abc");
      expect(context.identity.organizationId).toBe("org-xyz");
    });
  });

  describe("Error handling", () => {
    let router: CapabilityRouter;

    beforeEach(() => {
      const mockResolver = {
        resolve: async () => null,
      };

      const mockEnv = {
        INTELLIGENCE: {},
        MCP_CONNECTOR: {},
        ADK_CACHE: {},
      };

      router = new CapabilityRouter(mockResolver as any, mockEnv as any);
    });

    it("should handle missing capability gracefully", async () => {
      const context: PlatformContext = {
        identity: { userId: "user-123", organizationId: "org-456", tenantId: "tenant-789" },
        request: { id: "req-123", timestamp: Date.now(), version: "1.0" },
      };

      const request = new Request("http://localhost/api/v1/capabilities/missing/execute", {
        method: "POST",
        body: JSON.stringify({}),
      });

      const response = await router.routeRequest(request, context);

      expect(response?.status).toBe(404);
      const data = (await response?.json()) as any;
      expect(data?.error).toBe("Capability not found");
    });

    it("should handle service fetch errors", async () => {
      const mockResolver = {
        resolve: async (id: string) => ({
          id,
          runtime: "adk",
          ownerService: "test",
          name: "Test",
          description: "Test",
          inputSchema: {},
          outputSchema: {},
          tags: [],
          requiresApproval: false,
          version: "1.0.0",
          availableSince: Date.now(),
        }),
      };

      const mockEnv = {
        INTELLIGENCE: {
          fetch: async () => {
            throw new Error("Service unavailable");
          },
        },
        ADK_CACHE: {},
      };

      router = new CapabilityRouter(mockResolver as any, mockEnv as any);

      const context: PlatformContext = {
        identity: { userId: "user-123", organizationId: "org-456", tenantId: "tenant-789" },
        request: { id: "req-123", timestamp: Date.now(), version: "1.0" },
      };

      const request = new Request("http://localhost/api/v1/capabilities/test/execute", {
        method: "POST",
        body: JSON.stringify({}),
      });

      const response = await router.routeRequest(request, context);

      expect(response?.status).toBe(500);
    });
  });
});
