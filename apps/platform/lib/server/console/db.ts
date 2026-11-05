import "server-only";

import { neon, type NeonQueryFunction } from "@neondatabase/serverless";

/**
 * Console aggregation layer — database access.
 *
 * The console never reads `spine.*` from the browser. Server contracts in this
 * directory read tenant-scoped rows with the viewer's tenant bound as a query
 * parameter, and return an `OperationalState` so the UI renders the correct
 * state instead of a fabricated number. Never read the `spine.memory_*` family:
 * it is dark (ADR-2026-09-16-01).
 */

export type ConsoleSql = NeonQueryFunction<false, false>;

let cached: ConsoleSql | null | undefined;

export function consoleDatabaseUrl(): string | null {
  const url = process.env.SPINE_DATABASE_URL ?? process.env.DATABASE_URL;
  return url && url.trim().length > 0 ? url.trim() : null;
}

/** Returns the SQL client, or null when no database binding is configured. */
export function getConsoleSql(): ConsoleSql | null {
  if (cached !== undefined) return cached;
  const url = consoleDatabaseUrl();
  cached = url ? neon(url) : null;
  return cached;
}

export const CONSOLE_SOURCE_LABEL = "neon · console aggregation";
