/**
 * CouchDB Client — Low-level HTTP wrapper
 *
 * Design decisions:
 * - Pure fetch() — no heavy drivers, works in Cloudflare Workers
 * - Database-per-tenant for strict isolation (Wall 1)
 * - Built-in TTL via _exp field + compaction
 * - No direct mutation of event docs (append-only enforced at service layer)
 */

import type {
  SessionEvent,
  SessionContainer,
  ContinuityCheckpoint,
  ContinuityConfig,
} from "./types";

// ─── Connection ─────────────────────────────────────────────────────────────

export function dbUrl(base: string, dbName: string): string {
  return `${base.replace(/\/$/, "")}/${dbName}`;
}

export function authHeader(user: string, pass: string): string {
  return "Basic " + btoa(`${user}:${pass}`);
}

// ─── Database Management ────────────────────────────────────────────────────

export async function ensureDatabase(
  config: ContinuityConfig,
  dbName: string
): Promise<void> {
  const res = await fetch(dbUrl(config.couchDbUrl, dbName), {
    method: "PUT",
    headers: { Authorization: authHeader(config.couchDbUser, config.couchDbPassword) },
  });
  if (!res.ok && res.status !== 412) {
    // 412 = already exists
    const body = await res.text().catch(() => "");
    throw new Error(`CouchDB create DB failed: ${res.status} ${body}`);
  }
}

export async function databaseExists(
  config: ContinuityConfig,
  dbName: string
): Promise<boolean> {
  const res = await fetch(dbUrl(config.couchDbUrl, dbName), {
    method: "HEAD",
    headers: { Authorization: authHeader(config.couchDbUser, config.couchDbPassword) },
  });
  return res.ok;
}

// ─── Document CRUD ──────────────────────────────────────────────────────────

export async function putDoc<T extends { _id: string; _rev?: string }>(
  config: ContinuityConfig,
  dbName: string,
  doc: T
): Promise<{ id: string; rev: string; ok: boolean }> {
  const encodedId = encodeURIComponent(doc._id);
  const res = await fetch(`${dbUrl(config.couchDbUrl, dbName)}/${encodedId}`, {
    method: "PUT",
    headers: {
      Authorization: authHeader(config.couchDbUser, config.couchDbPassword),
      "Content-Type": "application/json",
    },
    body: JSON.stringify(doc),
  });

  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(`CouchDB PUT failed: ${res.status} ${body}`);
  }

  return res.json() as Promise<{ id: string; rev: string; ok: boolean }>;
}

export async function getDoc<T>(
  config: ContinuityConfig,
  dbName: string,
  docId: string
): Promise<T | null> {
  const res = await fetch(
    `${dbUrl(config.couchDbUrl, dbName)}/${encodeURIComponent(docId)}`,
    {
      headers: { Authorization: authHeader(config.couchDbUser, config.couchDbPassword) },
    }
  );
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`CouchDB GET failed: ${res.status}`);
  return res.json() as Promise<T>;
}

export async function deleteDoc(
  config: ContinuityConfig,
  dbName: string,
  docId: string,
  rev: string
): Promise<void> {
  const res = await fetch(
    `${dbUrl(config.couchDbUrl, dbName)}/${encodeURIComponent(docId)}?rev=${encodeURIComponent(rev)}`,
    {
      method: "DELETE",
      headers: { Authorization: authHeader(config.couchDbUser, config.couchDbPassword) },
    }
  );
  if (!res.ok && res.status !== 404) {
    throw new Error(`CouchDB DELETE failed: ${res.status}`);
  }
}

// ─── Bulk Operations ────────────────────────────────────────────────────────

export async function bulkDocs<T extends { _id: string }>(
  config: ContinuityConfig,
  dbName: string,
  docs: T[]
): Promise<Array<{ id: string; rev?: string; ok: boolean; error?: string }>> {
  const res = await fetch(`${dbUrl(config.couchDbUrl, dbName)}/_bulk_docs`, {
    method: "POST",
    headers: {
      Authorization: authHeader(config.couchDbUser, config.couchDbPassword),
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ docs }),
  });

  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(`CouchDB bulk_docs failed: ${res.status} ${body}`);
  }

  return res.json() as Promise<Array<{ id: string; rev?: string; ok: boolean; error?: string }>>;
}

// ─── Mango Queries (for indexed lookups) ────────────────────────────────────

export interface MangoSelector {
  [key: string]: unknown;
}

export async function findDocs<T>(
  config: ContinuityConfig,
  dbName: string,
  selector: MangoSelector,
  opts?: {
    sort?: Record<string, "asc" | "desc">[];
    limit?: number;
    skip?: number;
    use_index?: string;
    fields?: string[];
  }
): Promise<{ docs: T[]; bookmark?: string; warning?: string }> {
  const body: Record<string, unknown> = { selector };
  if (opts?.sort) body.sort = opts.sort;
  if (opts?.limit) body.limit = opts.limit;
  if (opts?.skip) body.skip = opts.skip;
  if (opts?.use_index) body.use_index = opts.use_index;
  if (opts?.fields) body.fields = opts.fields;

  const res = await fetch(`${dbUrl(config.couchDbUrl, dbName)}/_find`, {
    method: "POST",
    headers: {
      Authorization: authHeader(config.couchDbUser, config.couchDbPassword),
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`CouchDB _find failed: ${res.status} ${text}`);
  }

  return res.json() as Promise<{ docs: T[]; bookmark?: string; warning?: string }>;
}

// ─── Views (for event sequences) ────────────────────────────────────────────

export async function queryView<T>(
  config: ContinuityConfig,
  dbName: string,
  designDoc: string,
  viewName: string,
  opts?: {
    startkey?: unknown;
    endkey?: unknown;
    key?: unknown;
    keys?: unknown[];
    descending?: boolean;
    limit?: number;
    skip?: number;
    include_docs?: boolean;
  }
): Promise<{ rows: Array<{ id: string; key: unknown; value: unknown; doc?: T }>; total_rows?: number; offset?: number }> {
  const params = new URLSearchParams();
  if (opts?.startkey !== undefined) params.set("startkey", JSON.stringify(opts.startkey));
  if (opts?.endkey !== undefined) params.set("endkey", JSON.stringify(opts.endkey));
  if (opts?.key !== undefined) params.set("key", JSON.stringify(opts.key));
  if (opts?.keys !== undefined) params.set("keys", JSON.stringify(opts.keys));
  if (opts?.descending !== undefined) params.set("descending", String(opts.descending));
  if (opts?.limit !== undefined) params.set("limit", String(opts.limit));
  if (opts?.skip !== undefined) params.set("skip", String(opts.skip));
  if (opts?.include_docs !== undefined) params.set("include_docs", String(opts.include_docs));

  const res = await fetch(
    `${dbUrl(config.couchDbUrl, dbName)}/_design/${designDoc}/_view/${viewName}?${params}`,
    {
      headers: { Authorization: authHeader(config.couchDbUser, config.couchDbPassword) },
    }
  );

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`CouchDB view query failed: ${res.status} ${text}`);
  }

  return res.json() as Promise<{
    rows: Array<{ id: string; key: unknown; value: unknown; doc?: T }>;
    total_rows?: number;
    offset?: number;
  }>;
}

// ─── Index Management ───────────────────────────────────────────────────────

export async function createIndex(
  config: ContinuityConfig,
  dbName: string,
  name: string,
  fields: Record<string, "asc" | "desc">[],
  opts?: { partial_filter_selector?: MangoSelector }
): Promise<void> {
  const body: Record<string, unknown> = {
    index: { fields },
    name,
    type: "json",
  };
  if (opts?.partial_filter_selector) {
    body.partial_filter_selector = opts.partial_filter_selector;
  }

  const res = await fetch(`${dbUrl(config.couchDbUrl, dbName)}/_index`, {
    method: "POST",
    headers: {
      Authorization: authHeader(config.couchDbUser, config.couchDbPassword),
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });

  // 200 = created, exists with same def; 202 = accepted
  if (!res.ok && res.status !== 200) {
    const text = await res.text().catch(() => "");
    throw new Error(`CouchDB index create failed: ${res.status} ${text}`);
  }
}

// ─── Design Doc Setup (one-time per-tenant) ─────────────────────────────────

export async function setupTenantDb(
  config: ContinuityConfig,
  tenantId: string
): Promise<void> {
  const dbName = `session_memory_${tenantId}`;
  await ensureDatabase(config, dbName);

  // Mango indexes for fast queries
  await createIndex(config, dbName, "idx-session-events", [
    { session_id: "asc" },
    { timestamp: "asc" },
  ]);

  await createIndex(config, dbName, "idx-user-sessions", [
    { user_id: "asc" },
    { last_event_at: "desc" },
  ]);

  await createIndex(config, dbName, "idx-type-timestamp", [
    { type: "asc" },
    { timestamp: "desc" },
  ]);

  await createIndex(config, dbName, "idx-triage-status", [
    { triage_status: "asc" },
  ], {
    partial_filter_selector: { type: "session.container" },
  });

  // MapReduce views for event sequences (faster than Mango for range scans)
  const designDoc = {
    _id: "_design/events",
    views: {
      by_session: {
        map: `function(doc) {
          if (doc.type !== "session.container" && doc.session_id) {
            emit([doc.session_id, doc.timestamp], null);
          }
        }`,
      },
      by_user: {
        map: `function(doc) {
          if (doc.type === "session.container") {
            emit([doc.user_id, doc.last_event_at], null);
          }
        }`,
      },
      by_type: {
        map: `function(doc) {
          if (doc.type && doc.type !== "session.container") {
            emit([doc.type, doc.timestamp], null);
          }
        }`,
      },
    },
    language: "javascript",
  };

  // Only create if doesn't exist
  const existing = await getDoc<typeof designDoc>(config, dbName, "_design/events");
  if (!existing) {
    await putDoc(config, dbName, designDoc);
  }
}

// ─── TTL / Cleanup ──────────────────────────────────────────────────────────

/**
 * CouchDB doesn't have native TTL. We use:
 * 1. _exp field (supported by some CouchDB forks like Couchbase Mobile / PouchDB Server)
 * 2. Periodic compaction job that deletes docs where created_at < cutoff
 *
 * This function returns docs that should be purged.
 */
export async function findExpiredDocs(
  config: ContinuityConfig,
  dbName: string,
  cutoffTimestamp: string,
  limit: number = 1000
): Promise<Array<{ _id: string; _rev: string }>> {
  const res = await findDocs<{ _id: string; _rev: string }>(
    config,
    dbName,
    {
      created_at: { $lt: cutoffTimestamp },
      type: { $ne: "session.container" }, // Never auto-delete containers
    },
    { limit, fields: ["_id", "_rev"] }
  );

  return res.docs;
}

// ─── Utilities ──────────────────────────────────────────────────────────────

export function generateEventId(type: string, suffix?: string): string {
  const ts = Date.now().toString(36);
  const rand = Math.random().toString(36).substring(2, 8);
  return `event:${type.split(".")[0]}:${ts}-${rand}${suffix ? "-" + suffix : ""}`;
}

export function generateSessionId(): string {
  return `sess:${Date.now().toString(36)}-${Math.random().toString(36).substring(2, 10)}`;
}
