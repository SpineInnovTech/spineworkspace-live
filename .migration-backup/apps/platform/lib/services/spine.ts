"use client";

import { ServiceClient, type PaginatedResponse } from "./types";

/**
 * Spine Service Client
 *
 * Manages:
 * - Operational truth (entities & relationships)
 * - Entity versioning & lineage
 * - Timeline events
 * - External identity mapping
 *
 * Service: services/spine
 * Routes: /api/v1/spine/*
 */

export interface Entity {
  id: string;
  tenantId: string;
  type: string;
  attributes: Record<string, unknown>;
  version: number;
  createdAt: string;
  updatedAt: string;
  createdBy: string;
  updatedBy: string;
  metadata?: Record<string, unknown>;
}

export interface EntityRelationship {
  id: string;
  sourceEntityId: string;
  targetEntityId: string;
  type: string;
  attributes?: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
}

export interface EntityVersion {
  id: string;
  entityId: string;
  version: number;
  changes: Record<string, { from: unknown; to: unknown }>;
  changedBy: string;
  changedAt: string;
  reason?: string;
}

export interface TimelineEvent {
  id: string;
  tenantId: string;
  entityId: string;
  eventType: string;
  timestamp: string;
  actor: string;
  description: string;
  data: Record<string, unknown>;
}

export interface ExternalIdentity {
  id: string;
  entityId: string;
  externalSystem: string;
  externalId: string;
  externalMetadata?: Record<string, unknown>;
  syncedAt: string;
}

export interface EntityLineage {
  entityId: string;
  type: string;
  ancestors: { entityId: string; distance: number }[];
  descendants: { entityId: string; distance: number }[];
}

export interface EntitySearch {
  query: string;
  filters?: {
    type?: string;
    entityId?: string;
    createdAfter?: string;
    createdBefore?: string;
  };
}

export interface SpineQuery {
  entityType: string;
  filter?: Record<string, unknown>;
  sort?: { field: string; order: "asc" | "desc" }[];
  limit?: number;
  offset?: number;
}

export class SpineClient extends ServiceClient {
  /**
   * Create an entity
   */
  async createEntity(input: any): Promise<Entity> {
    return this.post<Entity>("/spine/entities", {
      tenantId: input.tenantId || "default",
      attributes: input.data || input.attributes || {},
      type: input.type || "generic",
      ...input,
    });
  }

  /**
   * Get an entity
   */
  async getEntity(entityId: string): Promise<Entity> {
    return this.get<Entity>(`/spine/entities/${entityId}`);
  }

  /**
   * List entities
   */
  async listEntities(
    tenantId = "default",
    type?: string,
    page = 1,
    limit = 20
  ): Promise<PaginatedResponse<Entity>> {
    const query = new URLSearchParams({
      tenantId,
      ...(type && { type }),
      page: String(page),
      limit: String(limit),
    });
    return this.get<PaginatedResponse<Entity>>(`/spine/entities?${query}`);
  }

  /**
   * Update an entity
   */
  async updateEntity(
    entityId: string,
    input: {
      attributes: Partial<Record<string, unknown>>;
      reason?: string;
    }
  ): Promise<Entity> {
    return this.patch<Entity>(`/spine/entities/${entityId}`, input);
  }

  /**
   * Delete an entity
   */
  async deleteEntity(entityId: string): Promise<void> {
    await this.delete(`/spine/entities/${entityId}`);
  }

  /**
   * Create relationship between entities
   */
  async createRelationship(input: {
    sourceEntityId: string;
    targetEntityId: string;
    type: string;
    attributes?: Record<string, unknown>;
  }): Promise<EntityRelationship> {
    return this.post<EntityRelationship>("/spine/relationships", input);
  }

  /**
   * Get relationship
   */
  async getRelationship(relationshipId: string): Promise<EntityRelationship> {
    return this.get<EntityRelationship>(`/spine/relationships/${relationshipId}`);
  }

  /**
   * List relationships for entity
   */
  async listRelationships(
    entityId = "default",
    direction: "inbound" | "outbound" | "both" = "both"
  ): Promise<EntityRelationship[]> {
    return this.get<EntityRelationship[]>(
      `/spine/entities/${entityId}/relationships?direction=${direction}`
    );
  }

  /**
   * Delete relationship
   */
  async deleteRelationship(relationshipId: string): Promise<void> {
    await this.delete(`/spine/relationships/${relationshipId}`);
  }

  /**
   * Get entity version history
   */
  async getVersionHistory(entityId: string): Promise<EntityVersion[]> {
    return this.get<EntityVersion[]>(`/spine/entities/${entityId}/versions`);
  }

  /**
   * Get specific version
   */
  async getEntityVersion(entityId: string, version: number): Promise<Entity> {
    return this.get<Entity>(`/spine/entities/${entityId}/versions/${version}`);
  }

  /**
   * Get entity lineage (ancestors & descendants)
   */
  async getLineage(entityId: string): Promise<EntityLineage> {
    return this.get<EntityLineage>(`/spine/entities/${entityId}/lineage`);
  }

  /**
   * Get timeline events for entity
   */
  async getTimeline(
    entityId: string,
    page = 1,
    limit = 50
  ): Promise<PaginatedResponse<TimelineEvent>> {
    return this.get<PaginatedResponse<TimelineEvent>>(
      `/spine/entities/${entityId}/timeline?page=${page}&limit=${limit}`
    );
  }

  /**
   * Create timeline event
   */
  async createTimelineEvent(input: {
    tenantId: string;
    entityId: string;
    eventType: string;
    description: string;
    data?: Record<string, unknown>;
  }): Promise<TimelineEvent> {
    return this.post<TimelineEvent>("/spine/timeline", input);
  }

  /**
   * Map external identity to entity
   */
  async mapExternalIdentity(input: {
    entityId: string;
    externalSystem: string;
    externalId: string;
    externalMetadata?: Record<string, unknown>;
  }): Promise<ExternalIdentity> {
    return this.post<ExternalIdentity>("/spine/external-identities", input);
  }

  /**
   * Get external identity mapping
   */
  async getExternalIdentity(externalSystem: string, externalId: string): Promise<ExternalIdentity> {
    return this.get<ExternalIdentity>(
      `/spine/external-identities?system=${externalSystem}&id=${externalId}`
    );
  }

  /**
   * Search entities using Spine query
   */
  async search(tenantId: string, query: SpineQuery): Promise<PaginatedResponse<Entity>> {
    return this.post<PaginatedResponse<Entity>>(`/spine/search?tenantId=${tenantId}`, query);
  }

  /**
   * Batch get entities
   */
  async getEntitiesBatch(entityIds: string[]): Promise<Entity[]> {
    return this.post<Entity[]>("/spine/entities/batch", { entityIds });
  }

  /**
   * Bulk update entities
   */
  async bulkUpdateEntities(input: {
    entityIds: string[];
    attributes: Record<string, unknown>;
    reason?: string;
  }): Promise<{ updated: number; failed: number }> {
    return this.post<{ updated: number; failed: number }>("/spine/entities/bulk-update", input);
  }
}

export const spineClient = new SpineClient();
