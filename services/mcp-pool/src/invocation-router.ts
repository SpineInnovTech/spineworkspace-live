/**
 * MCP Pool — Invocation Router.
 *
 * Routes capability invocations to the target MCP service via
 * Cloudflare service bindings.
 */

import type { Registry } from "./registry";
import type { InvocationRequest, InvocationResult, CapabilityResolution } from "./types";

export class InvocationRouter {
  private registry: Registry;

  constructor(registry: Registry) {
    this.registry = registry;
  }

  /**
   * Invoke a capability on the target MCP.
   *
   * Resolution:
   * 1. Enforce tenant/client/org governance via registry
   * 2. Resolve the capability to a target binding
   * 3. POST to the target MCP's /invoke endpoint
   * 4. Return the result
   */
  async invoke(
    request: InvocationRequest,
    bindingResolver: (bindingName: string) => Fetcher | undefined
  ): Promise<InvocationResult> {
    const start = performance.now();

    try {
      // 1. Governance enforcement
      const resolutionOrError = this.registry.resolveWithGovernance(
        {
          capability: request.capability,
          version: request.version,
          service: request.service,
        },
        request.context
      );

      if ("status" in resolutionOrError && resolutionOrError.status === "error") {
        return {
          status: "error",
          error: resolutionOrError.error,
          durationMs: Math.round(performance.now() - start),
        };
      }

      const resolution = resolutionOrError as CapabilityResolution;
      const target = bindingResolver(resolution.targetBinding);
      if (!target) {
        return {
          status: "error",
          error: `Service binding "${resolution.targetBinding}" not available`,
          durationMs: Math.round(performance.now() - start),
        };
      }

      // 2. POST to the MCP's invoke handler
      const response = await target.fetch(
        new Request("http://mcp/invoke", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            capability: request.capability,
            args: request.args,
            context: request.context,
          }),
        })
      );

      // 3. Parse response
      if (!response.ok) {
        const body = await response.json().catch(() => ({}));
        return {
          status: "error",
          error: `MCP returned ${response.status}: ${(body as any)?.error || response.statusText}`,
          durationMs: Math.round(performance.now() - start),
        };
      }

      const data = await response.json();
      return {
        status: "success",
        data,
        durationMs: Math.round(performance.now() - start),
      };
    } catch (err) {
      return {
        status: "error",
        error: err instanceof Error ? err.message : "Invocation failed",
        durationMs: Math.round(performance.now() - start),
      };
    }
  }
}
