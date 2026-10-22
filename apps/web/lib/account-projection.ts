import type { WorkbenchProjection } from "@spineworkspace/contracts";

export interface AccountAttentionPayload {
  tenant_id?: string;
  account?: {
    canonical_id?: string;
    entity_type?: string;
    name?: string;
    domain?: string;
    status?: string;
    health_score?: number;
    arr_usd?: number;
    open_deals_count?: number;
    open_deals_pipeline_usd?: number;
    pending_invoices_count?: number;
    pending_invoices_due_usd?: number;
    open_tasks_count?: number;
    last_interaction_at?: string;
  } | null;
  account_found?: boolean;
  signals?: Array<{
    signal_id: string;
    kpi_id?: string | null;
    condition: string;
    severity: string;
    lifecycle?: string;
    observed_value?: unknown;
    explanation?: string | null;
    coverage?: string | null;
    quality?: string | null;
    confidence?: number | null;
    evidence?: unknown[];
    work?: {
      work_id: string;
      chain_state?: string;
      title?: string;
      status?: string;
      priority?: string;
      owner_id?: string;
      verification_state?: string;
      reconciliation_state?: string;
    } | null;
  }>;
  generated_at?: string;
}

/**
 * Select which account leads the header without changing KPI, signal, or work
 * meaning. Both the deep-link API and the Account 360 domain view use this so
 * a requested account is the one the screen names, while the composed story
 * stays intact.
 */
export function focusAccountProjection(
  projection: WorkbenchProjection,
  accountId: string | null | undefined
): WorkbenchProjection {
  if (!accountId) return projection;
  const index = projection.entities.findIndex(
    (entity) => entity.entityType === "account" && entity.entityId === accountId
  );
  if (index <= 0) return projection;
  const entities = projection.entities.slice();
  const [match] = entities.splice(index, 1);
  if (!match) return projection;
  entities.unshift(match);
  return { ...projection, entities };
}

/**
 * Augment a server-compiled or focused account projection with live Attention
 * DTO data (spine.v_entity360, spine.signal_records, and linked work items)
 * from Neon Postgres, preserving authorized projection boundaries (Rule 12).
 */
export function enhanceAccountProjectionWithAttention(
  projection: WorkbenchProjection,
  attention: AccountAttentionPayload | null | undefined
): WorkbenchProjection {
  if (!attention || !attention.account) return projection;

  const { account, signals } = attention;

  // 1. Update primary focused account entity fields
  const entities = projection.entities.slice();
  if (entities.length > 0 && entities[0].entityType === "account") {
    const primary = entities[0];
    entities[0] = {
      ...primary,
      displayName: account.name ?? primary.displayName,
      fields: {
        ...primary.fields,
        ...(account.health_score != null ? { healthScore: account.health_score } : {}),
        ...(account.arr_usd != null ? { arrUsd: account.arr_usd } : {}),
        ...(account.status ? { status: account.status } : {}),
        ...(account.open_tasks_count != null ? { openTasksCount: account.open_tasks_count } : {}),
        ...(account.open_deals_count != null ? { openDealsCount: account.open_deals_count } : {}),
        ...(account.pending_invoices_count != null
          ? { pendingInvoicesCount: account.pending_invoices_count }
          : {}),
        ...(account.last_interaction_at ? { lastInteractionAt: account.last_interaction_at } : {}),
      },
    };
  } else if (account.canonical_id) {
    entities.unshift({
      entityId: account.canonical_id,
      entityType: "account",
      displayName: account.name ?? "Account",
      fields: {
        healthScore: account.health_score,
        arrUsd: account.arr_usd,
        status: account.status,
      },
    });
  }

  // 2. Merge live attention signals
  const mergedSignals = projection.signals.slice();
  if (signals && signals.length > 0) {
    const existingIds = new Set(mergedSignals.map((s) => s.signalId));
    for (const s of signals) {
      if (!existingIds.has(s.signal_id)) {
        mergedSignals.push({
          signalId: s.signal_id,
          title: s.condition ? s.condition.replaceAll("_", " ") : "Account Signal",
          severity: (["critical", "high", "medium", "low"].includes(s.severity.toLowerCase())
            ? s.severity.toLowerCase()
            : "medium") as "critical" | "high" | "medium" | "low",
          status: "new",
          lifecycle: s.lifecycle ?? "active",
          description: s.explanation ?? `Observed value: ${String(s.observed_value ?? "")}`,
          coverage: s.coverage ?? undefined,
          quality: s.quality ?? undefined,
          linkedWork: s.work
            ? {
                workId: s.work.work_id,
                title: s.work.title ?? "Linked Work Item",
                status: s.work.status ?? "in_progress",
                chainState: s.work.chain_state,
                verificationState: s.work.verification_state,
                reconciliationState: s.work.reconciliation_state,
              }
            : undefined,
          generatedAt: attention.generated_at ?? new Date().toISOString(),
        });
      }
    }
  }

  // 3. Update or synthesize health score KPI if present
  const kpis = projection.kpis.slice();
  if (account.health_score != null) {
    const healthIndex = kpis.findIndex(
      (k) => k.kpiId === "account_health" || k.kpiId === "health_score"
    );
    const healthValue = `${account.health_score}/100`;
    const healthStatus =
      account.health_score >= 80 ? "healthy" : account.health_score >= 60 ? "at_risk" : "critical";

    if (healthIndex >= 0) {
      kpis[healthIndex] = {
        ...kpis[healthIndex],
        value: healthValue,
        status: healthStatus,
      };
    } else {
      kpis.unshift({
        kpiId: "account_health",
        name: "Account Health",
        value: healthValue,
        status: healthStatus,
        explanation: `Calculated from operational signals and telemetry for ${account.name ?? "account"}.`,
      });
    }
  }

  return {
    ...projection,
    entities,
    signals: mergedSignals,
    kpis,
  };
}

