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
  ): PoolEntry {
    if (this.services.has(manifest.id)) {
      throw new Error(`MCP service "${manifest.id}" is already registered`);
    }

    const entry: PoolEntry = {
      manifest,
      targetBinding,
      status: this.freshStatus(),
      registeredAt: new Date().toISOString(),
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
   * Resolve a capability query to the best-matching MCP.
   * Uses first-registered-wins for services providing the same capability.
   * Version resolution is exact-match currently (semver range TBD).
   */
  resolve(query: CapabilityQuery): CapabilityResolution | null {
    const providers = this.capabilityIndex.get(query.capability);
    if (!providers || providers.length === 0) return null;

    for (const serviceId of providers) {
      const entry = this.services.get(serviceId);
      if (!entry) continue;

      const match = entry.manifest.capabilities.find(
        (c) => c.name === query.capability,
      );
      if (!match) continue;

      // If version constraint specified, check exact match for now
      if (query.version && match.version !== query.version) continue;

      return {
        declaration: match,
        service: entry.manifest,
        targetBinding: entry.targetBinding,
      };
    }

    return null;
  }

  /**
   * Resolve a capability and return the service binding name.
   * Convenience wrapper that throws on failure.
   */
  resolveBinding(query: CapabilityQuery): string {
    const resolution = this.resolve(query);
    if (!resolution) {
      throw new Error(
        `No MCP provides capability "${query.capability}"${query.version ? ` at version "${query.version}"` : ""}`,
      );
    }
    return resolution.targetBinding;
  }

  // ── Status ──────────────────────────────────────────────────────────────

  /** Update the health status for a registered service. */
  updateStatus(
    serviceId: string,
    status: Partial<PoolEntryStatus>,
  ): void {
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
