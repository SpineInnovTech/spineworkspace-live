/**
 * MCP Pool — Health Monitor.
 *
 * Periodically checks registered MCP health and updates status.
 */

import type { Registry } from "./registry";
import type { PoolEntry, PoolHealthSummary, PoolHealthEntry } from "./types";

export class HealthMonitor {
  private registry: Registry;

  constructor(registry: Registry) {
    this.registry = registry;
  }

  /**
   * Generate a health summary across visible registered services.
   * Capability lists are omitted by default so health probes never leak restricted internals.
   */
  summary(
    options: { includeCapabilities?: boolean; entries?: PoolEntry[]; redactServices?: boolean } = {}
  ): PoolHealthSummary {
    const entries = options.entries ?? this.registry.list();
    const services: PoolHealthEntry[] = entries.map((e) => ({
      serviceId: e.manifest.id,
      serviceName: e.manifest.name,
      version: e.manifest.version,
      status: e.revoked ? "unhealthy" : e.status.kind,
      lastChecked: e.status.lastChecked,
      capabilityCount: e.manifest.capabilities.length,
      ...(options.includeCapabilities
        ? { capabilities: e.manifest.capabilities.map((c) => c.name) }
        : {}),
    }));

    const healthy = services.filter((s) => s.status === "healthy").length;
    const degraded = services.filter((s) => s.status === "degraded").length;
    const unhealthy = services.filter(
      (s) => s.status === "unhealthy" || s.status === "unknown"
    ).length;

    return {
      overall: unhealthy > 0 ? "unhealthy" : degraded > 0 ? "degraded" : "healthy",
      services: options.redactServices ? [] : services,
      total: services.length,
      healthy,
      degraded,
      unhealthy,
    };
  }

  /**
   * Ping an MCP's health endpoint.
   * Expects a Fetcher (service binding) with a /health route returning 200.
   * Updates the registry entry status.
   */
  async check(serviceId: string, target: Fetcher, healthEndpoint = "/health"): Promise<boolean> {
    try {
      const response = await target.fetch(new Request(healthEndpoint, { method: "GET" }));
      const isHealthy = response.ok;

      this.registry.updateStatus(serviceId, {
        kind: isHealthy ? "healthy" : "degraded",
        lastChecked: new Date().toISOString(),
        lastError: isHealthy ? undefined : `Health check returned ${response.status}`,
      });

      return isHealthy;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Health check failed";
      this.registry.updateStatus(serviceId, {
        kind: "unhealthy",
        lastChecked: new Date().toISOString(),
        lastError: errorMessage,
      });
      return false;
    }
  }

  /**
   * Check health of all registered services.
   * Returns count of healthy services.
   */
  async checkAll(bindingResolver: (bindingName: string) => Fetcher | undefined): Promise<number> {
    const entries = this.registry.list();
    let healthyCount = 0;

    for (const entry of entries) {
      const target = bindingResolver(entry.targetBinding);
      if (!target) {
        this.registry.updateStatus(entry.manifest.id, {
          kind: "unhealthy",
          lastChecked: new Date().toISOString(),
          lastError: `No binding available for "${entry.targetBinding}"`,
        });
        continue;
      }

      const healthy = await this.check(entry.manifest.id, target, entry.manifest.healthEndpoint);
      if (healthy) healthyCount++;
    }

    return healthyCount;
  }
}
