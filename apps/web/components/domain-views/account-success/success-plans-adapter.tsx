"use client";

import type {
  AuthorizedSignal,
  AuthorizedSpineEntity,
  AuthorizedWorkbenchProvenance,
} from "@/components/projections/domain-view-shell";

import {
  ContinuityRail,
  NOT_AVAILABLE,
  SignalPill,
  formatShortDate,
  metadataDate,
  metadataList,
  metadataNumber,
  metadataText,
  signalsForEntity,
} from "./shared";

export interface SuccessPlansAdapterProps {
  entities: AuthorizedSpineEntity[];
  signals: AuthorizedSignal[];
  provenance: AuthorizedWorkbenchProvenance;
  selectedId: string | null;
  onSelect: (entityId: string) => void;
  now: Date;
}

const UNSPECIFIED = "Unspecified";

function planStatus(entity: AuthorizedSpineEntity): string {
  return metadataText(entity, "plan_status", "planStatus", "stage") ?? entity.status ?? UNSPECIFIED;
}

function planProgress(entity: AuthorizedSpineEntity): number | null {
  const value = metadataNumber(
    entity,
    "progress",
    "percent_complete",
    "percentComplete",
    "completion"
  );
  if (value === null) return null;
  return Math.min(100, Math.max(0, value));
}

function countChip(label: string, count: number | null) {
  if (count === null) return null;
  return (
    <span
      key={label}
      className="rounded-full border border-border bg-muted px-2 py-0.5 text-[10px] font-medium"
    >
      {count} {label}
      {count === 1 ? "" : label.endsWith("s") ? "" : "s"}
    </span>
  );
}

export function SuccessPlansAdapter(props: SuccessPlansAdapterProps) {
  const plans = props.entities.filter(
    (entity) => entity.entity_type.toLowerCase() === "success_plan"
  );
  if (props.entities.length === 0) {
    return (
      <div role="status" aria-label="Empty Success Plans" className="rounded-lg border p-4 text-sm">
        No authorized success plans were returned for this view.
      </div>
    );
  }
  if (plans.length !== props.entities.length) {
    return (
      <div
        role="status"
        aria-label="Success Plans unavailable"
        className="rounded-lg border p-4 text-sm"
      >
        The authorized payload did not contain only success-plan records for this view.
      </div>
    );
  }

  const columns = new Map<string, AuthorizedSpineEntity[]>();
  for (const entity of plans) {
    const status = planStatus(entity);
    const bucket = columns.get(status) ?? [];
    bucket.push(entity);
    columns.set(status, bucket);
  }
  const orderedStatuses = [...columns.keys()].sort((a, b) => {
    if (a === UNSPECIFIED) return 1;
    if (b === UNSPECIFIED) return -1;
    return a.localeCompare(b);
  });
  for (const bucket of columns.values()) {
    bucket.sort((a, b) => a.name.localeCompare(b.name));
  }
  const unspecifiedCount = columns.get(UNSPECIFIED)?.length ?? 0;

  return (
    <div className="space-y-4" data-authorized-record-count={plans.length}>
      <div className="flex items-end justify-between border-b pb-3">
        <div>
          <p className="text-xs font-semibold uppercase">Plan truth</p>
          <p className="text-sm">
            <span className="font-mono font-semibold">{plans.length}</span> authorized{" "}
            {plans.length === 1 ? "success plan" : "success plans"}
            {unspecifiedCount > 0 && ` · ${unspecifiedCount} without a status`}
          </p>
        </div>
      </div>

      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {orderedStatuses.map((status) => (
          <section
            key={status}
            aria-label={`${status} plans`}
            className="rounded-lg border bg-muted/20 p-3"
          >
            <header className="mb-3 flex items-center justify-between">
              <h3 className="text-xs font-semibold uppercase tracking-wider">{status}</h3>
              <span className="font-mono text-xs text-muted-foreground">
                {columns.get(status)?.length ?? 0}
              </span>
            </header>
            <div className="space-y-2">
              {(columns.get(status) ?? []).map((entity) => {
                const initiatives = metadataList(entity, "key_initiatives", "keyInitiatives");
                const risks = metadataList(entity, "top_risks", "top3Risks", "risks");
                const objectiveCount = metadataNumber(
                  entity,
                  "strategic_objectives_count",
                  "strategicObjectivesCount",
                  "objectives_count"
                );
                const summary = metadataText(
                  entity,
                  "executive_summary",
                  "executiveSummary",
                  "summary"
                );
                const qbr = metadataDate(entity, "next_qbr_date", "nextQbrDate", "qbr_date");
                const progress = planProgress(entity);
                const account = metadataText(entity, "account_name", "accountName");
                return (
                  <article key={entity.id} className="rounded-lg border bg-white border-[var(--iw-border)] p-3">
                    <button
                      type="button"
                      aria-label={`Select ${entity.name}`}
                      aria-pressed={props.selectedId === entity.id}
                      className="w-full text-left font-medium focus-visible:ring-2"
                      onClick={() => props.onSelect(entity.id)}
                    >
                      {entity.name}
                    </button>
                    <p className="text-xs text-muted-foreground">
                      {account ?? NOT_AVAILABLE}
                      {qbr && ` · QBR ${formatShortDate(qbr)}`}
                    </p>
                    {summary && (
                      <p className="mt-2 line-clamp-2 text-xs text-muted-foreground">{summary}</p>
                    )}
                    {progress !== null && (
                      <div className="mt-2">
                        <div className="h-1.5 overflow-hidden rounded-full bg-muted">
                          <div
                            className="h-full rounded-full bg-emerald-500/70"
                            style={{ width: `${progress}%` }}
                          />
                        </div>
                        <p className="mt-1 text-[10px] text-muted-foreground">
                          {progress}% complete
                        </p>
                      </div>
                    )}
                    <div className="mt-2 flex flex-wrap items-center gap-1.5">
                      {countChip("initiative", initiatives?.length ?? null)}
                      {countChip("risk", risks?.length ?? null)}
                      {countChip("objective", objectiveCount)}
                      <SignalPill signals={signalsForEntity(entity, props.signals)} />
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        ))}
      </div>

      <ContinuityRail
        label="Success plans continuity"
        entities={plans}
        signals={props.signals}
        selectedId={props.selectedId}
        provenance={props.provenance}
        now={props.now}
      />
    </div>
  );
}
