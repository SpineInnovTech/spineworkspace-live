/**
 * IntegrateWise — Spine Entity Store.
 *
 * Generic entity store backed by Cloudflare D1 by default.
 * This is the platform's single source of truth for operational entities.
 */
import type { TimelineEventCategory } from "@integratewise/spine-entities";

export interface EntityStoreOptions {
  /** Entity type name, used as D1 table name. */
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

export function prefixToCategory(prefix: string): TimelineEventCategory {
  if (prefix === "sync-jobs") return "sync";
  const normalized = prefix.replace("-", "_") as TimelineEventCategory;
  if (
    normalized === "connection" ||
    normalized === "connector" ||
    normalized === "sync" ||
    normalized === "webhook" ||
    normalized === "schema" ||
    normalized === "capability" ||
    normalized === "task" ||
    normalized === "governance" ||
    normalized === "system"
  ) {
    return normalized;
  }
  return "system";
}

export class EntityStore<T extends { id: string; tenantId: string }> {
  private readonly entityType: string;
  private readonly db: D1Database;
  #entities = new Map<string, T>();

  constructor(options: EntityStoreOptions & { db: D1Database }) {
    this.entityType = options.entityType;
    this.db = options.db;
  }

  /** Upsert an entity. */
  upsert(entity: T): T {
    this.persist(entity);
    this.#entities.set(entity.id, entity);
    return entity;
  }

  /** Get an entity by ID. */
  get(id: string): T | undefined {
    return this.#entities.get(id) ?? this.hydrate(id);
  }

  /** Get an entity by ID, throwing if not found. */
  getOrThrow(id: string): T {
    const entity = this.get(id);
    if (!entity) {
      throw new Error(`${this.entityType} not found: ${id}`);
    }
    return entity;
  }

  /** Delete an entity by ID. */
  delete(id: string): boolean {
    const removed = this.remove(id);
    if (removed) {
      this.#entities.delete(id);
    }
    return removed;
  }

  /** List entities with optional filtering and pagination. */
  list(
    filter: EntityFilter = {},
    pagination: PaginationOptions = {},
  ): PaginatedResult<T> {
    let result = Array.from(this.#entities.values());

    if (filter.tenantId) {
      result = result.filter((e) => e.tenantId === filter.tenantId);
    }
    if (filter.status) {
      result = result.filter((e: any) => e.status === filter.status);
    }
    if (filter.provider) {
      result = result.filter((e: any) => e.provider === filter.provider);
    }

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

  /** Count entities matching a filter. */
  count(filter: EntityFilter = {}): number {
    return this.list(filter, { limit: Number.MAX_SAFE_INTEGER }).total;
  }

  /** Find entities matching a predicate. */
  find(predicate: (entity: T) => boolean): T | undefined {
    return Array.from(this.#entities.values()).find(predicate);
  }

  /** Find all entities matching a predicate. */
  findAll(predicate: (entity: T) => boolean): T[] {
    return Array.from(this.#entities.values()).filter(predicate);
  }

  /** Update an entity by ID with a partial patch. */
  update(id: string, patch: Partial<T>): T {
    const entity = this.getOrThrow(id);
    const updated = { ...entity, ...patch, id, updatedAt: new Date().toISOString() } as T;
    this.persist(updated);
    this.#entities.set(id, updated);
    return updated;
  }

  /** Get all entities for bulk operations. */
  all(): T[] {
    return Array.from(this.#entities.values());
  }

  /** Persist a single entity to D1. */
  private persist(entity: T): void {
    const payload = JSON.stringify(entity as unknown as Record<string, unknown>);
    this.db
      .prepare(
        `INSERT INTO ${this.entityType} (id, payload, tenant_id, updated_at)
         VALUES (?, ?, ?, ?)
         ON CONFLICT(id) DO UPDATE SET payload = excluded.payload, updated_at = excluded.updated_at`
      )
      .bind(entity.id, payload, entity.tenantId, new Date().toISOString())
      .run();
  }

  /** Hydrate one entity from D1. */
  private hydrate(id: string): T | undefined {
    const row = this.db
      .prepare(`SELECT payload FROM ${this.entityType} WHERE id = ? LIMIT 1`)
      .bind(id)
      .first() as unknown as { payload: string } | null;

    if (!row) return undefined;
    try {
      return JSON.parse(row.payload) as T;
    } catch {
      return undefined;
    }
  }

  /** Remove one entity from D1. */
  private remove(id: string): boolean {
    const result = this.db
      .prepare(`DELETE FROM ${this.entityType} WHERE id = ?`)
      .bind(id)
      .run();

    return (result as any).meta?.changed ?? false;
  }
}
