/**
 * KPI & Signal Canonical Writer — G-19 Pipeline Integration
 *
 * Writes first-class KPI and Signal records to the canonical Spine tables.
 * Implements the KPI → Signal → Work chain from Canon 6.1 §6, §9.
 *
 * Write path:
 *   KPI/Signal event → validate → normalize → Neon spine.kpi_records / spine.signal_records
 *                                           → Neon spine.kpi_signal_links (chain tracking)
 *                                           → D1 edge cache (best-effort)
 */

// ─── Types ──────────────────────────────────────────────────────────────────

export interface CanonicalKPIRecord {
  kpi_id: string;
  tenant_id: string;
  workspace_id?: string;
  domain: string;
  metric_name: string;
  metric_key: string;
  description?: string;
  entity_type?: string;
  entity_id?: string;
  dimension_set?: Record<string, string>;
  value: number;
  normalized_value?: number;
  unit: string;
  currency?: string;
  target_value?: number;
  target_type?: string;
  range_min?: number;
  range_max?: number;
  warning_threshold?: number;
  critical_threshold?: number;
  previous_value?: number;
  trend?: string;
  direction?: string;
  status?: string;
  confidence?: number;
  period: string;
  period_start?: string;
  period_end?: string;
  last_calculated_at?: string;
  next_calculation_at?: string;
  freshness_at?: string;
  formula?: string;
  source_fields?: Record<string, unknown>;
  attribution?: Record<string, unknown>;
  owner_id?: string;
  team_id?: string;
  alert_policy?: Record<string, unknown>;
  source_system?: string;
  source_record_id?: string;
  evidence_refs?: string[];
  visibility_scope?: string;
  classification?: string;
  metadata?: Record<string, unknown>;
}

export interface CanonicalSignalRecord {
  signal_id: string;
  tenant_id: string;
  workspace_id?: string;
  signal_type: string;
  domain: string;
  entity_type?: string;
  entity_id?: string;
  severity: string;
  priority?: string;
  direction?: string;
  status?: string;
  baseline_value?: number;
  current_value?: number;
  delta?: number;
  delta_percent?: number;
  impact?: Record<string, unknown>;
  affected_entities?: string[];
  evidence?: Array<{ source: string; record_id: string; observed_at: string }>;
  source_kpi_id?: string;
  recommended_work?: Record<string, unknown>;
  created_work_id?: string;
  owner_id?: string;
  assigned_to?: string;
  resolution?: string;
  resolved_at?: string;
  resolved_by?: string;
  source_system?: string;
  source_service?: string;
  source_record_id?: string;
  correlation_id?: string;
  visibility_scope?: string;
  classification?: string;
  metadata?: Record<string, unknown>;
}

export interface KPISignalWriteResult {
  success: boolean;
  record_type: "kpi" | "signal";
  record_id: string;
  neon_written: boolean;
  d1_written: boolean;
  chain_linked?: boolean;
  /** ID of the Signal auto-generated from a KPI breach, when one occurred. */
  auto_signal_id?: string;
  error?: string;
}

type NeonSqlFunction = (
  strings: TemplateStringsArray,
  ...values: unknown[]
) => PromiseLike<Record<string, unknown>[]>;

// ─── KPI Canonical Writer ───────────────────────────────────────────────────

export interface KPICanonicalWriterDeps {
  /** Signal writer used to persist auto-generated Signals on KPI breach. */
  signalWriter?: SignalCanonicalWriter;
  /** Chain writer used to record the KPI → Signal link on breach. */
  chainWriter?: KPISignalChainWriter;
}

export class KPICanonicalWriter {
  private readonly signalWriter?: SignalCanonicalWriter;
  private readonly chainWriter?: KPISignalChainWriter;

  constructor(
    private readonly neonSql: NeonSqlFunction,
    private readonly d1?: D1Database,
    deps?: KPICanonicalWriterDeps
  ) {
    this.signalWriter = deps?.signalWriter;
    this.chainWriter = deps?.chainWriter;
  }

  /**
   * Write a canonical KPI record to Neon spine.kpi_records.
   *
   * When a `signalWriter` (and optionally a `chainWriter`) is provided, the KPI
   * is evaluated against its thresholds/trend after a successful write; on a
   * breach the resulting Signal is persisted and the KPI → Signal link is
   * recorded. Signal auto-generation is best-effort and NON-FATAL: a failure
   * to write the Signal or link never fails the KPI write (mirrors the
   * best-effort edge-cache pattern in canonical-writer.ts).
   */
  async write(kpi: CanonicalKPIRecord): Promise<KPISignalWriteResult> {
    const now = new Date().toISOString();
    const id = crypto.randomUUID();

    try {
      await this.neonSql`
        INSERT INTO spine.kpi_records (
          id, kpi_id, tenant_id, workspace_id,
          domain, metric_name, metric_key, description,
          entity_type, entity_id, dimension_set,
          value, normalized_value, unit, currency,
          target_value, target_type, range_min, range_max,
          warning_threshold, critical_threshold,
          previous_value, trend, direction, status, confidence,
          period, period_start, period_end,
          last_calculated_at, next_calculation_at, freshness_at,
          formula, source_fields, attribution,
          owner_id, team_id, alert_policy,
          source_system, source_record_id, evidence_refs,
          visibility_scope, classification,
          created_at, updated_at, metadata
        ) VALUES (
          ${id}, ${kpi.kpi_id}, ${kpi.tenant_id}, ${kpi.workspace_id ?? null},
          ${kpi.domain}, ${kpi.metric_name}, ${kpi.metric_key}, ${kpi.description ?? null},
          ${kpi.entity_type ?? null}, ${kpi.entity_id ?? null},
          ${kpi.dimension_set ? JSON.stringify(kpi.dimension_set) : null},
          ${kpi.value}, ${kpi.normalized_value ?? null}, ${kpi.unit}, ${kpi.currency ?? null},
          ${kpi.target_value ?? null}, ${kpi.target_type ?? "exact"},
          ${kpi.range_min ?? null}, ${kpi.range_max ?? null},
          ${kpi.warning_threshold ?? null}, ${kpi.critical_threshold ?? null},
          ${kpi.previous_value ?? null}, ${kpi.trend ?? "flat"}, ${kpi.direction ?? "target_range"},
          ${kpi.status ?? "unknown"}, ${kpi.confidence ?? 1.0},
          ${kpi.period}, ${kpi.period_start ?? null}, ${kpi.period_end ?? null},
          ${kpi.last_calculated_at ?? null}, ${kpi.next_calculation_at ?? null}, ${kpi.freshness_at ?? now},
          ${kpi.formula ?? null},
          ${kpi.source_fields ? JSON.stringify(kpi.source_fields) : null},
          ${kpi.attribution ? JSON.stringify(kpi.attribution) : null},
          ${kpi.owner_id ?? null}, ${kpi.team_id ?? null},
          ${kpi.alert_policy ? JSON.stringify(kpi.alert_policy) : null},
          ${kpi.source_system ?? null}, ${kpi.source_record_id ?? null},
          ${JSON.stringify(kpi.evidence_refs ?? [])},
          ${kpi.visibility_scope ?? "tenant"}, ${kpi.classification ?? "internal"},
          ${now}, ${now}, ${JSON.stringify(kpi.metadata ?? {})}
        )
        ON CONFLICT (kpi_id) DO UPDATE SET
          value = EXCLUDED.value,
          normalized_value = EXCLUDED.normalized_value,
          target_value = EXCLUDED.target_value,
          previous_value = EXCLUDED.previous_value,
          trend = EXCLUDED.trend,
          status = EXCLUDED.status,
          confidence = EXCLUDED.confidence,
          last_calculated_at = EXCLUDED.last_calculated_at,
          freshness_at = EXCLUDED.freshness_at,
          updated_at = EXCLUDED.updated_at,
          version = spine.kpi_records.version + 1
      `;

      // Best-effort, non-fatal KPI → Signal auto-generation on breach.
      const auto = await this.maybeGenerateSignal(kpi);

      return {
        success: true,
        record_type: "kpi",
        record_id: kpi.kpi_id,
        neon_written: true,
        d1_written: false,
        chain_linked: auto.chain_linked,
        auto_signal_id: auto.auto_signal_id,
      };
    } catch (err: any) {
      return {
        success: false,
        record_type: "kpi",
        record_id: kpi.kpi_id,
        neon_written: false,
        d1_written: false,
        error: err.message,
      };
    }
  }

  /**
   * Evaluate the KPI and, on a breach, persist an auto-generated Signal and
   * record the KPI → Signal link. NON-FATAL: any failure here is swallowed so
   * it can never fail the parent KPI write.
   */
  private async maybeGenerateSignal(
    kpi: CanonicalKPIRecord
  ): Promise<{ auto_signal_id?: string; chain_linked?: boolean }> {
    if (!this.signalWriter) return {};

    try {
      // Imported lazily at call time (not module-init) to avoid a circular
      // module-evaluation dependency between this file and kpi-evaluation.ts.
      const { evaluateKPI } = await import("./kpi-evaluation");
      const evaluation = evaluateKPI(kpi);
      if (!evaluation.breached || !evaluation.signal) return {};

      const signalResult = await this.signalWriter.write(evaluation.signal);
      if (!signalResult.success) {
        console.warn(
          `[KPICanonicalWriter] Signal auto-generation write failed for KPI ${kpi.kpi_id}: ${signalResult.error}`
        );
        return {};
      }

      let chainLinked = false;
      if (this.chainWriter) {
        try {
          await this.chainWriter.linkKpiToSignal(
            kpi.tenant_id,
            kpi.kpi_id,
            kpi.metric_key,
            evaluation.signal.signal_id,
            evaluation.signal.signal_type
          );
          chainLinked = true;
        } catch (linkErr: any) {
          console.warn(
            `[KPICanonicalWriter] KPI → Signal link failed for KPI ${kpi.kpi_id}: ${linkErr?.message}`
          );
        }
      }

      return { auto_signal_id: evaluation.signal.signal_id, chain_linked: chainLinked };
    } catch (err: any) {
      console.warn(
        `[KPICanonicalWriter] Signal auto-generation errored for KPI ${kpi.kpi_id}: ${err?.message}`
      );
      return {};
    }
  }
}

// ─── Signal Canonical Writer ────────────────────────────────────────────────

export class SignalCanonicalWriter {
  constructor(
    private readonly neonSql: NeonSqlFunction,
    private readonly d1?: D1Database
  ) {}

  /**
   * Write a canonical Signal record to Neon spine.signal_records.
   */
  async write(signal: CanonicalSignalRecord): Promise<KPISignalWriteResult> {
    const now = new Date().toISOString();
    const id = crypto.randomUUID();

    try {
      await this.neonSql`
        INSERT INTO spine.signal_records (
          id, signal_id, tenant_id, workspace_id,
          signal_type, domain,
          entity_type, entity_id,
          severity, priority, direction, status,
          baseline_value, current_value, delta, delta_percent,
          impact, affected_entities, evidence,
          source_kpi_id, recommended_work, created_work_id,
          owner_id, assigned_to,
          resolution, resolved_at, resolved_by,
          source_system, source_service, source_record_id, correlation_id,
          visibility_scope, classification,
          first_seen_at, last_seen_at, created_at, updated_at,
          metadata
        ) VALUES (
          ${id}, ${signal.signal_id}, ${signal.tenant_id}, ${signal.workspace_id ?? null},
          ${signal.signal_type}, ${signal.domain},
          ${signal.entity_type ?? null}, ${signal.entity_id ?? null},
          ${signal.severity}, ${signal.priority ?? "medium"},
          ${signal.direction ?? null}, ${signal.status ?? "active"},
          ${signal.baseline_value ?? null}, ${signal.current_value ?? null},
          ${signal.delta ?? null}, ${signal.delta_percent ?? null},
          ${signal.impact ? JSON.stringify(signal.impact) : null},
          ${JSON.stringify(signal.affected_entities ?? [])},
          ${JSON.stringify(signal.evidence ?? [])},
          ${signal.source_kpi_id ?? null},
          ${signal.recommended_work ? JSON.stringify(signal.recommended_work) : null},
          ${signal.created_work_id ?? null},
          ${signal.owner_id ?? null}, ${signal.assigned_to ?? null},
          ${signal.resolution ?? null}, ${signal.resolved_at ?? null}, ${signal.resolved_by ?? null},
          ${signal.source_system ?? null}, ${signal.source_service ?? null},
          ${signal.source_record_id ?? null}, ${signal.correlation_id ?? null},
          ${signal.visibility_scope ?? "tenant"}, ${signal.classification ?? "internal"},
          ${now}, ${now}, ${now}, ${now},
          ${JSON.stringify(signal.metadata ?? {})}
        )
        ON CONFLICT (signal_id) DO UPDATE SET
          severity = EXCLUDED.severity,
          status = EXCLUDED.status,
          current_value = EXCLUDED.current_value,
          delta = EXCLUDED.delta,
          delta_percent = EXCLUDED.delta_percent,
          impact = EXCLUDED.impact,
          last_seen_at = EXCLUDED.last_seen_at,
          updated_at = EXCLUDED.updated_at,
          version = spine.signal_records.version + 1
      `;

      return {
        success: true,
        record_type: "signal",
        record_id: signal.signal_id,
        neon_written: true,
        d1_written: false,
      };
    } catch (err: any) {
      return {
        success: false,
        record_type: "signal",
        record_id: signal.signal_id,
        neon_written: false,
        d1_written: false,
        error: err.message,
      };
    }
  }
}

// ─── KPI → Signal Chain Writer ──────────────────────────────────────────────

export class KPISignalChainWriter {
  constructor(private readonly neonSql: NeonSqlFunction) {}

  /**
   * Link a KPI breach to the Signal it generated.
   */
  async linkKpiToSignal(
    tenantId: string,
    kpiId: string,
    kpiMetricKey: string,
    signalId: string,
    signalType: string
  ): Promise<void> {
    const id = crypto.randomUUID();
    const now = new Date().toISOString();

    // Idempotent on the (tenant_id, kpi_id, signal_id) chain key (migration
    // 093): re-evaluating the same KPI/period auto-generates the SAME
    // deterministic signal id, so the link must UPSERT rather than insert a
    // duplicate row. The random `id` is only the surrogate PK; the chain
    // identity is the (tenant, kpi, signal) triple.
    await this.neonSql`
      INSERT INTO spine.kpi_signal_links (
        id, tenant_id,
        kpi_id, kpi_metric_key,
        signal_id, signal_type,
        chain_state, created_at, updated_at
      ) VALUES (
        ${id}, ${tenantId},
        ${kpiId}, ${kpiMetricKey},
        ${signalId}, ${signalType},
        'signal_created', ${now}, ${now}
      )
      ON CONFLICT (tenant_id, kpi_id, signal_id) DO UPDATE SET
        kpi_metric_key = EXCLUDED.kpi_metric_key,
        signal_type = EXCLUDED.signal_type,
        updated_at = EXCLUDED.updated_at
    `;
  }

  /**
   * Update chain state when Work is created for a Signal.
   */
  async linkSignalToWork(
    signalId: string,
    workId: string,
    workType: string
  ): Promise<void> {
    const now = new Date().toISOString();

    await this.neonSql`
      UPDATE spine.kpi_signal_links
      SET work_id = ${workId},
          work_type = ${workType},
          chain_state = 'work_created',
          updated_at = ${now}
      WHERE signal_id = ${signalId}
    `;
  }

  /**
   * Mark chain as verified (Work completed and outcome confirmed).
   */
  async markChainVerified(signalId: string): Promise<void> {
    const now = new Date().toISOString();

    await this.neonSql`
      UPDATE spine.kpi_signal_links
      SET chain_state = 'verified',
          updated_at = ${now}
      WHERE signal_id = ${signalId}
    `;
  }
}
