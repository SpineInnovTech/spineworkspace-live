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
  metadataText,
  signalsForEntity,
} from "./shared";

export interface KnowledgePoliciesAdapterProps {
  entities: AuthorizedSpineEntity[];
  signals: AuthorizedSignal[];
  provenance: AuthorizedWorkbenchProvenance;
  selectedId: string | null;
  onSelect: (entityId: string) => void;
  now: Date;
}

// Policy records render verbatim — status, owner, effective date, and review
// date are independent authorized fields. No compliance or enforcement
// verdict is inferred from dates and no policy action is performed.
export function KnowledgePoliciesAdapter(props: KnowledgePoliciesAdapterProps) {
  const policies = props.entities.filter((entity) => entity.entity_type.toLowerCase() === "policy");
  if (props.entities.length === 0) {
    return (
      <div role="status" aria-label="Empty policies" className="rounded-lg border p-4 text-sm">
        No authorized policy records were returned for this view.
      </div>
    );
  }
  if (policies.length !== props.entities.length) {
    return (
      <div
        role="status"
        aria-label="Policies unavailable"
        className="rounded-lg border p-4 text-sm"
      >
        The authorized payload did not contain only policy records for this view.
      </div>
    );
  }

  const withoutStatus = policies.filter(
    (entity) => (entity.status ?? metadataText(entity, "status")) === null
  ).length;

  return (
    <div className="space-y-4" data-authorized-record-count={policies.length}>
      <div className="flex items-end justify-between border-b pb-3">
        <div>
          <p className="text-xs font-semibold uppercase">Policy evidence</p>
          <p className="text-sm">
            <span className="font-mono font-semibold">{policies.length}</span> authorized{" "}
            {policies.length === 1 ? "policy" : "policies"}
            {withoutStatus > 0 ? ` · ${withoutStatus} without a status` : ""}
          </p>
        </div>
      </div>

      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full min-w-140 text-left text-sm">
          <thead className="bg-muted/60">
            <tr>
              <th className="p-3">Policy</th>
              <th className="p-3">Status</th>
              <th className="p-3">Owner</th>
              <th className="p-3">Effective</th>
              <th className="p-3">Review</th>
              <th className="p-3">Signals</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {policies.map((entity) => {
              const effectiveDate = metadataDate(entity, "effective_date", "effective_at");
              const reviewDate = metadataDate(entity, "review_date", "next_review", "review_at");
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
                  <td className="p-3 text-xs capitalize">
                    {(entity.status ?? metadataText(entity, "status"))?.replace(/_/g, " ") ??
                      NOT_AVAILABLE}
                  </td>
                  <td className="p-3 text-xs">
                    {metadataText(entity, "owner", "author") ?? NOT_AVAILABLE}
                  </td>
                  <td className="p-3 text-xs">
                    {effectiveDate !== null ? formatShortDate(effectiveDate) : NOT_AVAILABLE}
                  </td>
                  <td className="p-3 text-xs">
                    {reviewDate !== null ? formatShortDate(reviewDate) : NOT_AVAILABLE}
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
        label="Policies continuity"
        entities={policies}
        signals={props.signals}
        selectedId={props.selectedId}
        provenance={props.provenance}
        now={props.now}
      />
    </div>
  );
}
