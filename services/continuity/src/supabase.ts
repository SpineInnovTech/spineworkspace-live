/**
 * Supabase Client & Database Shim — wrapper for continuity service
 *
 * Intercepts database calls and routes:
 *   - reads (select/selectOne) locally to D1 SQLite edge cache.
 *   - writes (insert/update/delete) through Pipeline db-proxy.
 */

// ─── Types ──────────────────────────────────────────────────────────────────

export interface SupabaseConfig {
  url: string;
  serviceRoleKey: string;
  DB?: D1Database;
  PIPELINE?: Fetcher;
}

interface PostgrestResponse<T> {
  data: T | null;
  error: { message: string; code: string; details: string } | null;
  status: number;
  count: number | null;
}

// ─── PostgREST Query Parsing for SQLite ─────────────────────────────────────

function parsePostgrestQuery(
  table: string,
  params?: Record<string, any>
): { sql: string; values: any[] } {
  const clauses: string[] = [];
  const values: any[] = [];
  let limitStr = "";
  let orderStr = "";

  const targetTable = table.replace("memory.", "").replace("public.", "");

  if (params) {
    for (const [key, val] of Object.entries(params)) {
      if (val === undefined || val === null) continue;
      const valStr = String(val);

      if (key === "limit") {
        limitStr = `LIMIT ${parseInt(valStr)}`;
      } else if (key === "order") {
        const [field, dir] = valStr.split(".");
        orderStr = `ORDER BY ${field} ${dir === "desc" ? "DESC" : "ASC"}`;
      } else if (key === "select") {
        // ignore select projections for D1 wildcard queries
      } else if (valStr.startsWith("eq.")) {
        clauses.push(`${key} = ?`);
        values.push(valStr.substring(3));
      } else if (valStr.startsWith("neq.")) {
        clauses.push(`${key} != ?`);
        values.push(valStr.substring(4));
      } else if (valStr.startsWith("in.")) {
        const inVals = valStr
          .substring(3)
          .replace(/^\(|\)$/g, "")
          .split(",");
        const placeholders = inVals.map(() => "?").join(", ");
        clauses.push(`${key} IN (${placeholders})`);
        values.push(...inVals);
      } else if (valStr === "is.null") {
        clauses.push(`${key} IS NULL`);
      } else {
        clauses.push(`${key} = ?`);
        values.push(valStr);
      }
    }
  }

  const whereClause = clauses.length > 0 ? `WHERE ${clauses.join(" AND ")}` : "";
  const sql = `SELECT * FROM ${targetTable} ${whereClause} ${orderStr} ${limitStr}`.trim();

  return { sql, values };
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
    Prefer:
      init?.method === "POST" || init?.method === "PATCH" || init?.method === "PUT"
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

// ─── DB Proxy Helper ────────────────────────────────────────────────────────

async function queryDbProxy(
  config: SupabaseConfig,
  table: string,
  method: "POST" | "PATCH" | "DELETE",
  queryStr?: string,
  payload?: any
): Promise<any> {
  const pipeline = config.PIPELINE;
  if (!pipeline) {
    throw new Error("Pipeline service binding not available for db-proxy writes");
  }

  const response = await pipeline.fetch("http://pipeline/api/v1/db-proxy", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      table,
      method,
      query: queryStr,
      payload,
    }),
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`db-proxy error: ${response.status} - ${errText}`);
  }

  return response.json();
}

// ─── Query Builder ──────────────────────────────────────────────────────────

export function buildQuery(params: Record<string, string | number | boolean | undefined>): string {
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
  if (config.PIPELINE) {
    try {
      const data = await queryDbProxy(config, table, "POST", undefined, rows);
      return {
        data: Array.isArray(data) ? (data as T[]) : ([data] as unknown as T[]),
        error: null,
      };
    } catch (err: any) {
      console.error(`[db-shim:insert] db-proxy insert failed on ${table}: ${err.message}`);
      return { data: null, error: err.message };
    }
  }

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

  if (config.PIPELINE) {
    try {
      const data = await queryDbProxy(config, table, "PATCH", filterQuery, values);
      return {
        data: Array.isArray(data) ? (data as T[]) : ([data] as unknown as T[]),
        error: null,
      };
    } catch (err: any) {
      console.error(`[db-shim:update] db-proxy update failed on ${table}: ${err.message}`);
      return { data: null, error: err.message };
    }
  }

  const { data, error } = await supabaseFetch<T[]>(config, `${table}?${filterQuery}`, {
    method: "PATCH",
    body: JSON.stringify(values),
    headers: { Prefer: "return=representation" },
  });
  return { data, error: error?.message || null };
}

export async function select<T>(
  config: SupabaseConfig,
  table: string,
  params?: Record<string, string | number | boolean | undefined>,
  opts?: { count?: "exact" | "planned" | "estimated" }
): Promise<{ data: T[] | null; error: string | null; count: number | null }> {
  if (config.DB) {
    try {
      const { sql, values } = parsePostgrestQuery(table, params);
      const stmt = config.DB.prepare(sql);
      const { results } = await stmt.bind(...values).all();

      const data = (results || []).map((row: any) => {
        const mapped = { ...row };
        for (const [k, v] of Object.entries(mapped)) {
          if (typeof v === "string" && (v.startsWith("{") || v.startsWith("["))) {
            try {
              mapped[k] = JSON.parse(v);
            } catch {}
          }
        }
        return mapped;
      }) as unknown as T[];

      let count: number | null = null;
      if (opts?.count) {
        const countSql = sql
          .replace(/SELECT\s+\*\s+FROM/i, "SELECT COUNT(*) as cnt FROM")
          .replace(/ORDER BY.*/i, "")
          .replace(/LIMIT.*/i, "");
        const countRes = await config.DB.prepare(countSql)
          .bind(...values)
          .first<{ cnt: number }>();
        count = countRes?.cnt ?? null;
      }

      return { data, error: null, count };
    } catch (err: any) {
      console.error(`[db-shim:select] D1 select query failed on ${table}: ${err.message}`);
      return { data: null, error: err.message, count: null };
    }
  }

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
  if (config.DB) {
    try {
      const queryParams = { ...params, limit: 1 };
      const { sql, values } = parsePostgrestQuery(table, queryParams);
      const row = await config.DB.prepare(sql)
        .bind(...values)
        .first();

      if (!row) return { data: null, error: null };

      const mapped = { ...row } as any;
      for (const [k, v] of Object.entries(mapped)) {
        if (typeof v === "string" && (v.startsWith("{") || v.startsWith("["))) {
          try {
            mapped[k] = JSON.parse(v);
          } catch {}
        }
      }

      return { data: mapped as T, error: null };
    } catch (err: any) {
      console.error(`[db-shim:selectOne] D1 selectOne failed on ${table}: ${err.message}`);
      return { data: null, error: err.message };
    }
  }

  const query = buildQuery(params);
  const { data, error } = await supabaseFetch<T>(config, `${table}?${query}&limit=1`);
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

  if (config.PIPELINE) {
    try {
      await queryDbProxy(config, table, "DELETE", filterQuery);
      return { error: null };
    } catch (err: any) {
      console.error(`[db-shim:deleteRows] db-proxy delete failed on ${table}: ${err.message}`);
      return { error: err.message };
    }
  }

  const { error } = await supabaseFetch(config, `${table}?${filterQuery}`, { method: "DELETE" });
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
