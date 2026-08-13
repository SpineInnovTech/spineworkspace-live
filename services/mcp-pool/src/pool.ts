/**
 * MCP Pool — unified facade.
 *
 * Ties together the Registry, Health Monitor, and Invocation Router
 * into a single API used by the Hono worker and by Hermes.
 */

import { Registry } from "./registry";
import { HealthMonitor } from "./health-monitor";
import { InvocationRouter } from "./invocation-router";
import { validateManifest } from "./manifest-loader";
import type {
  MCPServiceManifest,
  CapabilityQuery,
  CapabilityResolution,
  InvocationRequest,
  InvocationResult,
  PoolHealthSummary,
  PoolEntry,
} from "./types";

export interface BindingResolver {
  (bindingName: string): Fetcher | undefined;
}

export class Pool {
  readonly registry: Registry;
  readonly health: HealthMonitor;
  readonly invoker: InvocationRouter;

  constructor() {
    this.registry = new Registry();
    this.health = new HealthMonitor(this.registry);
    this.invoker = new InvocationRouter(this.registry);
  }

  // ── Registration ────────────────────────────────────────────────────────

  /** Register an MCP service. */
  register(
    rawManifest: unknown,
    targetBinding: string,
    allowedTenants: string[] = [],
    allowedUsers: string[] = []
  ): { success: true; entry: PoolEntry } | { success: false; error: string } {
    try {
      const manifest = validateManifest(rawManifest);
      const entry = this.registry.register(
        manifest,
        targetBinding,
        allowedTenants,
        allowedUsers
      );
      return { success: true, entry };
    } catch (err) {
      return {
        success: false,
        error: err instanceof Error ? err.message : "Registration failed",
      };
    }
  }

  /** Unregister an MCP service. */
  unregister(serviceId: string): boolean {
    return this.registry.unregister(serviceId);
  }

  // ── Resolution ──────────────────────────────────────────────────────────

  /** Resolve a capability to the providing MCP. */
  resolve(query: CapabilityQuery): CapabilityResolution | null {
    return this.registry.resolve(query);
  }

  // ── Invocation ──────────────────────────────────────────────────────────

  /** Invoke a capability. */
  async invoke(
    request: InvocationRequest,
    bindingResolver: BindingResolver
  ): Promise<InvocationResult> {
    return this.invoker.invoke(request, bindingResolver);
  }

  // ── Discovery ───────────────────────────────────────────────────────────

  /** List all registered capabilities (flat list). */
  capabilities(): string[] {
    return this.registry.listCapabilityNames();
  }

  /** List all registered manifests. */
  manifests(): MCPServiceManifest[] {
    return this.registry.listManifests();
  }

  /** Get a health summary of all registered services. */
  healthSummary(): PoolHealthSummary {
    return this.health.summary();
  }

  /** Run health checks on all services. */
  async checkAllHealth(bindingResolver: BindingResolver): Promise<number> {
    return this.health.checkAll(bindingResolver);
  }
}
