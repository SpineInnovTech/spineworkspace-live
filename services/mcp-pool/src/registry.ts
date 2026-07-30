/**
 * MCP Pool — Capability Registry.
 *
 * Maintains the set of registered MCP services and provides lookups
 * by capability name and version. Backed by in-memory state; can be
 * extended with KV persistence for multi-worker durability.
 */

import type {
  MCPServiceManifest,
  PoolEntry,
  PoolEntryStatus,
  CapabilityQuery,
  CapabilityResolution,
  InvocationContext,
} from "./types";

export class Registry {
  /** Service ID → PoolEntry */
  private services = new Map<string, PoolEntry>();

  /** Capability name → array of service IDs that provide it (ordered by registration). */
  private capabilityIndex = new Map<string, string[]>();

  // ── Registration ────────────────────────────────────────────────────────

  /**
   * Register an MCP service with the pool.
   * Throws if a service with the same ID is already registered.
   */
  register(
    manifest: MCPServiceManifest,
    targetBinding: string,
    allowedTenants: string[] = [],
    allowedUsers: string[] = []
  ): PoolEntry {
    if (this.services.has(manifest.id)) {
      throw new Error(`MCP service "${manifest.id}" is already registered`);
    }

    const entry: PoolEntry = {
      manifest,
      targetBinding,
      status: this.freshStatus(),
      registeredAt: new Date().toISOString(),
      allowedTenants,
      allowedUsers,
    };

    this.services.set(manifest.id, entry);

    // Index each capability
    for (const cap of manifest.capabilities) {
      const existing = this.capabilityIndex.get(cap.name) || [];
      existing.push(manifest.id);
      this.capabilityIndex.set(cap.name, existing);
    }

    return entry;
  }

  /**
   * Unregister an MCP service. Returns true if removed.
   */
  unregister(serviceId: string): boolean {
    const entry = this.services.get(serviceId);
    if (!entry) return false;

    // Remove from capability index
    for (const cap of entry.manifest.capabilities) {
      const providers = this.capabilityIndex.get(cap.name);
      if (providers) {
        const filtered = providers.filter((id) => id !== serviceId);
        if (filtered.length === 0) {
          this.capabilityIndex.delete(cap.name);
        } else {
          this.capabilityIndex.set(cap.name, filtered);
        }
      }
    }

    this.services.delete(serviceId);
    return true;
  }

  // ── Lookup ──────────────────────────────────────────────────────────────

  /** Get a registered entry by service ID. */
  get(serviceId: string): PoolEntry | undefined {
    return this.services.get(serviceId);
  }

  /** List all registered entries. */
  list(): PoolEntry[] {
    return Array.from(this.services.values());
  }

  /** List all registered service manifests. */
  listManifests(): MCPServiceManifest[] {
    return this.list().map((e) => e.manifest);
  }

  /** List all unique capability names across the pool. */
  listCapabilityNames(): string[] {
    return Array.from(this.capabilityIndex.keys()).sort();
  }

  // ── Resolution ──────────────────────────────────────────────────────────

  /**
   * Every registered service that satisfies the query, in registration order.
   *
   * Several MCPs legitimately declare the same capability name — Spine, Provider
   * Management and Integration Management all expose `connections.*` /
   * `connectors.*` over different stores. The caller must say which one it
   * means; see `resolve`.
   */
  candidates(query: CapabilityQuery): CapabilityResolution[] {
    const providers = this.capabilityIndex.get(query.capability);
    if (!providers || providers.length === 0) return [];

    const matches: CapabilityResolution[] = [];
    for (const serviceId of providers) {
      if (query.service && serviceId !== query.service) continue;

      const entry = this.services.get(serviceId);
      if (!entry) continue;

      const match = entry.manifest.capabilities.find((c) => c.name === query.capability);
      if (!match) continue;

      // If version constraint specified, check exact match for now
      if (query.version && match.version !== query.version) continue;

      matches.push({
        declaration: match,
        service: entry.manifest,
        targetBinding: entry.targetBinding,
      });
    }
    return matches;
  }

  /**
   * Resolve a capability query to exactly one MCP.
   *
   * Fails closed on ambiguity: if two registered services declare the same
   * capability name and the query does not name one, this returns `null`
   * rather than picking the first registration. Silently preferring whichever
   * MCP registered first would route canonical Spine reads and writes to a
   * different store the moment another service is bound.
   *
   * Version resolution is exact-match currently (semver range TBD).
   */
  resolve(query: CapabilityQuery): CapabilityResolution | null {
    const matches = this.candidates(query);
    return matches.length === 1 ? matches[0] : null;
  }

  /**
   * Resolve a capability with tenant/client/org governance enforcement.
   *
   * Applies constraints in order:
   * 1. Registered tenant/user scope
   * 2. Plane compatibility
   * 3. Cross-tenant invocation rules
   * 4. Machine/client invocation rules
   */
  resolveWithGovernance(
    query: CapabilityQuery,
    context: InvocationContext
  ): CapabilityResolution | { status: "error"; error: string } {
    const matches = this.candidates(query);
    if (matches.length > 1) {
      return {
        status: "error",
        error:
          `Capability "${query.capability}" is provided by ${matches.length} services ` +
          `(${matches.map((m) => m.service.id).join(", ")}); ` +
          `specify "service" to choose one`,
      };
    }

    const resolution = matches[0];
    if (!resolution) {
      return {
        status: "error",
        error: `Capability "${query.capability}"${query.version ? ` (v${query.version})` : ""} not found in pool`,
      };
    }

    const capability = resolution.declaration;
    const service = resolution.service;
    const entry = this.services.get(service.id);
    if (!entry) {
      return {
        status: "error",
        error: `Resolved service "${service.id}" is not registered`,
      };
    }

    if (entry.allowedTenants.length > 0 && !entry.allowedTenants.includes(context.tenantId)) {
      return {
        status: "error",
        error: `Tenant "${context.tenantId}" is not allowed to invoke service "${service.id}"`,
      };
    }

    if (entry.allowedUsers.length > 0 && !entry.allowedUsers.includes(context.userId)) {
      return {
        status: "error",
        error: `User "${context.userId}" is not allowed to invoke service "${service.id}"`,
      };
    }

    const inferredPlane =
      service.description?.includes("AI") ||
      service.description?.includes("reasoning") ||
      service.description?.includes("search")
        ? "cognitive"
        : "operational";
    const capabilityPlane = capability.plane ?? inferredPlane;

    // 2. Plane compatibility
    if (context.plane && context.plane !== capabilityPlane) {
      return {
        status: "error",
        error: `Plane mismatch: request is "${context.plane}", but capability "${query.capability}" is "${capabilityPlane}"`,
      };
    }

    // 3. Cross-tenant constraints
    const isCrossTenant =
      typeof context.targetTenantId === "string" &&
      context.targetTenantId.length > 0 &&
      context.targetTenantId !== context.tenantId;

    if (isCrossTenant && !capability.crossTenant) {
      return {
        status: "error",
        error: `Cross-tenant invocation is not allowed for capability "${query.capability}"`,
      };
    }

    // 4. Machine/client constraints
    if (context.isMachineClient && !capability.machineClient) {
      return {
        status: "error",
        error: `Machine/client invocation is not allowed for capability "${query.capability}"`,
      };
    }

    return resolution;
  }

  /**
   * Resolve a capability and return the service binding name.
   * Convenience wrapper that throws on failure.
   */
  resolveBinding(query: CapabilityQuery): string {
    const resolution = this.resolve(query);
    if (!resolution) {
      throw new Error(
        `No MCP provides capability "${query.capability}"${query.version ? ` at version "${query.version}"` : ""}`
      );
    }
    return resolution.targetBinding;
  }

  // ── Status ──────────────────────────────────────────────────────────────

  /** Update the health status for a registered service. */
  updateStatus(serviceId: string, status: Partial<PoolEntryStatus>): void {
    const entry = this.services.get(serviceId);
    if (!entry) return;
    entry.status = { ...entry.status, ...status };
  }

  // ── Internals ───────────────────────────────────────────────────────────

  private freshStatus(): PoolEntryStatus {
    return {
      kind: "unknown",
      lastChecked: null,
    };
  }
}
