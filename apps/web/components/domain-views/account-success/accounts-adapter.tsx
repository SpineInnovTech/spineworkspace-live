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

export interface AccountsAdapterProps {
  entities: AuthorizedSpineEntity[];
  signals: AuthorizedSignal[];
  provenance: AuthorizedWorkbenchProvenance;
  selectedId: string | null;
  onSelect: (entityId: string) => void;
  now: Date;
}

export function AccountsAdapter(props: AccountsAdapterProps) {
  const accounts = props.entities.filter(
    (entity) => entity.entity_type.toLowerCase() === "account"
  );
  if (props.entities.length === 0) {
    return (
      <div role="status" aria-label="Empty accounts" className="rounded-lg border p-4 text-sm">
        No authorized accounts were returned for this view.
      </div>
    );
  }
  if (accounts.length !== props.entities.length) {
    return (
      <div role="status" aria-label="Accounts unavailable" className="rounded-lg border p-4 text-sm">
        The authorized payload did not contain only account records for this view.
      </div>
    );
  }

  const ordered = [...accounts].sort((a, b) => a.name.localeCompare(b.name));
  const unscored = accounts.filter(
    (entity) => metadataNumber(entity, "health_score", "healthScore") === null
  ).length;
  const undated = accounts.filter(
    (entity) =>
      metadataDate(entity, "renewal_date", "renewalDate", "renewal") === null
  ).length;

  return (
    <div className="space-y-4" data-authorized-record-count={accounts.length}>
      <div className="flex items-end justify-between border-b pb-3">
        <div>
          <p className="text-xs font-semibold uppercase">Portfolio truth</p>
          <p className="text-sm">
            <span className="font-mono font-semibold">{accounts.length}</span> authorized{" "}
            {accounts.length === 1 ? "account" : "accounts"}
            {unscored > 0 && ` · ${unscored} without a score`}
            {undated > 0 && ` · ${undated} without a renewal date`}
          </p>
        </div>
      </div>

      <table className="w-full text-sm">
        <thead>
          <tr className="border-b text-left text-xs text-muted-foreground">
            <th className="pb-2 font-medium">Account</th>
            <th className="pb-2 font-medium">Tier</th>
            <th className="pb-2 font-medium">Industry</th>
            <th className="pb-2 font-medium">Health</th>
            <th className="pb-2 font-medium">ARR</th>
            <th className="pb-2 font-medium">CSM</th>
            <th className="pb-2 font-medium">Renewal</th>
            <th className="pb-2 font-medium">Signals</th>
          </tr>
        </thead>
        <tbody>
          {ordered.map((entity) => {
            const score = metadataNumber(entity, "health_score", "healthScore");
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
                <td className="py-2 pr-2">
                  {metadataText(entity, "tier", "segment", "plan") ?? NOT_AVAILABLE}
                </td>
                <td className="py-2 pr-2">
                  {metadataText(entity, "industry", "industry_vertical", "industryVertical") ??
                    NOT_AVAILABLE}
                </td>
                <td className="py-2 pr-2 font-mono">{score ?? NOT_AVAILABLE}</td>
                <td className="py-2 pr-2">
                  {formatEntityCurrency(entity, "arr", "arr_amount", "mrr", "value") ??
                    NOT_AVAILABLE}
                </td>
                <td className="py-2 pr-2">
                  {metadataText(
                    entity,
                    "csm",
                    "customer_success_manager",
                    "customerSuccessManager",
                    "owner"
                  ) ?? NOT_AVAILABLE}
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

      <ContinuityRail
        label="Accounts continuity"
        entities={accounts}
        signals={props.signals}
        selectedId={props.selectedId}
        provenance={props.provenance}
        now={props.now}
      />
    </div>
  );
}
