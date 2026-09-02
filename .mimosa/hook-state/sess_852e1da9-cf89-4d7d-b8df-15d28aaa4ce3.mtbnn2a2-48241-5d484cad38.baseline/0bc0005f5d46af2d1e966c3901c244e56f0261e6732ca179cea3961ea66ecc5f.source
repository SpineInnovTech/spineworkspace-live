"use client";

import { ServiceClient, type PaginatedResponse } from "./types";

/**
 * Connectors Service Client
 *
 * Manages:
 * - Connector catalog & discovery
 * - Connection activation & state
 * - Entity sync & hydration
 * - Connection lifecycle
 *
 * Services: services/integration-management-mcp, services/connector-sync, services/loader
 * Routes: /api/v1/connectors/*
 */

export interface ConnectorCatalogItem {
  id: string;
  name: string;
  description: string;
  category: string;
  icon?: string;
  authType: "oauth" | "api-key" | "basic";
  scopes?: string[];
  status: "available" | "beta" | "deprecated";
  createdAt: string;
}

export interface TenantConnection {
  id: string;
  tenantId: string;
  connectorId: string;
  status: "connecting" | "connected" | "error" | "revoked";
  authType: "oauth" | "api-key";
  scopes: string[];
  connectedAt: string;
  lastSyncAt?: string;
  errorMessage?: string;
  syncStatus: "idle" | "syncing" | "error";
  metadata?: Record<string, unknown>;
}

export interface EntitySyncState {
  connectionId: string;
  entityType: string;
  status: "pending" | "syncing" | "synced" | "error";
  recordsProcessed: number;
  recordsFailed: number;
  lastSyncAt?: string;
  nextSyncAt?: string;
  errorMessage?: string;
}

export interface ConnectorCapability {
  action: string;
  entity: string;
  permissions: string[];
  rateLimit?: {
    requestsPerSecond: number;
    burstSize: number;
  };
}

export interface SyncRun {
  id: string;
  connectionId: string;
  startedAt: string;
  completedAt?: string;
  status: "running" | "completed" | "failed";
  entitiesSynced: number;
  entitiesFailed: number;
  durationMs?: number;
  errorMessage?: string;
}

export interface HydrationResult {
  connectionId: string;
  entityType: string;
  recordsHydrated: number;
  recordsFailed: number;
  completedAt: string;
}

export class ConnectorsClient extends ServiceClient {
  /**
   * Get connector catalog (all available connectors)
   */
  async getCatalog(): Promise<ConnectorCatalogItem[]> {
    return this.get<ConnectorCatalogItem[]>("/connectors/catalog");
  }

  async list(): Promise<ConnectorCatalogItem[]> {
    return this.getCatalog();
  }

  /**
   * Get a specific connector from catalog
   */
  async getCatalogItem(connectorId: string): Promise<ConnectorCatalogItem> {
    return this.get<ConnectorCatalogItem>(`/connectors/catalog/${connectorId}`);
  }

  async getConnector(connectorId: string): Promise<ConnectorCatalogItem> {
    return this.getCatalogItem(connectorId);
  }

  async createConnector(input: any): Promise<TenantConnection> {
    return this.createConnection({
      tenantId: input.tenantId || "tenant-default",
      connectorId: input.name || input.connectorId || "custom",
      authType: input.authType || "api-key",
      ...input,
    });
  }

  async syncConnector(connectorId: string): Promise<any> {
    return this.triggerSync(connectorId);
  }

  /**
   * List tenant connections (paginated)
   */
  async listConnections(
    tenantId: string,
    page = 1,
    limit = 20
  ): Promise<PaginatedResponse<TenantConnection>> {
    return this.get<PaginatedResponse<TenantConnection>>(
      `/connectors/connections?tenantId=${tenantId}&page=${page}&limit=${limit}`
    );
  }

  /**
   * Get a single connection
   */
  async getConnection(connectionId: string): Promise<TenantConnection> {
    return this.get<TenantConnection>(`/connectors/connections/${connectionId}`);
  }

  /**
   * Create a new connection
   */
  async createConnection(input: {
    tenantId: string;
    connectorId: string;
    authType: "oauth" | "api-key";
    credentials?: Record<string, string>;
    scopes?: string[];
  }): Promise<TenantConnection> {
    return this.post<TenantConnection>("/connectors/connections", input);
  }

  /**
   * Update connection credentials
   */
  async updateConnection(
    connectionId: string,
    input: {
      credentials?: Record<string, string>;
      scopes?: string[];
    }
  ): Promise<TenantConnection> {
    return this.patch<TenantConnection>(`/connectors/connections/${connectionId}`, input);
  }

  /**
   * Disconnect (revoke) a connection
   */
  async revokeConnection(connectionId: string): Promise<void> {
    await this.delete(`/connectors/connections/${connectionId}`);
  }

  /**
   * Get entity sync state for a connection
   */
  async getEntitySyncState(connectionId: string, entityType: string): Promise<EntitySyncState> {
    return this.get<EntitySyncState>(`/connectors/connections/${connectionId}/sync/${entityType}`);
  }

  /**
   * Get connector capabilities (what this connector can do)
   */
  async getCapabilities(connectorId: string): Promise<ConnectorCapability[]> {
    return this.get<ConnectorCapability[]>(`/connectors/catalog/${connectorId}/capabilities`);
  }

  /**
   * Trigger sync for a connection
   */
  async triggerSync(connectionId: string, entityTypes?: string[]): Promise<SyncRun> {
    return this.post<SyncRun>(`/connectors/connections/${connectionId}/sync`, {
      entityTypes,
    });
  }

  /**
   * Get sync run history
   */
  async getSyncHistory(
    connectionId: string,
    page = 1,
    limit = 20
  ): Promise<PaginatedResponse<SyncRun>> {
    return this.get<PaginatedResponse<SyncRun>>(
      `/connectors/connections/${connectionId}/sync-history?page=${page}&limit=${limit}`
    );
  }

  /**
   * Get sync run details
   */
  async getSyncRun(connectionId: string, runId: string): Promise<SyncRun> {
    return this.get<SyncRun>(`/connectors/connections/${connectionId}/sync-history/${runId}`);
  }

  /**
   * Trigger hydration (load initial data into Spine)
   */
  async triggerHydration(connectionId: string, entityTypes: string[]): Promise<HydrationResult> {
    return this.post<HydrationResult>(`/connectors/connections/${connectionId}/hydrate`, {
      entityTypes,
    });
  }

  /**
   * Check connection health (test credentials)
   */
  async testConnection(connectionId: string): Promise<{ healthy: boolean; message: string }> {
    return this.get<{ healthy: boolean; message: string }>(
      `/connectors/connections/${connectionId}/test`
    );
  }
}

export const connectorsClient = new ConnectorsClient();
