/**
 * Spine — Entity Store.
 *
 * Generic in-memory entity store backed by Cloudflare D1 in production.
 * Each entity type gets its own table. Queries support filtering by
 * tenant, status, and arbitrary fields.
 */

export interface EntityStoreOptions {
  /** Entity type name (used as table name). */
  entityType: string;
}

export interface EntityFilter {
  tenantId?: string;
  status?: string;
  provider?: string;
  [key: string]: unknown;
}

export interface PaginationOptions {
  limit?: number;
  offset?: number;
}

export interface PaginatedResult<T> {
  items: T[];
  total: number;
  limit: number;
  offset: number;
}

/**
 * Generic entity store for Spine entities.
 * Uses in-memory Map for dev; backed by D1 in production.
 */
export class EntityStore<T extends { id: string; tenantId: string }> {
  private entities = new Map<string, T>();
  private entityType: string;

  constructor(options: EntityStoreOptions) {
    this.entityType = options.entityType;
  }

  /**
   * Upsert an entity.
   */
  upsert(entity: T): T {
    this.entities.set(entity.id, entity);
    return entity;
  }

  /**
   * Get an entity by ID.
   */
  get(id: string): T | undefined {
    return this.entities.get(id);
  }

  /**
   * Get an entity by ID, throwing if not found.
   */
  getOrThrow(id: string): T {
    const entity = this.entities.get(id);
    if (!entity) {
      throw new Error(`${this.entityType} not found: ${id}`);
    }
    return entity;
  }

  /**
   * Delete an entity by ID.
   */
  delete(id: string): boolean {
    return this.entities.delete(id);
  }

  /**
   * List entities with optional filtering and pagination.
   */
  list(
    filter: EntityFilter = {},
    pagination: PaginationOptions = {},
  ): PaginatedResult<T> {
    let result = Array.from(this.entities.values());

    // Apply filters
    if (filter.tenantId) {
      result = result.filter((e) => e.tenantId === filter.tenantId);
    }
    if (filter.status) {
      result = result.filter((e: any) => e.status === filter.status);
    }
    if (filter.provider) {
      result = result.filter((e: any) => e.provider === filter.provider);
    }

    // Custom field filters
    for (const [key, value] of Object.entries(filter)) {
      if (["tenantId", "status", "provider"].includes(key)) continue;
      result = result.filter((e: any) => e[key] === value);
    }

    const total = result.length;
    const limit = pagination.limit ?? 50;
    const offset = pagination.offset ?? 0;

    return {
      items: result.slice(offset, offset + limit),
      total,
      limit,
      offset,
    };
  }

  /**
   * Count entities matching a filter.
   */
  count(filter: EntityFilter = {}): number {
    return this.list(filter, { limit: Number.MAX_SAFE_INTEGER }).total;
  }

  /**
   * Find entities matching a predicate.
   */
  find(predicate: (entity: T) => boolean): T | undefined {
    return Array.from(this.entities.values()).find(predicate);
  }

  /**
   * Find all entities matching a predicate.
   */
  findAll(predicate: (entity: T) => boolean): T[] {
    return Array.from(this.entities.values()).filter(predicate);
  }

  /**
   * Update an entity by ID with a partial patch.
   */
  update(id: string, patch: Partial<T>): T {
    const entity = this.getOrThrow(id);
    const updated = { ...entity, ...patch, id, updatedAt: new Date().toISOString() } as T;
    this.entities.set(id, updated);
    return updated;
  }

  /**
   * Get all entities (for bulk operations).
   */
  all(): T[] {
    return Array.from(this.entities.values());
  }
}
