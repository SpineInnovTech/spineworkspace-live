import "server-only";

import { AsyncLocalStorage } from "node:async_hooks";
import { Pool, type PoolClient } from "pg";

/**
 * Durable store for Platform Board records.
 *
 * The Board owns exactly two durable concerns: versioned workspace
 * configuration and the append-only audit trail of Board actions. Everything
 * else it displays is read from the authority that owns it (Gateway discovery,
 * connector marketplace, activation, Govern, billing) — the Board never
 * becomes a second writer for those.
 *
 * Persistence is Postgres via `DATABASE_URL`. When the binding is absent the
 * store reports `not_configured` and every write is refused; there is no
 * in-memory production fallback, because an in-memory store would let the UI
 * show a saved configuration that no other process can see.
 */

const SCHEMA = "platform_board";

type GlobalWithBoardPool = typeof globalThis & {
  __iwBoardPool?: Pool;
  __iwBoardSchema?: Promise<void>;
};

const globalRef = globalThis as GlobalWithBoardPool;
const transactionClient = new AsyncLocalStorage<PoolClient>();

export function boardDatabaseConfigured(): boolean {
  // The Node pool is not request-safe in Workers. Keep configuration writes
  // closed there until a separately verified request-scoped adapter is installed.
  return process.env.PLATFORM_BOARD_PERSISTENCE !== "disabled" &&
    Boolean(process.env.DATABASE_URL?.trim());
}

function getPool(): Pool {
  if (!globalRef.__iwBoardPool) {
    globalRef.__iwBoardPool = new Pool({
      connectionString: process.env.DATABASE_URL,
      max: 4,
      connectionTimeoutMillis: 8_000,
      idleTimeoutMillis: 30_000,
      application_name: "spineworkspace-platform-board",
    });
  }
  return globalRef.__iwBoardPool;
}

/**
 * Additive, idempotent schema bootstrap. Creates a dedicated schema and two
 * tables; it never alters or drops anything that already exists, so it is safe
 * to run against a shared database on first use.
 */
async function ensureSchema(): Promise<void> {
  const pool = getPool();
  await pool.query(`CREATE SCHEMA IF NOT EXISTS ${SCHEMA}`);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS ${SCHEMA}.config_versions (
      id              text PRIMARY KEY,
      tenant_id       text NOT NULL,
      workspace_id    text NOT NULL,
      version         integer NOT NULL,
      status          text NOT NULL,
      payload         jsonb NOT NULL,
      payload_hash    text NOT NULL,
      validation      jsonb,
      observation     jsonb,
      created_by      text NOT NULL,
      created_at      timestamptz NOT NULL DEFAULT now(),
      validated_at    timestamptz,
      activated_at    timestamptz,
      superseded_at   timestamptz,
      rollback_of     text,
      UNIQUE (tenant_id, workspace_id, version)
    )
  `);

  await pool.query(`
    CREATE INDEX IF NOT EXISTS config_versions_scope_idx
      ON ${SCHEMA}.config_versions (tenant_id, workspace_id, status)
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS ${SCHEMA}.audit_events (
      id            text PRIMARY KEY,
      tenant_id     text NOT NULL,
      workspace_id  text NOT NULL,
      actor_id      text NOT NULL,
      actor_role    text NOT NULL,
      action        text NOT NULL,
      target_type   text NOT NULL,
      target_id     text NOT NULL,
      outcome       text NOT NULL,
      detail        jsonb NOT NULL DEFAULT '{}'::jsonb,
      trace_id      text NOT NULL,
      occurred_at   timestamptz NOT NULL DEFAULT now()
    )
  `);

  await pool.query(`
    CREATE INDEX IF NOT EXISTS audit_events_scope_idx
      ON ${SCHEMA}.audit_events (tenant_id, occurred_at DESC)
  `);
}

async function ready(): Promise<Pool> {
  if (!globalRef.__iwBoardSchema) {
    globalRef.__iwBoardSchema = ensureSchema().catch((error: unknown) => {
      // Reset so a later request can retry instead of caching the failure.
      globalRef.__iwBoardSchema = undefined;
      throw error;
    });
  }
  await globalRef.__iwBoardSchema;
  return getPool();
}

export class BoardStoreUnavailableError extends Error {
  constructor(
    message: string,
    readonly reason: "not_configured" | "unreachable"
  ) {
    super(message);
    this.name = "BoardStoreUnavailableError";
  }
}

export async function query<R>(sql: string, params: unknown[] = []): Promise<R[]> {
  if (!boardDatabaseConfigured()) {
    throw new BoardStoreUnavailableError(
      "DATABASE_URL is not configured for this deployment.",
      "not_configured"
    );
  }
  try {
    const pool = transactionClient.getStore() ?? (await ready());
    const result = await pool.query<R>(sql, params);
    return result.rows;
  } catch (error) {
    if (error instanceof BoardStoreUnavailableError) throw error;
    throw new BoardStoreUnavailableError(
      error instanceof Error ? error.message : "Board store is unreachable.",
      "unreachable"
    );
  }
}

/** Serialize one workspace lifecycle and its audit in a single transaction.
 * The owner applies independently and idempotently, so a lost acknowledgement
 * can be retried after a Board rollback without claiming observation.
 */
export async function transaction<T>(scope: string, action: () => Promise<T>): Promise<T> {
  if (transactionClient.getStore()) return action();
  if (!boardDatabaseConfigured())
    throw new BoardStoreUnavailableError("DATABASE_URL is not configured.", "not_configured");
  const client = await (await ready()).connect();
  try {
    await client.query("BEGIN");
    await client.query("SELECT pg_advisory_xact_lock(hashtextextended($1, 0))", [scope]);
    const result = await transactionClient.run(client, action);
    await client.query("COMMIT");
    return result;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

/** Test seam: drops the cached pool and schema promise. */
export function resetBoardStoreForTests(): void {
  globalRef.__iwBoardPool = undefined;
  globalRef.__iwBoardSchema = undefined;
}
