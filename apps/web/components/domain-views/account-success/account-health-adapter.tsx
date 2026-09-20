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

export interface AccountHealthAdapterProps {
  entities: AuthorizedSpineEntity[];
  signals: AuthorizedSignal[];
  provenance: AuthorizedWorkbenchProvenance;
  selectedId: string | null;
  onSelect: (entityId: string) => void;
  now: Date;
}

type HealthBand = "critical" | "at-risk" | "healthy";

const BAND_ORDER: Record<HealthBand, number> = { critical: 0, "at-risk": 1, healthy: 2 };

const BAND_STYLE: Record<HealthBand, string> = {
  critical: "bg-red-500/10 text-red-600 border-red-500/30 dark:text-red-400",
  "at-risk": "bg-amber-500/10 text-amber-600 border-amber-500/30 dark:text-amber-400",
  healthy: "bg-emerald-500/10 text-emerald-600 border-emerald-500/30 dark:text-emerald-400",
};

function healthScore(entity: AuthorizedSpineEntity): number | null {
  return metadataNumber(entity, "score", "health_score", "healthScore", "value");
}

function healthBand(score: number): HealthBand {
  if (score < 60) return "critical";
  if (score < 80) return "at-risk";
  return "healthy";
}

function healthTrend(entity: AuthorizedSpineEntity): string | null {
  return metadataText(entity, "trend", "health_trend", "healthScoreTrend3M");
}

function accountLabel(entity: AuthorizedSpineEntity): string {
  return metadataText(entity, "account_name", "accountName") ?? entity.name;
}

export function AccountHealthAdapter(props: AccountHealthAdapterProps) {
  const records = props.entities.filter(
    (entity) => entity.entity_type.toLowerCase() === "health_score"
  );
  if (props.entities.length === 0) {
    return (
      <div
        role="status"
        aria-label="Empty Account Health"
        className="rounded-lg border p-4 text-sm"
      >
        No authorized health scores were returned for this view.
      </div>
    );
  }
  if (records.length !== props.entities.length) {
    return (
      <div
        role="status"
        aria-label="Account Health unavailable"
        className="rounded-lg border p-4 text-sm"
      >
        The authorized payload did not contain only health-score records for this view.
      </div>
    );
  }

  const scored = records
    .map((entity) => ({ entity, score: healthScore(entity) }))
    .sort((a, b) => {
      if (a.score === null && b.score === null) {
        return accountLabel(a.entity).localeCompare(accountLabel(b.entity));
      }
      if (a.score === null) return 1;
      if (b.score === null) return -1;
      return a.score - b.score;
    });
  const unscored = scored.filter((entry) => entry.score === null).length;
  const bandCounts = scored.reduce<Record<HealthBand, number>>(
    (counts, entry) => {
      if (entry.score !== null) counts[healthBand(entry.score)] += 1;
      return counts;
    },
    { critical: 0, "at-risk": 0, healthy: 0 }
  );
  const scoredValues = scored.filter(
    (entry): entry is { entity: AuthorizedSpineEntity; score: number } => entry.score !== null
  );
  const average =
    scoredValues.length === 0
      ? null
      : Math.round(scoredValues.reduce((sum, entry) => sum + entry.score, 0) / scoredValues.length);
  const declining = records.filter((entity) => {
    const trend = healthTrend(entity)?.toLowerCase();
    return trend === "declining" || trend === "decline";
  }).length;

  return (
    <div className="space-y-4" data-authorized-record-count={records.length}>
      <div className="flex items-end justify-between border-b pb-3">
        <div>
          <p className="text-xs font-semibold uppercase">Health truth</p>
          <p className="text-sm">
            <span className="font-mono font-semibold">{records.length}</span> authorized{" "}
            {records.length === 1 ? "health record" : "health records"}
            {unscored > 0 && ` · ${unscored} without a score`}
          </p>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-4">
        <div className="rounded-lg border p-3">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
            Average score
          </p>
          <p className="mt-1 font-mono text-xl font-semibold">
            {average === null ? NOT_AVAILABLE : average}
          </p>
        </div>
        {(Object.keys(BAND_ORDER) as HealthBand[]).map((band) => (
          <div key={band} className="rounded-lg border p-3">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
              {band === "at-risk" ? "At-risk" : band}
            </p>
            <p className="mt-1 font-mono text-xl font-semibold">{bandCounts[band]}</p>
          </div>
        ))}
      </div>
      <p className="text-xs text-muted-foreground">
        {declining} {declining === 1 ? "record shows" : "records show"} a declining trend.
      </p>

      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full min-w-[820px] text-left text-sm">
          <thead className="bg-muted/60">
            <tr>
              <th className="p-3">Account</th>
              <th className="p-3">Score</th>
              <th className="p-3">Band</th>
              <th className="p-3">Trend</th>
              <th className="p-3">ARR</th>
              <th className="p-3">Signals</th>
              <th className="p-3">Measured</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {scored.map(({ entity, score }) => {
              const band = score === null ? null : healthBand(score);
              const measured = metadataDate(
                entity,
                "measured_at",
                "measuredAt",
                "computed_at",
                "computedAt",
                "as_of",
                "asOf"
              );
              return (
                <tr key={entity.id}>
                  <td className="p-3">
                    <button
                      type="button"
                      aria-label={`Select ${accountLabel(entity)}`}
                      aria-pressed={props.selectedId === entity.id}
                      className="w-full text-left font-medium focus-visible:ring-2"
                      onClick={() => props.onSelect(entity.id)}
                    >
                      {accountLabel(entity)}
                    </button>
                    <p className="text-xs text-muted-foreground">
                      {metadataText(entity, "csm", "owner") ?? entity.status ?? NOT_AVAILABLE}
                    </p>
                  </td>
                  <td className="p-3 font-mono">{score ?? NOT_AVAILABLE}</td>
                  <td className="p-3">
                    {band ? (
                      <span
                        className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${BAND_STYLE[band]}`}
                      >
                        {band}
                      </span>
                    ) : (
                      <span className="text-xs text-muted-foreground">{NOT_AVAILABLE}</span>
                    )}
                  </td>
                  <td className="p-3 text-xs capitalize">{healthTrend(entity) ?? NOT_AVAILABLE}</td>
                  <td className="p-3 font-mono">
                    {formatEntityCurrency(entity, "arr", "arr_amount", "mrr", "value")}
                  </td>
                  <td className="p-3">
                    <SignalPill signals={signalsForEntity(entity, props.signals)} />
                  </td>
                  <td className="p-3 text-xs text-muted-foreground">
                    {measured ? formatShortDate(measured) : NOT_AVAILABLE}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <ContinuityRail
        label="Account health continuity"
        entities={records}
        signals={props.signals}
        selectedId={props.selectedId}
        provenance={props.provenance}
        now={props.now}
      />
    </div>
  );
}
