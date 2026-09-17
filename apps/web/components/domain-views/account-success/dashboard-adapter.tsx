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
  signalsForEntity,
} from "./shared";

export interface DashboardAdapterProps {
  entities: AuthorizedSpineEntity[];
  signals: AuthorizedSignal[];
  provenance: AuthorizedWorkbenchProvenance;
  selectedId: string | null;
  onSelect: (entityId: string) => void;
  now: Date;
}

type Band = "critical" | "at-risk" | "healthy";

function healthBand(score: number): Band {
  if (score < 60) return "critical";
  if (score < 80) return "at-risk";
  return "healthy";
}

function arrValue(entity: AuthorizedSpineEntity): number | null {
  return metadataNumber(entity, "arr", "arr_amount", "mrr", "value");
}

function renewalDate(entity: AuthorizedSpineEntity): Date | null {
  return metadataDate(entity, "renewal_date", "renewalDate", "renewal");
}

const DAY_MS = 24 * 60 * 60 * 1000;

export function DashboardAdapter(props: DashboardAdapterProps) {
  const accounts = props.entities.filter(
    (entity) => entity.entity_type.toLowerCase() === "account"
  );
  if (props.entities.length === 0) {
    return (
      <div role="status" aria-label="Empty dashboard" className="rounded-lg border p-4 text-sm">
        No authorized accounts were returned for this view.
      </div>
    );
  }
  if (accounts.length !== props.entities.length) {
    return (
      <div role="status" aria-label="Dashboard unavailable" className="rounded-lg border p-4 text-sm">
        The authorized payload did not contain only account records for this view.
      </div>
    );
  }

  // Aggregation is a summary of authorized evidence only: health bands apply
  // to accounts carrying an authorized health score, ARR sums present values,
  // renewal windows use authorized dates. Unscored/undated records are
  // disclosed, never assigned a value.
  const scored = accounts.filter(
    (entity) => metadataNumber(entity, "health_score", "healthScore") !== null
  );
  const unscored = accounts.length - scored.length;
  const bands: Record<Band, AuthorizedSpineEntity[]> = {
    critical: [],
    "at-risk": [],
    healthy: [],
  };
  for (const entity of scored) {
    bands[healthBand(metadataNumber(entity, "health_score", "healthScore")!)].push(entity);
  }
  const avgHealth =
    scored.length > 0
      ? Math.round(
          scored.reduce(
            (sum, entity) => sum + metadataNumber(entity, "health_score", "healthScore")!,
            0
          ) / scored.length
        )
      : null;
  const withArr = accounts.filter((entity) => arrValue(entity) !== null);
  const totalArr = withArr.reduce((sum, entity) => sum + arrValue(entity)!, 0);
  const renewingSoon = accounts.filter((entity) => {
    const renewal = renewalDate(entity);
    if (renewal === null) return false;
    const diff = renewal.getTime() - props.now.getTime();
    return diff >= 0 && diff <= 30 * DAY_MS;
  });
  const withSignals = accounts.filter(
    (entity) => signalsForEntity(entity, props.signals).length > 0
  ).length;
  const lowest = [...scored]
    .sort(
      (a, b) =>
        metadataNumber(a, "health_score", "healthScore")! -
        metadataNumber(b, "health_score", "healthScore")!
    )
    .slice(0, 3);

  return (
    <div className="space-y-4" data-authorized-record-count={accounts.length}>
      <div className="flex items-end justify-between border-b pb-3">
        <div>
          <p className="text-xs font-semibold uppercase">Overview truth</p>
          <p className="text-sm">
            <span className="font-mono font-semibold">{accounts.length}</span> authorized{" "}
            {accounts.length === 1 ? "account" : "accounts"} ·{" "}
            <span className="font-mono font-semibold">{scored.length}</span> scored
            {unscored > 0 && ` · ${unscored} without a score`}
            {withSignals > 0 && ` · ${withSignals} with signals`}
          </p>
        </div>
      </div>

      <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-lg border p-3">
          <dt className="text-[10px] uppercase tracking-wider text-muted-foreground">
            Avg health
          </dt>
          <dd className="mt-1 font-mono text-xl font-semibold">
            {avgHealth ?? NOT_AVAILABLE}
          </dd>
          <dd className="text-[10px] text-muted-foreground">
            over {scored.length} scored
          </dd>
        </div>
        <div className="rounded-lg border p-3">
          <dt className="text-[10px] uppercase tracking-wider text-muted-foreground">
            Total ARR
          </dt>
          <dd className="mt-1 font-mono text-xl font-semibold">
            {withArr.length > 0 ? `$${totalArr.toLocaleString()}` : NOT_AVAILABLE}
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
          <dt className="text-[10px] uppercase tracking-wider text-muted-foreground">
            With signals
          </dt>
          <dd className="mt-1 font-mono text-xl font-semibold">{withSignals}</dd>
          <dd className="text-[10px] text-muted-foreground">authorized signals</dd>
        </div>
      </dl>

      <div className="grid gap-3 md:grid-cols-2">
        <section aria-label="Health distribution" className="rounded-lg border p-3">
          <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider">
            Health distribution
          </h3>
          <ul className="space-y-1 text-sm">
            {(["critical", "at-risk", "healthy"] as const).map((band) => (
              <li key={band} className="flex items-center justify-between">
                <span className="capitalize">{band}</span>
                <span className="font-mono">{bands[band].length}</span>
              </li>
            ))}
            <li className="flex items-center justify-between text-muted-foreground">
              <span>Unscored</span>
              <span className="font-mono">{unscored}</span>
            </li>
          </ul>
        </section>

        <section aria-label="Lowest scored accounts" className="rounded-lg border p-3">
          <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider">
            Lowest scored accounts
          </h3>
          {lowest.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No authorized health scores were returned.
            </p>
          ) : (
            <ul className="space-y-2">
              {lowest.map((entity) => {
                const renewal = renewalDate(entity);
                return (
                  <li key={entity.id} className="flex items-center justify-between gap-2 text-sm">
                    <button
                      type="button"
                      aria-label={`Select ${entity.name}`}
                      aria-pressed={props.selectedId === entity.id}
                      className="text-left font-medium focus-visible:ring-2"
                      onClick={() => props.onSelect(entity.id)}
                    >
                      {entity.name}
                    </button>
                    <span className="flex items-center gap-2 text-xs text-muted-foreground">
                      <span className="font-mono">
                        {metadataNumber(entity, "health_score", "healthScore")}
                      </span>
                      {renewal && <span>{formatShortDate(renewal)}</span>}
                      {arrValue(entity) !== null &&
                        formatEntityCurrency(entity, "arr", "arr_amount", "mrr", "value")}
                      <SignalPill signals={signalsForEntity(entity, props.signals)} />
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>

      <ContinuityRail
        label="Dashboard continuity"
        entities={accounts}
        signals={props.signals}
        selectedId={props.selectedId}
        provenance={props.provenance}
        now={props.now}
      />
    </div>
  );
}
