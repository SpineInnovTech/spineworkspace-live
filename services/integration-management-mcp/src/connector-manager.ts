/**
 * Integration Management MCP — Connector Manager.
 *
 * Handles connector lifecycle: install, configure, enable, disable, remove.
 * Uses in-memory store backed by D1/KV in production.
 */

import type { Connector, ConnectorCapability, ConnectorStatus } from "./types";

export class ConnectorManager {
  /** connectorId → Connector */
  private connectors = new Map<string, Connector>();

  /**
   * Install a new connector.
   */
  install(
    provider: string,
    name: string,
    tenantId: string,
    config: Record<string, unknown> = {},
    capabilities: ConnectorCapability[] = [],
  ): Connector {
    const id = `conn_${provider}_${Date.now()}`;
    const connector: Connector = {
      id,
      name,
      provider,
      version: "1.0.0",
      status: "installed",
      config,
      capabilities,
      lastSyncAt: null,
      lastSuccessAt: null,
      tenantId,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    this.connectors.set(id, connector);
    return connector;
  }

  /**
   * Configure a connector with new settings.
   */
  configure(
    connectorId: string,
    config: Record<string, unknown>,
  ): Connector {
    const connector = this.get(connectorId);
    connector.config = { ...connector.config, ...config };
    connector.status = "configured";
    connector.updatedAt = new Date().toISOString();
    return connector;
  }

  /**
   * Enable a connector (activate it).
   */
  enable(connectorId: string): Connector {
    const connector = this.get(connectorId);
    connector.status = "active";
    connector.updatedAt = new Date().toISOString();
    return connector;
  }

  /**
   * Disable a connector.
   */
  disable(connectorId: string): Connector {
    const connector = this.get(connectorId);
    connector.status = "disabled";
    connector.updatedAt = new Date().toISOString();
    return connector;
  }

  /**
   * Remove a connector.
   */
  remove(connectorId: string): boolean {
    return this.connectors.delete(connectorId);
  }

  /**
   * Get a connector by ID.
   */
  get(connectorId: string): Connector {
    const connector = this.connectors.get(connectorId);
    if (!connector) {
      throw new Error(`Connector not found: ${connectorId}`);
    }
    return connector;
  }

  /**
   * List all connectors, optionally filtered by tenant and status.
   */
  list(
    tenantId?: string,
    status?: ConnectorStatus,
    provider?: string,
  ): Connector[] {
    let result = Array.from(this.connectors.values());

    if (tenantId) {
      result = result.filter((c) => c.tenantId === tenantId);
    }
    if (status) {
      result = result.filter((c) => c.status === status);
    }
    if (provider) {
      result = result.filter((c) => c.provider === provider);
    }

    return result.sort(
      (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
    );
  }

  /**
   * List all unique providers across all connectors.
   */
  listProviders(): string[] {
    const providers = new Set<string>();
    for (const connector of this.connectors.values()) {
      providers.add(connector.provider);
    }
    return Array.from(providers).sort();
  }

  /**
   * Update connector sync timestamps.
   */
  updateSync(
    connectorId: string,
    success: boolean,
  ): Connector {
    const connector = this.get(connectorId);
    const now = new Date().toISOString();
    connector.lastSyncAt = now;
    if (success) {
      connector.lastSuccessAt = now;
      connector.status = "active";
    } else {
      connector.status = "error";
    }
    connector.updatedAt = now;
    return connector;
  }

  /**
   * Clear error status on a connector.
   */
  clearError(connectorId: string): Connector {
    const connector = this.get(connectorId);
    if (connector.status === "error") {
      connector.status = "active";
    }
    connector.error = undefined;
    connector.updatedAt = new Date().toISOString();
    return connector;
  }

  /**
   * Get connector count by status.
   */
  stats(tenantId?: string): {
    total: number;
    active: number;
    disabled: number;
    error: number;
    installed: number;
    configured: number;
  } {
    const all = this.list(tenantId);
    return {
      total: all.length,
      active: all.filter((c) => c.status === "active").length,
      disabled: all.filter((c) => c.status === "disabled").length,
      error: all.filter((c) => c.status === "error").length,
      installed: all.filter((c) => c.status === "installed").length,
      configured: all.filter((c) => c.status === "configured").length,
    };
  }
}
