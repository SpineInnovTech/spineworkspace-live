import type { IntelligenceRunRecord, RunLedger } from "./contract";

export interface SqlQueryClient {
  query(statement: string, params?: unknown[]): Promise<{ rows: Record<string, unknown>[] }>;
}

/**
 * Postgres-backed ledger. Reports `durable: true` only because the write is
 * awaited against the system of record; a failed write throws and the executor
 * downgrades the record to `ephemeral`.
 *
 * Requires `sql-migrations/111_intelligence_runs.sql`.
 */
export class PostgresRunLedger implements RunLedger {
  readonly durable = true;

  constructor(private readonly client: SqlQueryClient) {}

  async save(record: IntelligenceRunRecord): Promise<void> {
    await this.client.query(
      `insert into spine.intelligence_runs
         (run_id, work_id, tenant_id, principal_id, intent, question, state, outcome,
          blocked_reason, message, route, context_version, anchor_ids, attempts, result,
          proposals, prompt_version, policy_version, persistence, created_at, completed_at)
       values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21)
       on conflict (tenant_id, run_id) do update set
         state = excluded.state,
         outcome = excluded.outcome,
         blocked_reason = excluded.blocked_reason,
         message = excluded.message,
         route = excluded.route,
         context_version = excluded.context_version,
         anchor_ids = excluded.anchor_ids,
         attempts = excluded.attempts,
         result = excluded.result,
         proposals = excluded.proposals,
         persistence = excluded.persistence,
         completed_at = excluded.completed_at`,
      [
        record.runId,
        record.workId,
        record.tenantId,
        record.principalId,
        record.intent,
        record.question,
        record.state,
        record.outcome,
        record.blockedReason ?? null,
        record.message ?? null,
        record.route ? JSON.stringify(record.route) : null,
        record.contextVersion ?? null,
        JSON.stringify(record.anchorIds),
        JSON.stringify(record.attempts),
        record.result ? JSON.stringify(record.result) : null,
        JSON.stringify(record.proposals),
        record.promptVersion,
        record.policyVersion,
        record.persistence,
        record.createdAt,
        record.completedAt ?? null,
      ]
    );
  }

  async get(tenantId: string, runId: string): Promise<IntelligenceRunRecord | null> {
    const { rows } = await this.client.query(
      `select * from spine.intelligence_runs where tenant_id = $1 and run_id = $2 limit 1`,
      [tenantId, runId]
    );
    return rows[0] ? rowToRecord(rows[0]) : null;
  }

  async list(tenantId: string, limit = 20): Promise<IntelligenceRunRecord[]> {
    const { rows } = await this.client.query(
      `select * from spine.intelligence_runs where tenant_id = $1 order by created_at desc limit $2`,
      [tenantId, limit]
    );
    return rows.map(rowToRecord);
  }
}

function json<T>(value: unknown, fallback: T): T {
  if (value === null || value === undefined) return fallback;
  if (typeof value === "string") {
    try {
      return JSON.parse(value) as T;
    } catch {
      return fallback;
    }
  }
  return value as T;
}

function rowToRecord(row: Record<string, unknown>): IntelligenceRunRecord {
  return {
    runId: String(row.run_id),
    workId: String(row.work_id),
    tenantId: String(row.tenant_id),
    principalId: String(row.principal_id),
    intent: String(row.intent),
    question: String(row.question),
    state: row.state as IntelligenceRunRecord["state"],
    outcome: row.outcome as IntelligenceRunRecord["outcome"],
    blockedReason: (row.blocked_reason as IntelligenceRunRecord["blockedReason"]) ?? undefined,
    message: row.message ? String(row.message) : undefined,
    route: json(row.route, undefined),
    contextVersion: row.context_version ? String(row.context_version) : undefined,
    anchorIds: json<string[]>(row.anchor_ids, []),
    attempts: json(row.attempts, []),
    result: json(row.result, undefined),
    proposals: json(row.proposals, []),
    promptVersion: String(row.prompt_version),
    policyVersion: String(row.policy_version),
    persistence: row.persistence as IntelligenceRunRecord["persistence"],
    createdAt: new Date(row.created_at as string).toISOString(),
    completedAt: row.completed_at ? new Date(row.completed_at as string).toISOString() : undefined,
  };
}

/** Process-local ledger. Reports `durable: false`, so records say `ephemeral`. */
export class InMemoryRunLedger implements RunLedger {
  readonly durable = false;
  private readonly rows = new Map<string, IntelligenceRunRecord>();

  async save(record: IntelligenceRunRecord): Promise<void> {
    this.rows.set(`${record.tenantId}:${record.runId}`, structuredClone(record));
  }

  async get(tenantId: string, runId: string): Promise<IntelligenceRunRecord | null> {
    return this.rows.get(`${tenantId}:${runId}`) ?? null;
  }

  async list(tenantId: string, limit = 20): Promise<IntelligenceRunRecord[]> {
    return [...this.rows.values()]
      .filter((r) => r.tenantId === tenantId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .slice(0, limit);
  }
}
