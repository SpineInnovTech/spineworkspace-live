/**
 * Spine Postgres access over Cloudflare Hyperdrive.
 *
 * Hyperdrive pools connections to the Neon Business Context Spine and exposes
 * a TCP Postgres connection string; it cannot be used with the Neon HTTP
 * driver, so this module uses node-postgres (`pg`, nodejs_compat).
 *
 * The Gateway injects `createHyperdriveSpineEntityReader` into the Projection
 * Engine env as SPINE_ENTITY_READER, keeping the projection-engine package
 * transport-independent (no DB driver dependency in the shared package).
 *
 * Every query is tenant-scoped (R20).
 */

import { Client } from "pg";

export interface HyperdriveLike {
  connectionString: string;
}

export interface SpineEntityRow {
  id: string;
  tenant_id: string;
  entity_type: string;
  canonical_id: string | null;
  version: number | null;
  name: string | null;
  status: string | null;
  payload: unknown;
  source_connector: string | null;
  source_record_id: string | null;
  evidence_refs: unknown;
  created_at: unknown;
  updated_at: unknown;
  canonical_fields: unknown;
}

export interface SpineEntityReadRequest {
  tenantId: string;
  entityTypes: readonly string[];
  limit: number;
}

export type SpineEntityReader = (request: SpineEntityReadRequest) => Promise<SpineEntityRow[]>;

async function withClient<T>(hyperdrive: HyperdriveLike, run: (client: Client) => Promise<T>): Promise<T> {
  const client = new Client({ connectionString: hyperdrive.connectionString });
  await client.connect();
  try {
    return await run(client);
  } finally {
    // Hyperdrive owns the pooled origin connection; closing the client only
    // releases this Worker-side socket.
    await client.end().catch(() => undefined);
  }
}

export function createHyperdriveSpineEntityReader(hyperdrive: HyperdriveLike): SpineEntityReader {
  return async ({ tenantId, entityTypes, limit }) => {
    if (!tenantId) return [];
    const boundedLimit = Math.max(1, Math.min(Math.floor(limit) || 100, 500));
    return withClient(hyperdrive, async (client) => {
      // entity_type casing is not uniform across writers (Neon canonical rows
      // use "Account"/"Work"; department maps use "account"/"task"), so match
      // case-insensitively against the lower-cased requested set.
      const requested = [...new Set(entityTypes.map((t) => t.toLowerCase()))];
      const result = await client.query<SpineEntityRow>(
        `SELECT id, tenant_id, entity_type, canonical_id, version, name, status,
                payload, source_connector, source_record_id, evidence_refs,
                created_at, updated_at, canonical_fields
           FROM spine_entities
          WHERE tenant_id = $1 AND lower(entity_type) = ANY($2::text[])
          ORDER BY updated_at DESC
          LIMIT $3`,
        [tenantId, requested, boundedLimit]
      );
      return result.rows;
    });
  };
}

export interface SpinePostgresProbe {
  healthy: boolean;
  latencyMs: number;
  serverVersion?: string;
  tenantEntityCount?: number;
  error?: string;
}

/** Live round trip through Hyperdrive → Neon, scoped to the caller's tenant. */
export async function probeSpinePostgres(
  hyperdrive: HyperdriveLike,
  tenantId: string
): Promise<SpinePostgresProbe> {
  const started = Date.now();
  try {
    return await withClient(hyperdrive, async (client) => {
      const version = await client.query<{ server_version: string }>("SHOW server_version");
      const count = await client.query<{ n: number }>(
        "SELECT count(*)::int AS n FROM spine_entities WHERE tenant_id = $1",
        [tenantId]
      );
      return {
        healthy: true,
        latencyMs: Date.now() - started,
        serverVersion: version.rows[0]?.server_version,
        tenantEntityCount: count.rows[0]?.n ?? 0,
      };
    });
  } catch (err) {
    return {
      healthy: false,
      latencyMs: Date.now() - started,
      error: err instanceof Error ? err.message : String(err),
    };
  }
}
