/**
 * Tenant-scoped read of continuity runs written by execution-outcome promotion.
 * The tenant id comes from the trusted caller, never from the query string.
 */

import { neon } from "@neondatabase/serverless";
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
  env: { DATABASE_URL?: unknown },
  tenantId: string
): Promise<ContinuityRunRow[]> {
  const databaseUrl = await resolveDatabaseUrl(env);
  if (!databaseUrl || !tenantId) return [];
  const sql = neon(databaseUrl);
  const rows = await sql`
    SELECT run_id, tenant_id, work_id, capability_id, reconciliation_state, metadata
    FROM spine.continuity_runs
    WHERE tenant_id = ${tenantId}
  `;
  return rows as ContinuityRunRow[];
}
