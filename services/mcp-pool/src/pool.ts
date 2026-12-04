/**
 * MCP Pool — unified facade.
 *
 * Ties together the Registry, Health Monitor, and Invocation Router
 * into a single API used by the Hono worker and by Hermes.
 */

import { Registry, type RegistryRegistrationOptions } from "./registry";
import { HealthMonitor } from "./health-monitor";
import { InvocationRouter } from "./invocation-router";
import { validateManifest } from "./manifest-loader";
import type {
  MCPServiceManifest,
  CapabilityQuery,
  CapabilityResolution,
  InvocationContext,
  InvocationRequest,
  InvocationResult,
  PoolHealthSummary,
  PoolEntry,
  McpRegistryEntrySummary,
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
    allowedUsers: string[] = [],
    options: RegistryRegistrationOptions = {}
  ): { success: true; entry: PoolEntry } | { success: false; error: string } {
    try {
      const manifest = validateManifest(rawManifest);
      const entry = this.registry.register(
        manifest,
        targetBinding,
        allowedTenants,
        allowedUsers,
        options
      );
      return { success: true, entry };
    } catch (err) {
      return {
        success: false,
        error: err instanceof Error ? err.message : "Registration failed",
      };
    }
  }

  /** Revoke an MCP service at runtime. */
  revokeService(serviceId: string, reason?: string): boolean {
    return this.registry.revokeService(serviceId, reason);
  }

  /** Restore a revoked MCP service at runtime. */
  restoreService(serviceId: string): boolean {
    return this.registry.restoreService(serviceId);
  }

  /** Revoke all MCP access for a tenant at runtime. */
  revokeTenant(tenantId: string, reason?: string): void {
    this.registry.revokeTenant(tenantId, reason);
  }

  /** Restore MCP access for a tenant at runtime. */
  restoreTenant(tenantId: string): boolean {
    return this.registry.restoreTenant(tenantId);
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
    bindingResolver: BindingResolver,
    options: { requireGovernedWrites?: boolean; poolApiKey?: string; serviceSecret?: string } = {}
  ): Promise<InvocationResult> {
    return this.invoker.invoke(request, bindingResolver, options);
  }

  // ── Discovery ───────────────────────────────────────────────────────────

  /** List authorized capabilities for the caller scope (fail-closed). */
  capabilities(scope?: Partial<InvocationContext>): string[] {
    return this.registry.listAuthorizedCapabilityNames(scope);
  }

  /** List authorized service manifests for the caller scope. */
  manifests(scope?: Partial<InvocationContext>): MCPServiceManifest[] {
    return this.registry.listAuthorizedManifests(scope);
  }

  /** List authorized canonical MCP Registry entries for the caller scope. */
  registryEntries(scope?: Partial<InvocationContext>): McpRegistryEntrySummary[] {
    return this.registry.listRegistryEntries(scope);
  }

  /** Get a health summary of registered services (scoped + without leaking internal capability names by default). */
  healthSummary(
    includeCapabilities = false,
    scope?: Partial<InvocationContext>,
    redactServices = false
  ): PoolHealthSummary {
    const entries = scope ? this.registry.listAuthorized(scope) : this.registry.list();
    return this.health.summary({ includeCapabilities, entries, redactServices });
  }

  /** Run health checks on all services. */
  async checkAllHealth(bindingResolver: BindingResolver): Promise<number> {
    return this.health.checkAll(bindingResolver);
  }
}

export { Pool as McpRegistryService };
