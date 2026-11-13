/**
 * Spine Fabric is the only execution anchor.
 *
 * A provider API response, a demo row, and a spoke-to-spoke call are not
 * enough to execute. Signup loads the creamy slice immediately and schedules
 * the full sync 12 hours later. That schedule is hydration, not permission
 * to run an action.
 */

export const FULL_SYNC_DELAY_MS = 12 * 60 * 60 * 1000;

const ANCHOR_KEYS = [
  "accountId",
  "account_id",
  "entityId",
  "entity_id",
  "workId",
  "work_id",
  "spineEntityId",
  "spine_entity_id",
  "signalId",
  "signal_id",
] as const;

export function isDemoSpineId(value: string): boolean {
  return value.trim().toLowerCase().startsWith("demo_");
}

export function readSpineAnchorId(
  input: Readonly<Record<string, unknown>> | null | undefined
): string | null {
  if (!input || input.demo === true || input.source === "demo" || input.source === "provider_api") {
    return null;
  }
  for (const key of ANCHOR_KEYS) {
    const value = input[key];
    if (typeof value === "string" && value.trim() && !isDemoSpineId(value)) return value.trim();
  }
  return null;
}

export function executableSpineAnchor(anchor: {
  workId?: string | null;
  entityId?: string | null;
  normalizedInput?: Readonly<Record<string, unknown>> | null;
}): { ok: true; id: string } | { ok: false; code: "spine_anchor_required" } {
  const fromPlan = [anchor.workId, anchor.entityId].find(
    (value): value is string => typeof value === "string" && value.trim().length > 0 && !isDemoSpineId(value)
  );
  if (fromPlan) return { ok: true, id: fromPlan.trim() };
  const fromInput = readSpineAnchorId(anchor.normalizedInput);
  if (fromInput) return { ok: true, id: fromInput };
  return { ok: false, code: "spine_anchor_required" };
}

export function planSignupHydration(now: Date): {
  immediatePhase: "creamy";
  fullSyncDueAt: string;
} {
  return {
    immediatePhase: "creamy",
    fullSyncDueAt: new Date(now.getTime() + FULL_SYNC_DELAY_MS).toISOString(),
  };
}

export function stampFullSyncDue(existing: Record<string, unknown>, startedAt: string): string {
  if (typeof existing.full_sync_due_at === "string" && existing.full_sync_due_at.trim()) {
    return existing.full_sync_due_at;
  }
  const started = Date.parse(startedAt);
  const base = Number.isFinite(started) ? started : Date.now();
  return new Date(base + FULL_SYNC_DELAY_MS).toISOString();
}

/** Cron choice for one connector. Missing status means the creamy slice has not started. */
export function decideScheduledSync(
  existingRaw: string | null,
  now: Date
): "creamy" | "full" | "skip" {
  if (!existingRaw) return "creamy";
  let record: Record<string, unknown>;
  try {
    record = JSON.parse(existingRaw) as Record<string, unknown>;
  } catch {
    return "skip";
  }
  if (record.last_full_sync_at || record.full_sync_dispatched_at) return "skip";
  const due = typeof record.full_sync_due_at === "string" ? Date.parse(record.full_sync_due_at) : Number.NaN;
  if (!Number.isFinite(due) || due > now.getTime()) return "skip";
  return "full";
}
