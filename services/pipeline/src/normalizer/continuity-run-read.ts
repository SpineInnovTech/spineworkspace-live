/**
 * Tenant-scoped read of continuity runs written by execution-outcome promotion.
 * The tenant id comes from the trusted caller, never from the query string.
 */

import { createCanonicalSql, type CanonicalDatabaseEnv } from "../canonical/sql-client";
import { resolveDatabaseUrl } from "../canonical/canonical-writer";

export interface ContinuityRunRow {
  run_id: string;
  tenant_id: string;
  work_id: string;
  capability_id: string | null;
  reconciliation_state: string | null;
  metadata: unknown;
}

export async function readContinuityRuns(
  env: CanonicalDatabaseEnv,
  tenantId: string
): Promise<ContinuityRunRow[]> {
  const databaseUrl = await resolveDatabaseUrl(env);
  if (!databaseUrl || !tenantId) return [];
  const sql = await createCanonicalSql(env);
  const rows = await sql`
    SELECT run_id, tenant_id, work_id, capability_id, reconciliation_state, metadata
    FROM spine.continuity_runs
    WHERE tenant_id = ${tenantId}
  `;
  return rows as unknown as ContinuityRunRow[];
}
