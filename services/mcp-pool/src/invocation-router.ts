/**
 * MCP Pool — Invocation Router.
 *
 * Routes capability invocations to the target MCP service via
 * Cloudflare service bindings.
 */

import type { Registry } from "./registry";
import type { InvocationRequest, InvocationResult } from "./types";

export class InvocationRouter {
  private registry: Registry;

  constructor(registry: Registry) {
    this.registry = registry;
  }

  /**
   * Invoke a capability on the target MCP.
   *
   * Resolution:
   * 1. Look up the capability in the registry
   * 2. Resolve version constraint
   * 3. Get the service binding name
   * 4. POST to the target MCP's /invoke endpoint
   * 5. Return the result
   */
  async invoke(
    request: InvocationRequest,
    bindingResolver: (bindingName: string) => Fetcher | undefined,
  ): Promise<InvocationResult> {
    const start = performance.now();

    try {
      // 1. Resolve capability
      const resolution = this.registry.resolve({
        capability: request.capability,
        version: request.version,
      });

      if (!resolution) {
        return {
          status: "error",
          error: `Capability "${request.capability}"${request.version ? ` (v${request.version})` : ""} not found in pool`,
          durationMs: Math.round(performance.now() - start),
        };
      }

      // 2. Get the binding
      const target = bindingResolver(resolution.targetBinding);
      if (!target) {
        return {
          status: "error",
          error: `Service binding "${resolution.targetBinding}" not available`,
          durationMs: Math.round(performance.now() - start),
        };
      }

      // 3. POST to the MCP's invoke handler
      const response = await target.fetch(
        new Request("http://mcp/invoke", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            capability: request.capability,
            args: request.args,
            context: request.context,
          }),
        }),
      );

      // 4. Parse response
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
