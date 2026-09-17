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
  worstSeverity,
} from "./shared";

export interface CsTodayAdapterProps {
  entities: AuthorizedSpineEntity[];
  signals: AuthorizedSignal[];
  provenance: AuthorizedWorkbenchProvenance;
  selectedId: string | null;
  onSelect: (entityId: string) => void;
  now: Date;
}

const SEVERITY_SORT: Record<AuthorizedSignal["severity"], number> = {
  critical: 4,
  high: 3,
  medium: 2,
  low: 1,
};

export function CsTodayAdapter(props: CsTodayAdapterProps) {
  const accounts = props.entities.filter(
    (entity) => entity.entity_type.toLowerCase() === "account"
  );
  if (props.entities.length === 0) {
    return (
      <div role="status" aria-label="Empty CS Today" className="rounded-lg border p-4 text-sm">
        No authorized accounts were returned for this view.
      </div>
    );
  }
  if (accounts.length !== props.entities.length) {
    return (
      <div role="status" aria-label="CS Today unavailable" className="rounded-lg border p-4 text-sm">
        The authorized payload did not contain only account records for this view.
      </div>
    );
  }

  const ordered = [...accounts].sort((a, b) => {
    const wa = worstSeverity(signalsForEntity(a, props.signals));
    const wb = worstSeverity(signalsForEntity(b, props.signals));
    const ra = wa === null ? 0 : SEVERITY_SORT[wa];
    const rb = wb === null ? 0 : SEVERITY_SORT[wb];
    return rb - ra || a.name.localeCompare(b.name);
  });
  const withSignals = ordered.filter(
    (entity) => signalsForEntity(entity, props.signals).length > 0
  ).length;

  return (
    <div className="space-y-4" data-authorized-record-count={accounts.length}>
      <div className="flex items-end justify-between border-b pb-3">
        <div>
          <p className="text-xs font-semibold uppercase">Today truth</p>
          <p className="text-sm">
            <span className="font-mono font-semibold">{accounts.length}</span> authorized{" "}
            {accounts.length === 1 ? "account" : "accounts"} ·{" "}
            <span className="font-mono font-semibold">{withSignals}</span> with active signals —
            ordered by signal severity
          </p>
        </div>
      </div>

      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full min-w-[820px] text-left text-sm">
          <thead className="bg-muted/60">
            <tr>
              <th className="p-3">Account</th>
              <th className="p-3">Owner</th>
              <th className="p-3">Health</th>
              <th className="p-3">ARR</th>
              <th className="p-3">Renewal</th>
              <th className="p-3">Status</th>
              <th className="p-3">Signals</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {ordered.map((entity) => {
              const renewal = metadataDate(entity, "renewal_date", "renewalDate");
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
                  </td>
                  <td className="p-3 text-xs">
                    {metadataText(entity, "csm", "owner") ?? NOT_AVAILABLE}
                  </td>
                  <td className="p-3 font-mono">
                    {metadataNumber(entity, "health_score", "healthScore") ?? NOT_AVAILABLE}
                  </td>
                  <td className="p-3 font-mono">
                    {formatEntityCurrency(entity, "arr", "arr_amount", "mrr", "value")}
                  </td>
                  <td className="p-3 text-xs text-muted-foreground">
                    {renewal ? formatShortDate(renewal) : NOT_AVAILABLE}
                  </td>
                  <td className="p-3 text-xs capitalize">{entity.status ?? NOT_AVAILABLE}</td>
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
        label="CS Today continuity"
        entities={accounts}
        signals={props.signals}
        selectedId={props.selectedId}
        provenance={props.provenance}
        now={props.now}
      />
    </div>
  );
}
