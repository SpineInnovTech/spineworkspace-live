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
  formatEntityCurrency,
  formatShortDate,
  metadataDate,
  metadataNumber,
  metadataText,
  signalsForEntity,
} from "./shared";

export interface CsTodayAdapterProps {
  entitiesByKind: Record<string, AuthorizedSpineEntity[]>;
  signals: AuthorizedSignal[];
  provenance: AuthorizedWorkbenchProvenance;
  selectedId: string | null;
  onSelect: (entityId: string) => void;
  now: Date;
}

const ALLOWED_KINDS = [
  "account",
  "renewal",
  "risk",
  "task",
  "meeting",
  "engagement",
  "outcome",
  "insight",
] as const;

const DAY_MS = 24 * 60 * 60 * 1000;

function isTerminalStatus(status: string | null): boolean {
  if (status === null) return false;
  const normalized = status.toLowerCase();
  return (
    normalized === "done" ||
    normalized === "completed" ||
    normalized === "cancelled" ||
    normalized === "closed"
  );
}

export function CsTodayAdapter(props: CsTodayAdapterProps) {
  const byKind = props.entitiesByKind;
  const keys = Object.keys(byKind);

  if (
    keys.some(
      (kind) =>
        !ALLOWED_KINDS.includes(kind as (typeof ALLOWED_KINDS)[number]) ||
        byKind[kind].some(
          (entity) => entity.entity_type.toLowerCase() !== kind.toLowerCase()
        )
    )
  ) {
    return (
      <div
        role="status"
        aria-label="CS Today unavailable"
        className="rounded-lg border p-4 text-sm"
      >
        The authorized payload carried kinds outside this view's declared contract.
      </div>
    );
  }

  const all = keys.flatMap((kind) => byKind[kind]);
  if (all.length === 0) {
    return (
      <div role="status" aria-label="Empty CS Today" className="rounded-lg border p-4 text-sm">
        No authorized records were returned for this view.
      </div>
    );
  }

  // Accounts needing attention — ranked by authorized health score, lowest
  // first; unscored accounts are disclosed and sink to the end, never
  // assigned a rank value.
  const accounts = [...(byKind.account ?? [])].sort((a, b) => {
    const sa = metadataNumber(a, "health_score", "healthScore");
    const sb = metadataNumber(b, "health_score", "healthScore");
    if (sa === null && sb === null) return a.name.localeCompare(b.name);
    if (sa === null) return 1;
    if (sb === null) return -1;
    return sa - sb || a.name.localeCompare(b.name);
  });
  const renewals = byKind.renewal ?? [];
  const tasks = byKind.task ?? [];
  const meetings = byKind.meeting ?? [];
  const risks = byKind.risk ?? [];
  const engagements = byKind.engagement ?? [];
  const outcomes = byKind.outcome ?? [];
  const insights = byKind.insight ?? [];

  const unscored = accounts.filter(
    (entity) => metadataNumber(entity, "health_score", "healthScore") === null
  ).length;

  const dueSoon = renewals.filter((entity) => {
    const date = metadataDate(entity, "renewal_date", "renewalDate", "renewal");
    if (date === null) return false;
    const diff = date.getTime() - props.now.getTime();
    return diff >= 0 && diff <= 30 * DAY_MS;
  });
  const beyondWindow = renewals.length - dueSoon.length;

  const openTasks = tasks.filter((entity) => {
    const status = entity.status ?? metadataText(entity, "status");
    return status !== null && !isTerminalStatus(status);
  });
  const unstatusedTasks = tasks.filter(
    (entity) => (entity.status ?? metadataText(entity, "status")) === null
  ).length;

  const upcomingMeetings = meetings.filter((entity) => {
    const start = metadataDate(entity, "start_time", "startTime", "start", "scheduled_at");
    return start !== null && start.getTime() >= props.now.getTime();
  });

  // Critical risks require an explicitly authorized severity — likelihood ×
  // impact is never promoted into severity.
  const criticalRisks = risks.filter(
    (entity) => metadataText(entity, "severity")?.toLowerCase() === "critical"
  );
  const otherRisks = risks.length - criticalRisks.length;

  const byDateDesc =
    (...dateKeys: string[]) =>
    (a: AuthorizedSpineEntity, b: AuthorizedSpineEntity) => {
      const da = metadataDate(a, ...dateKeys);
      const db = metadataDate(b, ...dateKeys);
      if (da === null && db === null) return a.name.localeCompare(b.name);
      if (da === null) return 1;
      if (db === null) return -1;
      return db.getTime() - da.getTime();
    };
  const recentInsights = [...insights].sort(
    byDateDesc("date_generated", "dateGenerated", "generated_at")
  );
  const recentEngagements = [...engagements].sort(
    byDateDesc("occurred_at", "occurredAt", "timestamp", "date")
  );

  return (
    <div className="space-y-4" data-authorized-record-count={all.length}>
      <div className="flex items-end justify-between border-b pb-3">
        <div>
          <p className="text-xs font-semibold uppercase">Today truth</p>
          <p className="text-sm">
            <span className="font-mono font-semibold">{all.length}</span> authorized records across{" "}
            <span className="font-mono font-semibold">{keys.length}</span>{" "}
            {keys.length === 1 ? "kind" : "kinds"}
            {unscored > 0 && ` · ${unscored} without an authorized health score`}
          </p>
        </div>
      </div>

      {accounts.length > 0 && (
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b text-left text-xs text-muted-foreground">
              <th className="pb-2 font-medium">Account</th>
              <th className="pb-2 font-medium">Health</th>
              <th className="pb-2 font-medium">ARR</th>
              <th className="pb-2 font-medium">CSM</th>
              <th className="pb-2 font-medium">Renewal</th>
              <th className="pb-2 font-medium">Signals</th>
            </tr>
          </thead>
          <tbody>
            {accounts.map((entity) => {
              const renewal = metadataDate(entity, "renewal_date", "renewalDate", "renewal");
              return (
                <tr key={entity.id} className="border-b last:border-0">
                  <td className="py-2 pr-2 font-medium">
                    <button
                      type="button"
                      aria-label={`Select ${entity.name}`}
                      aria-pressed={props.selectedId === entity.id}
                      className="text-left focus-visible:ring-2"
                      onClick={() => props.onSelect(entity.id)}
                    >
                      {entity.name}
                    </button>
                  </td>
                  <td className="py-2 pr-2 font-mono">
                    {metadataNumber(entity, "health_score", "healthScore") ?? NOT_AVAILABLE}
                  </td>
                  <td className="py-2 pr-2">
                    {formatEntityCurrency(entity, "arr", "arr_amount", "mrr", "value") ??
                      NOT_AVAILABLE}
                  </td>
                  <td className="py-2 pr-2">
                    {metadataText(entity, "csm", "customer_success_manager", "owner") ??
                      NOT_AVAILABLE}
                  </td>
                  <td className="py-2 pr-2">
                    {renewal ? formatShortDate(renewal) : NOT_AVAILABLE}
                  </td>
                  <td className="py-2">
                    <SignalPill signals={signalsForEntity(entity, props.signals)} />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}

      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        <section aria-label="Renewals due soon" className="rounded-lg border p-3">
          <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider">
            Renewals due soon
          </h3>
          {dueSoon.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No authorized renewals due within 30 days.
            </p>
          ) : (
            <ul className="space-y-1 text-sm">
              {dueSoon.map((entity) => {
                const date = metadataDate(entity, "renewal_date", "renewalDate", "renewal")!;
                return (
                  <li key={entity.id} className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      aria-label={`Select ${entity.name}`}
                      className="text-left focus-visible:ring-2"
                      onClick={() => props.onSelect(entity.id)}
                    >
                      {entity.name}
                    </button>
                    <span className="text-xs text-muted-foreground">
                      {formatShortDate(date)}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
          {beyondWindow > 0 && (
            <p className="mt-2 text-[10px] text-muted-foreground">
              {beyondWindow} outside the 30-day window
            </p>
          )}
        </section>

        <section aria-label="Open tasks" className="rounded-lg border p-3">
          <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider">Open tasks</h3>
          {openTasks.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No authorized open tasks were returned.
            </p>
          ) : (
            <ul className="space-y-1 text-sm">
              {openTasks.map((entity) => {
                const due = metadataDate(entity, "due_date", "dueDate", "due");
                return (
                  <li key={entity.id} className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      aria-label={`Select ${entity.name}`}
                      className="text-left focus-visible:ring-2"
                      onClick={() => props.onSelect(entity.id)}
                    >
                      {entity.name}
                    </button>
                    <span className="text-xs text-muted-foreground">
                      {due ? formatShortDate(due) : NOT_AVAILABLE}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
          {unstatusedTasks > 0 && (
            <p className="mt-2 text-[10px] text-muted-foreground">
              {unstatusedTasks} without a status
            </p>
          )}
        </section>

        <section aria-label="Upcoming meetings" className="rounded-lg border p-3">
          <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider">
            Upcoming meetings
          </h3>
          {upcomingMeetings.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No authorized upcoming meetings were returned.
            </p>
          ) : (
            <ul className="space-y-1 text-sm">
              {upcomingMeetings.map((entity) => {
                const start = metadataDate(
                  entity,
                  "start_time",
                  "startTime",
                  "start",
                  "scheduled_at"
                )!;
                return (
                  <li key={entity.id} className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      aria-label={`Select ${entity.name}`}
                      className="text-left focus-visible:ring-2"
                      onClick={() => props.onSelect(entity.id)}
                    >
                      {entity.name}
                    </button>
                    <span className="text-xs text-muted-foreground">
                      {formatShortDate(start)}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <section aria-label="Critical risks" className="rounded-lg border p-3">
          <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider">Critical risks</h3>
          {criticalRisks.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No authorized risks carry an explicit critical severity.
            </p>
          ) : (
            <ul className="space-y-1 text-sm">
              {criticalRisks.map((entity) => (
                <li key={entity.id} className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    aria-label={`Select ${entity.name}`}
                    className="text-left focus-visible:ring-2"
                    onClick={() => props.onSelect(entity.id)}
                  >
                    {entity.name}
                  </button>
                  <span className="text-xs text-muted-foreground">severity critical</span>
                </li>
              ))}
            </ul>
          )}
          {otherRisks > 0 && (
            <p className="mt-2 text-[10px] text-muted-foreground">
              {otherRisks} other authorized {otherRisks === 1 ? "risk" : "risks"}
            </p>
          )}
        </section>

        <section aria-label="Recent engagements" className="rounded-lg border p-3">
          <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider">
            Recent engagements
          </h3>
          {recentEngagements.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No authorized engagements were returned.
            </p>
          ) : (
            <ul className="space-y-1 text-sm">
              {recentEngagements.slice(0, 5).map((entity) => {
                const when = metadataDate(
                  entity,
                  "occurred_at",
                  "occurredAt",
                  "timestamp",
                  "date"
                );
                return (
                  <li key={entity.id} className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      aria-label={`Select ${entity.name}`}
                      className="text-left focus-visible:ring-2"
                      onClick={() => props.onSelect(entity.id)}
                    >
                      {entity.name}
                    </button>
                    <span className="text-xs text-muted-foreground">
                      {when ? formatShortDate(when) : NOT_AVAILABLE}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <section aria-label="Recent insights" className="rounded-lg border p-3">
          <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider">Recent insights</h3>
          {recentInsights.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No authorized insights were returned.
            </p>
          ) : (
            <ul className="space-y-1 text-sm">
              {recentInsights.slice(0, 5).map((entity) => {
                const generated = metadataDate(
                  entity,
                  "date_generated",
                  "dateGenerated",
                  "generated_at"
                );
                return (
                  <li key={entity.id} className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      aria-label={`Select ${entity.name}`}
                      className="text-left focus-visible:ring-2"
                      onClick={() => props.onSelect(entity.id)}
                    >
                      {entity.name}
                    </button>
                    <span className="text-xs text-muted-foreground">
                      {generated ? formatShortDate(generated) : NOT_AVAILABLE}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        {outcomes.length > 0 && (
          <section aria-label="Outcomes on record" className="rounded-lg border p-3">
            <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider">
              Outcomes on record
            </h3>
            <ul className="space-y-1 text-sm">
              {outcomes.map((entity) => (
                <li key={entity.id} className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    aria-label={`Select ${entity.name}`}
                    className="text-left focus-visible:ring-2"
                    onClick={() => props.onSelect(entity.id)}
                  >
                    {entity.name}
                  </button>
                  <span className="text-xs text-muted-foreground">
                    {entity.status ?? metadataText(entity, "status") ?? NOT_AVAILABLE}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>

      <ContinuityRail
        label="CS Today continuity"
        entities={all}
        signals={props.signals}
        selectedId={props.selectedId}
        provenance={props.provenance}
        now={props.now}
      />
    </div>
  );
}
