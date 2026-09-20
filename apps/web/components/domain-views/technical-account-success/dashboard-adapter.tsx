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
  metadataNumber,
  metadataText,
  signalsForEntity,
} from "./shared";

export interface TasDashboardAdapterProps {
  entities: AuthorizedSpineEntity[];
  signals: AuthorizedSignal[];
  provenance: AuthorizedWorkbenchProvenance;
  selectedId: string | null;
  onSelect: (entityId: string) => void;
  now: Date;
}

// Account records render name, tier, health score, ARR, and renewal window
// verbatim. The donor's health-band derivation (healthy / at-risk /
// critical) is deliberately not reproduced — a health score is an
// authorized field, never re-banded, averaged, or summed into a verdict.
export function TasDashboardAdapter(props: TasDashboardAdapterProps) {
  const accounts = props.entities.filter(
    (entity) => entity.entity_type.toLowerCase() === "account"
  );
  if (props.entities.length === 0) {
    return (
      <div
        role="status"
        aria-label="Empty technical account dashboard"
        className="rounded-lg border p-4 text-sm"
      >
        No authorized account records were returned for this view.
      </div>
    );
  }
  if (accounts.length !== props.entities.length) {
    return (
      <div
        role="status"
        aria-label="Technical account dashboard unavailable"
        className="rounded-lg border p-4 text-sm"
      >
        The authorized payload did not contain only account records for this view.
      </div>
    );
  }

  return (
    <div className="space-y-4" data-authorized-record-count={accounts.length}>
      <div className="flex items-end justify-between border-b pb-3">
        <div>
          <p className="text-xs font-semibold uppercase">Technical account evidence</p>
          <p className="text-sm">
            <span className="font-mono font-semibold">{accounts.length}</span> authorized{" "}
            {accounts.length === 1 ? "account" : "accounts"}
          </p>
        </div>
      </div>

      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full min-w-160 text-left text-sm">
          <thead className="bg-muted/60">
            <tr>
              <th className="p-3">Account</th>
              <th className="p-3">Tier</th>
              <th className="p-3">Health score</th>
              <th className="p-3">ARR</th>
              <th className="p-3">Renewal (days)</th>
              <th className="p-3">Signals</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {accounts.map((entity) => {
              const tier = metadataText(entity, "tier", "segment");
              const health = metadataNumber(entity, "healthScore", "health_score");
              const renewal = metadataNumber(entity, "daysToRenewal", "days_to_renewal");
              return (
                <tr key={entity.id}>
                  <td className="p-3">
                    <button
                      type="button"
                      aria-label={`Select ${entity.name}`}
                      aria-pressed={props.selectedId === entity.id}
                      onClick={() => props.onSelect(entity.id)}
                      className="w-full text-left font-medium focus-visible:ring-2"
                    >
                      {entity.name}
                    </button>
                  </td>
                  <td className="p-3 text-xs capitalize">{tier ?? NOT_AVAILABLE}</td>
                  <td className="p-3 font-mono text-xs">
                    {health === null ? NOT_AVAILABLE : health}
                  </td>
                  <td className="p-3 font-mono text-xs">
                    {formatEntityCurrency(entity, "arr", "arr_usd")}
                  </td>
                  <td className="p-3 font-mono text-xs">
                    {renewal === null ? NOT_AVAILABLE : renewal}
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

      <ContinuityRail
        label="Technical-account continuity"
        entities={accounts}
        signals={props.signals}
        selectedId={props.selectedId}
        provenance={props.provenance}
        now={props.now}
      />
    </div>
  );
}
