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
  metadataNumber,
  metadataText,
  signalsForEntity,
} from "./shared";

export interface CampaignsFormsAdapterProps {
  entities: AuthorizedSpineEntity[];
  signals: AuthorizedSignal[];
  provenance: AuthorizedWorkbenchProvenance;
  selectedId: string | null;
  onSelect: (entityId: string) => void;
  now: Date;
}

// Form records render verbatim — type, status, submissions, and conversion
// rate are independent authorized fields. Conversion rate is never
// recomputed from submissions and no form-effectiveness verdict is inferred.
export function CampaignsFormsAdapter(props: CampaignsFormsAdapterProps) {
  const records = props.entities.filter(
    (entity) => entity.entity_type.toLowerCase() === "form"
  );
  if (props.entities.length === 0) {
    return (
      <div role="status" aria-label="Empty forms" className="rounded-lg border p-4 text-sm">
        No authorized form records were returned for this view.
      </div>
    );
  }
  if (records.length !== props.entities.length) {
    return (
      <div role="status" aria-label="Forms unavailable" className="rounded-lg border p-4 text-sm">
        The authorized payload did not contain only form records for this view.
      </div>
    );
  }

  const withoutStatus = records.filter(
    (entity) => (entity.status ?? metadataText(entity, "status")) === null
  ).length;

  return (
    <div className="space-y-4" data-authorized-record-count={records.length}>
      <div className="flex items-end justify-between border-b pb-3">
        <div>
          <p className="text-xs font-semibold uppercase">Form evidence</p>
          <p className="text-sm">
            <span className="font-mono font-semibold">{records.length}</span> authorized{" "}
            {records.length === 1 ? "form" : "forms"}
            {withoutStatus > 0 ? ` · ${withoutStatus} without a status` : ""}
          </p>
        </div>
      </div>

      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full min-w-140 text-left text-sm">
          <thead className="bg-muted/60">
            <tr>
              <th className="p-3">Form</th>
              <th className="p-3">Type</th>
              <th className="p-3">Status</th>
              <th className="p-3">Submissions</th>
              <th className="p-3">Conversion</th>
              <th className="p-3">Signals</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {records.map((entity) => {
              const submissions = metadataNumber(entity, "submissions", "submission_count");
              const conversion = metadataNumber(entity, "conversion_rate", "conversion");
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
                    {metadataText(entity, "type", "form_type")?.replace(/_/g, " ") ??
                      NOT_AVAILABLE}
                  </td>
                  <td className="p-3 text-xs capitalize">
                    {(entity.status ?? metadataText(entity, "status"))?.replace(/_/g, " ") ??
                      NOT_AVAILABLE}
                  </td>
                  <td className="p-3 font-mono text-xs">
                    {submissions !== null ? submissions.toLocaleString() : NOT_AVAILABLE}
                  </td>
                  <td className="p-3 font-mono text-xs">
                    {conversion !== null ? `${conversion}%` : NOT_AVAILABLE}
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
        label="Forms continuity"
        entities={records}
        signals={props.signals}
        selectedId={props.selectedId}
        provenance={props.provenance}
        now={props.now}
      />
    </div>
  );
}
