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

export interface RevOpsHealthAdapterProps {
  entities: AuthorizedSpineEntity[];
  signals: AuthorizedSignal[];
  provenance: AuthorizedWorkbenchProvenance;
  selectedId: string | null;
  onSelect: (entityId: string) => void;
  now: Date;
}

// Deal health records render verbatim — health score, risk signals, stage,
// and amount are independent authorized fields. A health score renders only
// when authorized; it is never computed from stage, age, or activity fields,
// and no at-risk verdict is inferred.
export function RevOpsHealthAdapter(props: RevOpsHealthAdapterProps) {
  const deals = props.entities.filter((entity) => entity.entity_type.toLowerCase() === "deal");
  if (props.entities.length === 0) {
    return (
      <div role="status" aria-label="Empty deal health" className="rounded-lg border p-4 text-sm">
        No authorized deal records were returned for this view.
      </div>
    );
  }
  if (deals.length !== props.entities.length) {
    return (
      <div
        role="status"
        aria-label="Deal health unavailable"
        className="rounded-lg border p-4 text-sm"
      >
        The authorized payload did not contain only deal records for this view.
      </div>
    );
  }

  const withoutScore = deals.filter(
    (entity) => metadataNumber(entity, "health_score", "healthScore", "score") === null
  ).length;

  return (
    <div className="space-y-4" data-authorized-record-count={deals.length}>
      <div className="flex items-end justify-between border-b pb-3">
        <div>
          <p className="text-xs font-semibold uppercase">Deal health truth</p>
          <p className="text-sm">
            <span className="font-mono font-semibold">{deals.length}</span> authorized{" "}
            {deals.length === 1 ? "deal" : "deals"}
            {withoutScore > 0 ? ` · ${withoutScore} without a health score` : ""}
          </p>
        </div>
      </div>

      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full min-w-180 text-left text-sm">
          <thead className="bg-muted/60">
            <tr>
              <th className="p-3">Deal</th>
              <th className="p-3">Account</th>
              <th className="p-3">Stage</th>
              <th className="p-3">Amount</th>
              <th className="p-3">Health score</th>
              <th className="p-3">Risk</th>
              <th className="p-3">Close</th>
              <th className="p-3">Signals</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {deals.map((entity) => {
              const score = metadataNumber(entity, "health_score", "healthScore", "score");
              const close = metadataDate(entity, "close_date", "closeDate", "expected_close");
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
                    {metadataText(entity, "account", "account_name", "accountName") ??
                      NOT_AVAILABLE}
                  </td>
                  <td className="p-3 text-xs capitalize">
                    {metadataText(entity, "stage", "deal_stage", "dealStage")?.replace(/_/g, " ") ??
                      NOT_AVAILABLE}
                  </td>
                  <td className="p-3 font-mono text-xs">
                    {formatEntityCurrency(entity, "amount", "value", "deal_value")}
                  </td>
                  <td className="p-3 font-mono text-xs font-semibold">
                    {score !== null ? score : NOT_AVAILABLE}
                  </td>
                  <td className="p-3 text-xs capitalize">
                    {metadataText(entity, "risk", "risk_level", "riskLevel") ?? NOT_AVAILABLE}
                  </td>
                  <td className="p-3 text-xs text-muted-foreground">
                    {close !== null ? formatShortDate(close) : NOT_AVAILABLE}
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
        label="Deal health continuity"
        entities={deals}
        signals={props.signals}
        selectedId={props.selectedId}
        provenance={props.provenance}
        now={props.now}
      />
    </div>
  );
}
