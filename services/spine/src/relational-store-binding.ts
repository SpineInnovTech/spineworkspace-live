/**
 * Spine workbench relational store binding (G-24).
 * Vendor SDKs stay here — route handlers consume {@link RelationalStoreAdapter} only.
 */

import { neon } from "@neondatabase/serverless";
import postgres from "postgres";
import {
  bindNeonRelationalStore,
  bindPgRelationalStore,
  type RelationalStoreAdapter,
  type RelationalStoreBinding,
} from "@spineworkspace/adapters";
export interface NeonWorkbenchBindings {
  DATABASE_URL?: string;
  HYPERDRIVE?: { connectionString: string };
}

function bindHyperdriveRelationalStore(connectionString: string): RelationalStoreBinding {
  const sql = postgres(connectionString, { prepare: false });
  const pgQueryable = {
    async query<T>(query: string, params?: unknown[]) {
      const rows = await sql.unsafe(query, (params ?? []) as never[]);
      return { rows: rows as unknown as T[] };
    },
  };
  return bindPgRelationalStore(pgQueryable);
}

/** Parameterized Neon HTTP SQL for {@link bindNeonRelationalStore}. */
export function neonParameterizedSql(databaseUrl: string) {
  const sql = neon(databaseUrl);
  return (query: string, params?: unknown[]) => sql(query, params);
}

export function workbenchRelationalStore(env: NeonWorkbenchBindings): RelationalStoreBinding {
  if (env.HYPERDRIVE?.connectionString) {
    return bindHyperdriveRelationalStore(env.HYPERDRIVE.connectionString);
  }
  if (!env.DATABASE_URL) throw new Error("spine_database_unavailable");
  return bindNeonRelationalStore(neonParameterizedSql(env.DATABASE_URL));
}

/**
 * Legacy tagged-template SQL surface (postgres.js / Neon HTTP). Prefer
 * {@link workbenchRelationalStore} for new canonical reads and writes.
 */
export async function canonicalTenantRegisteredQuery(
  store: RelationalStoreAdapter,
  tenantId: string
): Promise<boolean> {
  const rows = await store.query<{ id?: string }>(
    "SELECT id FROM platform.tenants WHERE id = $1 LIMIT 1",
    [tenantId]
  );
  return rows.length > 0;
}

export function workbenchPostgresSql(env: NeonWorkbenchBindings): postgres.Sql {
  if (env.HYPERDRIVE?.connectionString) {
    return postgres(env.HYPERDRIVE.connectionString, { prepare: false });
  }
  if (!env.DATABASE_URL) throw new Error("spine_database_unavailable");
  return neon(env.DATABASE_URL) as unknown as postgres.Sql;
}
