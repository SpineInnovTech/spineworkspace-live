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

export interface IntelligenceCenterAdapterProps {
  /** Synthesis slice — records grouped by declared kind only. */
  entitiesByKind: Record<string, AuthorizedSpineEntity[]>;
  signals: AuthorizedSignal[];
  provenance: AuthorizedWorkbenchProvenance;
  selectedId: string | null;
  onSelect: (entityId: string) => void;
  now: Date;
}

const ALLOWED_KINDS = ["account", "risk", "insight", "team_member"] as const;

const DAY_MS = 24 * 60 * 60 * 1000;
const TERMINAL_STATUSES = new Set([
  "done",
  "completed",
  "complete",
  "cancelled",
  "canceled",
  "closed",
  "resolved",
  "mitigated",
]);

function authorizedStatus(entity: AuthorizedSpineEntity): string | null {
  return entity.status ?? metadataText(entity, "status");
}

function healthScore(entity: AuthorizedSpineEntity): number | null {
  return metadataNumber(entity, "health_score", "healthScore");
}

function arrValue(entity: AuthorizedSpineEntity): number | null {
  return metadataNumber(
    entity,
    "arr",
    "arr_amount",
    "arr_managed",
    "total_arr_managed",
    "totalArrManaged",
    "mrr",
    "value"
  );
}

function renewalDate(entity: AuthorizedSpineEntity): Date | null {
  return metadataDate(entity, "renewal_date", "renewalDate", "renewal");
}

function SelectButton({
  entity,
  selectedId,
  onSelect,
}: {
  entity: AuthorizedSpineEntity;
  selectedId: string | null;
  onSelect: (entityId: string) => void;
}) {
  return (
    <button
      type="button"
      aria-label={`Select ${entity.name}`}
      aria-pressed={selectedId === entity.id}
      className="text-left font-medium focus-visible:ring-2"
      onClick={() => onSelect(entity.id)}
    >
      {entity.name}
    </button>
  );
}

export function IntelligenceCenterAdapter(props: IntelligenceCenterAdapterProps) {
  const byKind = props.entitiesByKind;
  const keys = Object.keys(byKind);

  // Fail closed: every key must be a declared kind and every record must be
  // the kind its bucket claims — a mislabeled record is undeclared evidence.
  if (
    keys.some(
      (kind) =>
        !ALLOWED_KINDS.includes(kind as (typeof ALLOWED_KINDS)[number]) ||
        byKind[kind].some((entity) => entity.entity_type.toLowerCase() !== kind.toLowerCase())
    )
  ) {
    return (
      <div
        role="status"
        aria-label="Intelligence Center unavailable"
        className="rounded-lg border p-4 text-sm"
      >
        The authorized payload carried kinds outside this view's declared contract.
      </div>
    );
  }

  const flat = keys.flatMap((kind) => byKind[kind]);
  if (flat.length === 0) {
    return (
      <div
        role="status"
        aria-label="Empty Intelligence Center"
        className="rounded-lg border p-4 text-sm"
      >
        No authorized records were returned for this view.
      </div>
    );
  }

  const accounts = byKind.account ?? [];
  const risks = byKind.risk ?? [];
  const insights = byKind.insight ?? [];
  const team = byKind.team_member ?? [];

  // Aggregation over authorized evidence only — the same contract as the
  // dashboard: averages cover scored records, sums cover present values,
  // windows cover authorized dates, and every KPI discloses its coverage.
  const scored = accounts.filter((entity) => healthScore(entity) !== null);
  const unscored = accounts.length - scored.length;
  const avgHealth =
    scored.length > 0
      ? Math.round(scored.reduce((sum, entity) => sum + healthScore(entity)!, 0) / scored.length)
      : null;
  const withArr = accounts.filter((entity) => arrValue(entity) !== null);
  const totalArr = withArr.reduce((sum, entity) => sum + arrValue(entity)!, 0);
  const renewingSoon = accounts.filter((entity) => {
    const date = renewalDate(entity);
    if (date === null) return false;
    const diff = date.getTime() - props.now.getTime();
    return diff >= 0 && diff <= 30 * DAY_MS;
  });

  // Score distribution is a disclosed grouping over explicit authorized
  // values — neutral numeric buckets, never an inferred health state.
  const scoreBands = [
    { label: "score <40", records: scored.filter((entity) => healthScore(entity)! < 40) },
    {
      label: "score 40–69",
      records: scored.filter((entity) => {
        const score = healthScore(entity)!;
        return score >= 40 && score < 70;
      }),
    },
    { label: "score ≥70", records: scored.filter((entity) => healthScore(entity)! >= 70) },
  ];

  const openRisks = risks.filter((entity) => {
    const status = authorizedStatus(entity);
    return status !== null && !TERMINAL_STATUSES.has(status.toLowerCase());
  });
  const unstatusedRisks = risks.filter((entity) => authorizedStatus(entity) === null).length;
  const criticalRisks = openRisks.filter(
    (entity) =>
      metadataText(entity, "severity", "risk_level", "riskLevel")?.toLowerCase() === "critical"
  );

  const missingEvidence =
    unscored +
    unstatusedRisks +
    team.filter((entity) => metadataNumber(entity, "account_count", "accountCount") === null)
      .length;

  return (
    <div className="space-y-4" data-authorized-record-count={flat.length}>
      <div className="flex items-end justify-between border-b pb-3">
        <div>
          <p className="text-xs font-semibold uppercase">Intelligence truth</p>
          <p className="text-sm">
            <span className="font-mono font-semibold">{flat.length}</span> authorized records across{" "}
            <span className="font-mono font-semibold">{keys.length}</span>{" "}
            {keys.length === 1 ? "kind" : "kinds"}
            {missingEvidence > 0 && ` · ${missingEvidence} missing evidence`}
          </p>
        </div>
      </div>

      <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        <div className="rounded-lg border p-3">
          <dt className="text-[10px] uppercase tracking-wider text-muted-foreground">Avg health</dt>
          <dd className="mt-1 font-mono text-xl font-semibold">{avgHealth ?? NOT_AVAILABLE}</dd>
          <dd className="text-[10px] text-muted-foreground">over {scored.length} scored</dd>
        </div>
        <div className="rounded-lg border p-3">
          <dt className="text-[10px] uppercase tracking-wider text-muted-foreground">Total ARR</dt>
          <dd className="mt-1 font-mono text-xl font-semibold">
            {withArr.length > 0 ? `$${totalArr.toLocaleString("en-US")}` : NOT_AVAILABLE}
          </dd>
          <dd className="text-[10px] text-muted-foreground">
            across {withArr.length} of {accounts.length}
          </dd>
        </div>
        <div className="rounded-lg border p-3">
          <dt className="text-[10px] uppercase tracking-wider text-muted-foreground">
            Renewing ≤30d
          </dt>
          <dd className="mt-1 font-mono text-xl font-semibold">{renewingSoon.length}</dd>
          <dd className="text-[10px] text-muted-foreground">authorized dates only</dd>
        </div>
        <div className="rounded-lg border p-3">
          <dt className="text-[10px] uppercase tracking-wider text-muted-foreground">Open risks</dt>
          <dd className="mt-1 font-mono text-xl font-semibold">{openRisks.length}</dd>
          <dd className="text-[10px] text-muted-foreground">
            {unstatusedRisks > 0 ? `${unstatusedRisks} without a status` : "authorized statuses"}
          </dd>
        </div>
        <div className="rounded-lg border p-3">
          <dt className="text-[10px] uppercase tracking-wider text-muted-foreground">
            Explicit critical
          </dt>
          <dd className="mt-1 font-mono text-xl font-semibold">{criticalRisks.length}</dd>
          <dd className="text-[10px] text-muted-foreground">verbatim severity only</dd>
        </div>
        <div className="rounded-lg border p-3">
          <dt className="text-[10px] uppercase tracking-wider text-muted-foreground">Insights</dt>
          <dd className="mt-1 font-mono text-xl font-semibold">{insights.length}</dd>
          <dd className="text-[10px] text-muted-foreground">authorized records</dd>
        </div>
      </dl>

      <div className="grid gap-3 md:grid-cols-2">
        <section aria-label="Score distribution" className="rounded-lg border p-3">
          <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider">
            Authorized score distribution
          </h3>
          {scored.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No authorized health scores were returned.
            </p>
          ) : (
            <ul className="space-y-1 text-sm">
              {scoreBands.map((band) => (
                <li key={band.label} className="flex items-center justify-between">
                  <span>{band.label}</span>
                  <span className="font-mono">{band.records.length}</span>
                </li>
              ))}
              {unscored > 0 && (
                <li className="flex items-center justify-between text-muted-foreground">
                  <span>unscored</span>
                  <span className="font-mono">{unscored}</span>
                </li>
              )}
            </ul>
          )}
        </section>

        <section aria-label="Open risks" className="rounded-lg border p-3">
          <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider">Open risks</h3>
          {openRisks.length === 0 ? (
            <p className="text-sm text-muted-foreground">No authorized open risks were returned.</p>
          ) : (
            <ul className="space-y-2">
              {openRisks.map((entity) => (
                <li key={entity.id} className="flex items-center justify-between gap-2 text-sm">
                  <SelectButton
                    entity={entity}
                    selectedId={props.selectedId}
                    onSelect={props.onSelect}
                  />
                  <span className="flex items-center gap-2 text-xs text-muted-foreground">
                    {metadataText(entity, "severity", "risk_level", "riskLevel") && (
                      <span className="capitalize">
                        {metadataText(entity, "severity", "risk_level", "riskLevel")}
                      </span>
                    )}
                    {authorizedStatus(entity) && (
                      <span className="capitalize">{authorizedStatus(entity)}</span>
                    )}
                    <SignalPill signals={signalsForEntity(entity, props.signals)} />
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <section aria-label="Team coverage" className="rounded-lg border p-3">
        <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider">Team coverage</h3>
        {team.length === 0 ? (
          <p className="text-sm text-muted-foreground">No authorized team records were returned.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-muted/60">
                <tr>
                  <th className="p-2">Member</th>
                  <th className="p-2">Role</th>
                  <th className="p-2">Region</th>
                  <th className="p-2">Accounts</th>
                  <th className="p-2">ARR managed</th>
                  <th className="p-2">Avg health</th>
                  <th className="p-2">Status</th>
                  <th className="p-2">Signals</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {team.map((entity) => (
                  <tr key={entity.id}>
                    <td className="p-2">
                      <SelectButton
                        entity={entity}
                        selectedId={props.selectedId}
                        onSelect={props.onSelect}
                      />
                    </td>
                    <td className="p-2 text-xs">
                      {metadataText(entity, "role", "title") ?? NOT_AVAILABLE}
                    </td>
                    <td className="p-2 text-xs">
                      {metadataText(entity, "region", "geography", "geo") ?? NOT_AVAILABLE}
                    </td>
                    <td className="p-2 font-mono">
                      {metadataNumber(entity, "account_count", "accountCount") ?? NOT_AVAILABLE}
                    </td>
                    <td className="p-2 font-mono">
                      {formatEntityCurrency(
                        entity,
                        "arr_managed",
                        "total_arr_managed",
                        "totalArrManaged",
                        "arr"
                      )}
                    </td>
                    <td className="p-2 font-mono">
                      {metadataNumber(
                        entity,
                        "avg_health",
                        "avg_health_score",
                        "avgHealthScore",
                        "avgHealth"
                      ) ?? NOT_AVAILABLE}
                    </td>
                    <td className="p-2 text-xs capitalize">
                      {authorizedStatus(entity) ?? NOT_AVAILABLE}
                    </td>
                    <td className="p-2">
                      <SignalPill signals={signalsForEntity(entity, props.signals)} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section aria-label="Recent insights" className="rounded-lg border p-3">
        <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider">Recent insights</h3>
        {insights.length === 0 ? (
          <p className="text-sm text-muted-foreground">No authorized insights were returned.</p>
        ) : (
          <ul className="space-y-2">
            {[...insights]
              .sort((a, b) => {
                const da = metadataDate(a, "date_generated", "dateGenerated", "generated_at");
                const db = metadataDate(b, "date_generated", "dateGenerated", "generated_at");
                if (da === null && db === null) return a.name.localeCompare(b.name);
                if (da === null) return 1;
                if (db === null) return -1;
                return db.getTime() - da.getTime();
              })
              .map((entity) => {
                const generated = metadataDate(
                  entity,
                  "date_generated",
                  "dateGenerated",
                  "generated_at"
                );
                return (
                  <li key={entity.id} className="flex items-center justify-between gap-2 text-sm">
                    <SelectButton
                      entity={entity}
                      selectedId={props.selectedId}
                      onSelect={props.onSelect}
                    />
                    <span className="flex items-center gap-2 text-xs text-muted-foreground">
                      {metadataText(entity, "insight_type", "insightType", "type") && (
                        <span>{metadataText(entity, "insight_type", "insightType", "type")}</span>
                      )}
                      {generated ? (
                        <span>{formatShortDate(generated)}</span>
                      ) : (
                        <span>generated date unavailable</span>
                      )}
                      <SignalPill signals={signalsForEntity(entity, props.signals)} />
                    </span>
                  </li>
                );
              })}
          </ul>
        )}
      </section>

      <ContinuityRail
        label="Intelligence Center continuity"
        entities={flat}
        signals={props.signals}
        selectedId={props.selectedId}
        provenance={props.provenance}
        now={props.now}
      />
    </div>
  );
}
