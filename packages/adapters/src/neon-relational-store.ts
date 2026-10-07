import { createRelationalStoreAdapter, type RelationalSqlExecutor } from "./relational-store-core";
import type { RelationalStoreAdapter } from "./store-contracts";

/**
 * Neon serverless `neon()` SQL function shape (parameterized query).
 * Keeps @neondatabase/serverless out of this package — callers inject the client.
 */
export type NeonParameterizedSql = (
  sql: string,
  params?: unknown[],
) => Promise<unknown[] | { rows: unknown[] }>;

export function neonSqlExecutor(sql: NeonParameterizedSql): RelationalSqlExecutor {
  return {
    async executeQuery<T>(query: string, params?: unknown[]): Promise<T[]> {
      const result = await sql(query, params);
      if (Array.isArray(result)) {
        return result as T[];
      }
      return (result.rows ?? []) as T[];
    },
  };
}

/** Bind Neon serverless SQL to {@link RelationalStoreAdapter}. */
export function createNeonRelationalStore(sql: NeonParameterizedSql): RelationalStoreAdapter {
  return createRelationalStoreAdapter(neonSqlExecutor(sql));
}
