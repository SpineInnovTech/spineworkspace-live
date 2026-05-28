/**
 * Supabase Client — PostgREST wrapper for continuity service
 *
 * Pure fetch-based. Works in Cloudflare Workers.
 * Replaces couchdb.ts. No external drivers.
 *
 * Tables (memory schema):
 *   session_containers — session lifecycle
 *   session_events — append-only event log
 *   continuity_checkpoints — periodic snapshots
 */

// ─── Types ──────────────────────────────────────────────────────────────────

export interface SupabaseConfig {
  url: string;
  serviceRoleKey: string;
}

interface PostgrestResponse<T> {
  data: T | null;
  error: { message: string; code: string; details: string } | null;
  status: number;
  count: number | null;
}

// ─── Core Fetch ─────────────────────────────────────────────────────────────

async function supabaseFetch<T>(
  config: SupabaseConfig,
  path: string,
  init?: RequestInit & { count?: "exact" | "planned" | "estimated" }
): Promise<PostgrestResponse<T>> {
  const url = `${config.url}/rest/v1/${path}`;
  const headers: Record<string, string> = {
    apikey: config.serviceRoleKey,
    Authorization: `Bearer ${config.serviceRoleKey}`,
    "Content-Type": "application/json",
    Prefer: init?.method === "POST" || init?.method === "PATCH" || init?.method === "PUT"
      ? "return=representation"
      : "",
  };

  if (init?.count) {
    headers["Prefer"] = `count=${init.count}`;
  }

  const res = await fetch(url, { ...init, headers: { ...headers, ...init?.headers } });

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    return {
      data: null,
      error: { message: text || res.statusText, code: String(res.status), details: "" },
      status: res.status,
      count: null,
    };
  }

  const contentRange = res.headers.get("content-range");
  const count = contentRange ? parseInt(contentRange.split("/")[1]) : null;

  const text = await res.text();
  if (!text || text === "null") {
    return { data: null, error: null, status: res.status, count };
  }

  return { data: JSON.parse(text) as T, error: null, status: res.status, count };
}

// ─── Query Builder ──────────────────────────────────────────────────────────

export function buildQuery(
  params: Record<string, string | number | boolean | undefined>
): string {
  return Object.entries(params)
    .filter(([, v]) => v !== undefined)
    .map(([k, v]) => `${k}=${encodeURIComponent(String(v))}`)
    .join("&");
}

// ─── Table Operations ───────────────────────────────────────────────────────

export async function insert<T>(
  config: SupabaseConfig,
  table: string,
  rows: Record<string, unknown> | Record<string, unknown>[]
): Promise<{ data: T[] | null; error: string | null }> {
  const { data, error } = await supabaseFetch<T[]>(config, table, {
    method: "POST",
    body: JSON.stringify(rows),
    headers: { Prefer: "return=representation" },
  });
  return { data, error: error?.message || null };
}

export async function update<T>(
  config: SupabaseConfig,
  table: string,
  filter: Record<string, unknown>,
  values: Record<string, unknown>
): Promise<{ data: T[] | null; error: string | null }> {
  const filterQuery = Object.entries(filter)
    .map(([k, v]) => `${k}=eq.${v}`)
    .join("&");

  const { data, error } = await supabaseFetch<T[]>(
    config,
    `${table}?${filterQuery}`,
    {
      method: "PATCH",
      body: JSON.stringify(values),
      headers: { Prefer: "return=representation" },
    }
  );
  return { data, error: error?.message || null };
}

export async function select<T>(
  config: SupabaseConfig,
  table: string,
  params?: Record<string, string | number | boolean | undefined>,
  opts?: { count?: "exact" | "planned" | "estimated" }
): Promise<{ data: T[] | null; error: string | null; count: number | null }> {
  const query = params ? buildQuery(params) : "";
  const { data, error, count } = await supabaseFetch<T[]>(
    config,
    `${table}${query ? `?${query}` : ""}`,
    { count: opts?.count }
  );
  return { data, error: error?.message || null, count };
}

export async function selectOne<T>(
  config: SupabaseConfig,
  table: string,
  params: Record<string, string | number | boolean | undefined>
): Promise<{ data: T | null; error: string | null }> {
  const query = buildQuery(params);
  const { data, error } = await supabaseFetch<T>(
    config,
    `${table}?${query}&limit=1`
  );
  const row = Array.isArray(data) ? data[0] || null : data;
  return { data: row, error: error?.message || null };
}

export async function deleteRows(
  config: SupabaseConfig,
  table: string,
  filter: Record<string, unknown>
): Promise<{ error: string | null }> {
  const filterQuery = Object.entries(filter)
    .map(([k, v]) => `${k}=eq.${v}`)
    .join("&");

  const { error } = await supabaseFetch(
    config,
    `${table}?${filterQuery}`,
    { method: "DELETE" }
  );
  return { error: error?.message || null };
}

// ─── Utilities ──────────────────────────────────────────────────────────────

export function generateId(prefix: string): string {
  const ts = Date.now().toString(36);
  const rand = Math.random().toString(36).substring(2, 8);
  return `${prefix}:${ts}-${rand}`;
}

export function nowIso(): string {
  return new Date().toISOString();
}
