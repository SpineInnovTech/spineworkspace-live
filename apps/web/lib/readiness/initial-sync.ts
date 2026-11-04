/**
 * Initial-sync readiness derived from persisted hydration evidence.
 *
 * The loader writes a `sync:<tenant>:<provider>` record per connector and the
 * Gateway exposes them at `/api/v1/connectors/sync-status`. A connected provider
 * is not a hydrated provider, so this stage reads the job outcome rather than
 * connection presence. Without that distinction the stage could only ever be
 * "pending" or "in-progress", which made operational completion unreachable.
 */

export type ReadinessStatus = "complete" | "in-progress" | "blocked" | "pending";

export interface InitialLoadRecord {
  jobId?: string;
  status?: string;
  extractedCount?: number;
  hasMore?: boolean;
  coverage?: string;
  startedAt?: string;
  extractedAt?: string;
  error?: string;
}

export interface SyncRecord {
  provider?: string;
  phase?: string;
  status?: string;
  error?: string;
  last_creamy_at?: string;
  initial_load?: InitialLoadRecord;
}

export interface SyncStatusResponse {
  tenantId?: string;
  connectors?: Record<string, SyncRecord>;
}

export interface InitialSyncStage {
  status: ReadinessStatus;
  detail: string;
}

/**
 * One provider's hydration state. Failure outranks partial, partial outranks a
 * completed job, because a partial sync has not delivered the full source.
 */
function providerStatus(record: SyncRecord | undefined): ReadinessStatus {
  if (!record) return "pending";
  const load = record.initial_load;
  if (load?.status === "failed" || record.status === "error" || record.status === "failed") {
    return "blocked";
  }
  if (record.status === "partial") return "in-progress";
  if (load?.status === "completed") return "complete";
  if (load?.status === "running" || load?.status === "extracted") return "in-progress";
  if (record.status === "syncing" || record.status === "healthy") return "in-progress";
  return "pending";
}

export function deriveInitialSyncStage(
  syncStatus: SyncStatusResponse | null,
  connectedProviders: readonly string[]
): InitialSyncStage {
  const connectors = syncStatus?.connectors ?? {};
  const providers = Array.from(new Set([...connectedProviders, ...Object.keys(connectors)]));

  if (providers.length === 0) {
    return { status: "pending", detail: "Not reported — no connected provider to sync." };
  }

  const states = providers.map((provider) => ({
    provider,
    status: providerStatus(connectors[provider]),
  }));
  const of = (status: ReadinessStatus) => states.filter((s) => s.status === status);
  const complete = of("complete");
  const blocked = of("blocked");
  const running = of("in-progress");
  const pending = of("pending");
  const names = (list: typeof states) => list.map((s) => s.provider).join(", ");

  if (blocked.length > 0) {
    return {
      status: "blocked",
      detail: `${blocked.length} of ${providers.length} provider(s) failed hydration (${names(blocked)}).`,
    };
  }
  if (complete.length === providers.length) {
    return {
      status: "complete",
      detail: `Hydration complete for ${providers.length} provider(s) — ${names(complete)}.`,
    };
  }
  if (running.length > 0) {
    return {
      status: "in-progress",
      detail: `${complete.length} of ${providers.length} provider(s) hydrated; ${running.length} running (${names(running)}).`,
    };
  }
  return {
    status: "pending",
    detail: `${complete.length} of ${providers.length} provider(s) hydrated; ${pending.length} not reported (${names(pending)}).`,
  };
}
