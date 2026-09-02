/**
 * ADK Middleware — Capability routing and context assembly
 *
 * Intercepts requests at the Gateway and routes them through the ADK for:
 * - Capability discovery
 * - Context assembly (identity, tenant, workspace)
 * - Runtime selection (adk, mcp, native, adx)
 * - Execution routing
 */

import { CapabilityResolver } from "@integratewise/adk";
import type {
  PlatformContext,
  Capability,
  CapabilityExecution,
} from "@integratewise/sdk/contracts";

export interface ADKMiddlewareEnv {
  INTELLIGENCE: Fetcher;
  PIPELINE: Fetcher;
  MCP_CONNECTOR: Fetcher;
  KNOWLEDGE: Fetcher;
  ADK_CACHE: KVNamespace;
}

/**
 * Context assembler — builds PlatformContext from JWT and headers
 */
export function assembleContext(request: Request, jwtPayload: any): PlatformContext {
  const url = new URL(request.url);
  const headers = request.headers;

  return {
    identity: {
      userId: jwtPayload.sub || jwtPayload.user_id,
      organizationId: jwtPayload.org_id,
      tenantId: jwtPayload.tenant_id,
      jwt: headers.get("Authorization")?.replace("Bearer ", "") || undefined,
    },
    request: {
      id: headers.get("x-request-id") || `req-${Date.now()}`,
      timestamp: Date.now(),
      version: "1.0",
    },
    workspace: {
      workspaceId: jwtPayload.workspace_id,
      sessionId: headers.get("x-session-id") || undefined,
    },
  };
}

/**
 * Capability router — determines where to execute based on capability type
 */
export class CapabilityRouter {
  constructor(
    private resolver: CapabilityResolver,
    private env: ADKMiddlewareEnv
  ) {}

  /**
   * Route request to appropriate service based on capability
   */
  async routeRequest(request: Request, context: PlatformContext): Promise<Response | null> {
    const url = new URL(request.url);

    // Check if this is a capability request
    const capabilityMatch = url.pathname.match(/^\/api\/v1\/capabilities\/([^/]+)\/execute$/);
    if (!capabilityMatch) {
      return null; // Not a capability request, fall through to other handlers
    }

    const capabilityId = capabilityMatch[1];
    const body = await request.json();

    try {
      const response: { resolved: boolean; target?: { target: string }; message?: string } =
        (await (this.resolver.resolve as any)({
          capability: capabilityId,
          arguments: {},
          context: {
            tenant_id: context.identity.tenantId || "",
          },
        })) || { resolved: false };

      if (!response.resolved || !response.target) {
        return new Response(JSON.stringify({ error: "Capability not found" }), {
          status: 404,
          headers: { "Content-Type": "application/json" },
        });
      }

      // The resolver reports where the capability executes. MCP-owned targets
      // run through the MCP connector; everything else runs through the ADK.
      const targetService = response.target.target;
      const runtime: Capability["runtime"] =
        targetService === "mcp-connector" || targetService.startsWith("mcp") ? "mcp" : "adk";

      const capability: Capability = {
        id: capabilityId,
        name: targetService,
        description: response.message || "",
        ownerService: targetService,
        inputSchema: {},
        outputSchema: {},
        tags: [],
        runtime,
        requiresApproval: false,
        version: "1.0.0",
        availableSince: Date.now(),
      };

      // Route to appropriate runtime
      switch (capability.runtime) {
        case "adk":
          return await this.executeADK(capability, body, context, request);
        case "mcp":
          return await this.executeMCP(capability, body, context, request);
        case "native":
          return await this.executeNative(capability, body, context, request);
        case "adx":
          return await this.executeADX(capability, body, context, request);
        default:
          return new Response(JSON.stringify({ error: `Unknown runtime: ${capability.runtime}` }), {
            status: 400,
            headers: { "Content-Type": "application/json" },
          });
      }
    } catch (err) {
      console.error("[gateway] Capability routing error:", err);
      return new Response(
        JSON.stringify({
          error: "Failed to route capability",
          details: String(err),
        }),
        { status: 500, headers: { "Content-Type": "application/json" } }
      );
    }
  }

  /**
   * Execute via ADK runtime
   */
  private async executeADK(
    capability: Capability,
    input: any,
    context: PlatformContext,
    request: Request
  ): Promise<Response> {
    const execution: CapabilityExecution = {
      capabilityId: capability.id,
      input,
      context,
      mode: "immediate",
    };

    // Check if streaming
    const acceptStream = request.headers.get("Accept")?.includes("text/event-stream");

    if (acceptStream) {
      return this.streamExecution(execution, context);
    } else {
      // Single response
      const res = await this.env.INTELLIGENCE.fetch(
        new Request("https://intelligence/execute", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "X-Tenant-ID": context.identity.tenantId,
            "X-Request-ID": context.request.id,
          },
          body: JSON.stringify(execution),
        })
      );
      return res;
    }
  }

  /**
   * Execute via MCP runtime
   */
  private async executeMCP(
    capability: Capability,
    input: any,
    context: PlatformContext,
    _request: Request
  ): Promise<Response> {
    const execution: CapabilityExecution = {
      capabilityId: capability.id,
      input,
      context,
      mode: "immediate",
    };

    const res = await this.env.MCP_CONNECTOR.fetch(
      new Request("https://mcp/execute", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Tenant-ID": context.identity.tenantId,
          "X-Request-ID": context.request.id,
          "X-Capability-ID": capability.id,
        },
        body: JSON.stringify(execution),
      })
    );
    return res;
  }

  /**
   * Execute via native service
   */
  private async executeNative(
    capability: Capability,
    input: any,
    context: PlatformContext,
    _request: Request
  ): Promise<Response> {
    // Route to specific service based on capability ownership
    const targetService = this.getServiceForCapability(capability);

    const res = await (this.env as any)[targetService]?.fetch(
      new Request(`https://${targetService}/${capability.id}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Tenant-ID": context.identity.tenantId,
          "X-Request-ID": context.request.id,
        },
        body: JSON.stringify(input),
      })
    );

    if (!res) {
      return new Response(JSON.stringify({ error: `Service ${targetService} not available` }), {
        status: 503,
        headers: { "Content-Type": "application/json" },
      });
    }

    return res;
  }

  /**
   * Execute via ADX (advanced execution)
   */
  private async executeADX(
    capability: Capability,
    input: any,
    context: PlatformContext,
    _request: Request
  ): Promise<Response> {
    // ADX is advanced execution with workflow orchestration
    const execution: CapabilityExecution = {
      capabilityId: capability.id,
      input,
      context,
      mode: "deferred",
    };

    const res = await this.env.INTELLIGENCE.fetch(
      new Request("https://intelligence/execute/adx", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Tenant-ID": context.identity.tenantId,
          "X-Request-ID": context.request.id,
        },
        body: JSON.stringify(execution),
      })
    );
    return res;
  }

  /**
   * Stream execution with Server-Sent Events
   */
  private async streamExecution(
    execution: CapabilityExecution,
    context: PlatformContext
  ): Promise<Response> {
    return new Response(
      new ReadableStream({
        async start(controller) {
          try {
            const res = await fetch("https://intelligence/execute/stream", {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                "X-Tenant-ID": context.identity.tenantId,
              },
              body: JSON.stringify(execution),
            });

            if (!res.body) {
              controller.close();
              return;
            }

            const reader = res.body.getReader();
            while (true) {
              const { done, value } = await reader.read();
              if (done) break;

              controller.enqueue(
                new TextEncoder().encode(
                  `data: ${JSON.stringify(new TextDecoder().decode(value))}\n\n`
                )
              );
            }

            controller.close();
          } catch (err) {
            controller.error(err);
          }
        },
      }),
      {
        headers: {
          "Content-Type": "text/event-stream",
          "Cache-Control": "no-cache",
          Connection: "keep-alive",
        },
      }
    );
  }

  /**
   * Map capability to owning service
   */
  private getServiceForCapability(capability: Capability): string {
    const serviceMap: Record<string, string> = {
      salesforce: "CONNECTOR",
      slack: "CONNECTOR",
      hubspot: "CONNECTOR",
      stripe: "PIPELINE",
      github: "CONNECTOR",
      knowledge: "KNOWLEDGE",
    };

    const service = serviceMap[capability.ownerService] || "INTELLIGENCE";
    return service;
  }
}

/**
 * Middleware function to inject into gateway request pipeline
 */
export async function adkMiddleware(
  request: Request,
  context: PlatformContext,
  env: ADKMiddlewareEnv
): Promise<Response | null> {
  const resolver = new CapabilityResolver(env.ADK_CACHE);
  const router = new CapabilityRouter(resolver, env);

  // Try to route as capability request
  const response = await router.routeRequest(request, context);

  // If not a capability request, return null to fall through
  return response;
}
