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

export interface CsAccountsHubAdapterProps {
  entities: AuthorizedSpineEntity[];
  signals: AuthorizedSignal[];
  provenance: AuthorizedWorkbenchProvenance;
  selectedId: string | null;
  onSelect: (entityId: string) => void;
  now: Date;
}

const DAY_MS = 24 * 60 * 60 * 1000;

// Status is rendered verbatim — a missing status is never coerced into a
// bucket, and "at-risk" counts only explicit authorized values.
function accountStatus(entity: AuthorizedSpineEntity): string | null {
  return (entity.status ?? metadataText(entity, "status"))?.toLowerCase() ?? null;
}

export function CsAccountsHubAdapter(props: CsAccountsHubAdapterProps) {
  const accounts = props.entities.filter(
    (entity) => entity.entity_type.toLowerCase() === "account"
  );
  if (props.entities.length === 0) {
    return (
      <div role="status" aria-label="Empty accounts hub" className="rounded-lg border p-4 text-sm">
        No authorized accounts were returned for this view.
      </div>
    );
  }
  if (accounts.length !== props.entities.length) {
    return (
      <div
        role="status"
        aria-label="Accounts hub unavailable"
        className="rounded-lg border p-4 text-sm"
      >
        The authorized payload did not contain only account records for this view.
      </div>
    );
  }

  const arrValues = accounts
    .map((entity) => metadataNumber(entity, "arr", "arr_amount", "arr_usd"))
    .filter((value): value is number => value !== null);
  const atRisk = accounts.filter((entity) => accountStatus(entity) === "at-risk");
  const unstatused = accounts.filter((entity) => accountStatus(entity) === null).length;
  // A renewal enters the 90-day window only from an authorized future date.
  const renewals90d = accounts.filter((entity) => {
    const renewal = metadataDate(entity, "renewal_date", "renewalDate", "contract_end_date");
    return (
      renewal !== null &&
      renewal.getTime() >= props.now.getTime() &&
      renewal.getTime() - props.now.getTime() <= 90 * DAY_MS
    );
  });
  const renewalArr = renewals90d
    .map((entity) => metadataNumber(entity, "arr", "arr_amount", "arr_usd"))
    .filter((value): value is number => value !== null)
    .reduce((sum, value) => sum + value, 0);
  const noLastTouch = accounts.filter(
    (entity) => metadataDate(entity, "last_touch", "lastTouch", "last_engagement_date") === null
  ).length;

  return (
    <div className="space-y-4" data-authorized-record-count={accounts.length}>
      <div className="flex items-end justify-between border-b pb-3">
        <div>
          <p className="text-xs font-semibold uppercase">Accounts hub</p>
          <p className="text-sm">
            <span className="font-mono font-semibold">{accounts.length}</span> authorized{" "}
            {accounts.length === 1 ? "account" : "accounts"} ·{" "}
            <span className="font-mono font-semibold">{atRisk.length}</span> explicitly at-risk
            {unstatused > 0 ? ` · ${unstatused} without a status` : ""}
          </p>
        </div>
      </div>

      <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-lg border p-3">
          <dt className="text-[10px] font-semibold uppercase text-muted-foreground">
            Authorized ARR
          </dt>
          <dd className="mt-1 font-mono text-xl font-semibold">
            {arrValues.length > 0
              ? `$${arrValues.reduce((sum, value) => sum + value, 0).toLocaleString()}`
              : NOT_AVAILABLE}
          </dd>
          <dd className="text-[10px] text-muted-foreground">
            across {arrValues.length} of {accounts.length}
          </dd>
        </div>
        <div className="rounded-lg border p-3">
          <dt className="text-[10px] font-semibold uppercase text-muted-foreground">
            Explicitly at-risk
          </dt>
          <dd className="mt-1 font-mono text-xl font-semibold">{atRisk.length}</dd>
          <dd className="text-[10px] text-muted-foreground">verbatim status only</dd>
        </div>
        <div className="rounded-lg border p-3">
          <dt className="text-[10px] font-semibold uppercase text-muted-foreground">
            Renewals ≤ 90 days
          </dt>
          <dd className="mt-1 font-mono text-xl font-semibold">{renewals90d.length}</dd>
          <dd className="text-[10px] text-muted-foreground">authorized dates only</dd>
        </div>
        <div className="rounded-lg border p-3">
          <dt className="text-[10px] font-semibold uppercase text-muted-foreground">
            Renewal-window ARR
          </dt>
          <dd className="mt-1 font-mono text-xl font-semibold">
            {renewals90d.length > 0 ? `$${renewalArr.toLocaleString()}` : NOT_AVAILABLE}
          </dd>
          <dd className="text-[10px] text-muted-foreground">authorized values only</dd>
        </div>
      </dl>

      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full min-w-205 text-left text-sm">
          <thead className="bg-muted/60">
            <tr>
              <th className="p-3">Account</th>
              <th className="p-3">CSM</th>
              <th className="p-3">ARR</th>
              <th className="p-3">Health score</th>
              <th className="p-3">Status</th>
              <th className="p-3">Renewal</th>
              <th className="p-3">Last touch</th>
              <th className="p-3">Signals</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {accounts.map((entity) => {
              const status = accountStatus(entity);
              const health = metadataNumber(entity, "health_score", "healthScore", "health");
              const renewal = metadataDate(
                entity,
                "renewal_date",
                "renewalDate",
                "contract_end_date"
              );
              const lastTouch = metadataDate(
                entity,
                "last_touch",
                "lastTouch",
                "last_engagement_date"
              );
              const segment =
                metadataText(entity, "segment", "tier") ??
                metadataText(entity, "industry", "industry_vertical");
              return (
                <tr key={entity.id}>
                  <td className="p-3">
                    <button
                      type="button"
                      aria-label={`Select ${entity.name}`}
                      aria-pressed={props.selectedId === entity.id}
                      className="w-full text-left font-medium focus-visible:ring-2"
                      onClick={() => props.onSelect(entity.id)}
                    >
                      {entity.name}
                    </button>
                    <div className="mt-0.5 text-xs text-muted-foreground">
                      {segment ?? NOT_AVAILABLE}
                    </div>
                  </td>
                  <td className="p-3 text-xs">
                    {metadataText(entity, "csm", "customer_success_manager", "owner") ??
                      NOT_AVAILABLE}
                  </td>
                  <td className="p-3 font-mono text-xs">
                    {formatEntityCurrency(entity, "arr", "arr_amount", "arr_usd")}
                  </td>
                  <td className="p-3 font-mono text-xs">
                    {health !== null ? health : NOT_AVAILABLE}
                  </td>
                  <td className="p-3 text-xs capitalize">{status ?? NOT_AVAILABLE}</td>
                  <td className="p-3 text-xs text-muted-foreground">
                    {renewal !== null ? formatShortDate(renewal) : NOT_AVAILABLE}
                  </td>
                  <td className="p-3 text-xs text-muted-foreground">
                    {lastTouch !== null ? formatShortDate(lastTouch) : NOT_AVAILABLE}
                  </td>
                  <td className="p-3">
                    <SignalPill signals={signalsForEntity(entity, props.signals)} />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {noLastTouch > 0 ? (
        <p className="text-xs text-muted-foreground">
          {noLastTouch} of {accounts.length} without a last-touch record — engagement recency is
          unknown for them.
        </p>
      ) : null}

      <ContinuityRail
        label="Accounts hub continuity"
        entities={accounts}
        signals={props.signals}
        selectedId={props.selectedId}
        provenance={props.provenance}
        now={props.now}
      />
    </div>
  );
}
