import "server-only";

import { denied, errorState, ok, unbound, zero, type OperationalState, type SourceRef } from "@spineworkspace/design-system";

import type { Viewer } from "../viewer";
import { getConsoleSql } from "./db";

/**
 * Control Board contracts. Every read here requires the platform-owner claim
 * and returns aggregates only — operator role grants no customer business data.
 */

export interface TenantFailureCount {
  tenantId: string;
  mismatch: number;
  verificationFailed: number;
  latestAt: string;
}

export async function readReconciliationFailuresFleet(
  viewer: Viewer
): Promise<OperationalState<TenantFailureCount[]>> {
  const src: SourceRef = {
    name: "spine.reconciliation_records (fleet)",
    contract:
      "SELECT tenant_id, count(*) FILTER (WHERE reconciliation_state='mismatch'), count(*) FILTER (WHERE verification_state='failed') GROUP BY tenant_id",
    verifiedAt: new Date().toISOString(),
  };
  if (!viewer.platformOwner) return denied(src, "platform-owner");
  const sql = getConsoleSql();
  if (!sql) return unbound("Fleet reconciliation", "Set SPINE_DATABASE_URL to bind the fleet view.");
  try {
    const rows = (await sql`
      SELECT tenant_id,
             count(*) FILTER (WHERE reconciliation_state = 'mismatch')::int AS mismatch,
             count(*) FILTER (WHERE verification_state = 'failed')::int AS verification_failed,
             max(updated_at) AS latest_at
      FROM spine.reconciliation_records
      WHERE reconciliation_state = 'mismatch' OR verification_state = 'failed'
      GROUP BY tenant_id
      ORDER BY latest_at DESC
      LIMIT 100
    `) as Array<{ tenant_id: string; mismatch: number; verification_failed: number; latest_at: string }>;
    if (rows.length === 0) return zero(src);
    return ok(
      rows.map((r) => ({
        tenantId: r.tenant_id,
        mismatch: r.mismatch,
        verificationFailed: r.verification_failed,
        latestAt: new Date(r.latest_at).toISOString(),
      })),
      src
    );
  } catch (err) {
    return errorState(src, "Fleet reconciliation", err instanceof Error ? err.message : String(err));
  }
}
