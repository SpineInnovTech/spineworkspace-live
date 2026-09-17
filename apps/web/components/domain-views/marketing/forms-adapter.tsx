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
  metadataCount,
  metadataDate,
  metadataNumber,
  metadataText,
  signalsForEntity,
} from "./shared";

export interface FormsAdapterProps {
  entities: AuthorizedSpineEntity[];
  signals: AuthorizedSignal[];
  provenance: AuthorizedWorkbenchProvenance;
  selectedId: string | null;
  onSelect: (entityId: string) => void;
  now: Date;
}

// Form records render verbatim — views, submissions, conversion rate, and
// last-submission are independent authorized fields. Conversion is never
// recomputed from views ÷ submissions, and missing rates disclose.
export function FormsAdapter(props: FormsAdapterProps) {
  const forms = props.entities.filter(
    (entity) => entity.entity_type.toLowerCase() === "form"
  );
  if (props.entities.length === 0) {
    return (
      <div role="status" aria-label="Empty forms" className="rounded-lg border p-4 text-sm">
        No authorized forms were returned for this view.
      </div>
    );
  }
  if (forms.length !== props.entities.length) {
    return (
      <div role="status" aria-label="Forms unavailable" className="rounded-lg border p-4 text-sm">
        The authorized payload did not contain only form records for this view.
      </div>
    );
  }

  const noRate = forms.filter(
    (entity) =>
      metadataNumber(entity, "conversion_rate", "conversionRate") === null
  ).length;
  const noCrm = forms.filter(
    (entity) => metadataText(entity, "crm_connected", "crmConnected") === null
  ).length;

  return (
    <div className="space-y-4" data-authorized-record-count={forms.length}>
      <div className="flex items-end justify-between border-b pb-3">
        <div>
          <p className="text-xs font-semibold uppercase">Form truth</p>
          <p className="text-sm">
            <span className="font-mono font-semibold">{forms.length}</span> authorized{" "}
            {forms.length === 1 ? "form" : "forms"}
            {noRate > 0 ? ` · ${noRate} without a conversion rate` : ""}
            {noCrm > 0 ? ` · ${noCrm} without CRM linkage` : ""}
          </p>
        </div>
      </div>

      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full min-w-205 text-left text-sm">
          <thead className="bg-muted/60">
            <tr>
              <th className="p-3">Form</th>
              <th className="p-3">Type</th>
              <th className="p-3">Status</th>
              <th className="p-3">Views</th>
              <th className="p-3">Submissions</th>
              <th className="p-3">Conversion</th>
              <th className="p-3">Last submission</th>
              <th className="p-3">CRM</th>
              <th className="p-3">Signals</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {forms.map((entity) => {
              const views = metadataNumber(entity, "views", "view_count");
              const submissions = metadataNumber(entity, "submissions", "submission_count");
              const rate = metadataNumber(entity, "conversion_rate", "conversionRate");
              const lastSubmission = metadataDate(
                entity,
                "last_submission",
                "lastSubmission"
              );
              const fields = metadataCount(entity, "fields", "field_count");
              const crm = metadataText(entity, "crm_connected", "crmConnected");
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
                      {fields !== null ? `${fields} fields` : NOT_AVAILABLE}
                    </div>
                  </td>
                  <td className="p-3 text-xs">{metadataText(entity, "type") ?? NOT_AVAILABLE}</td>
                  <td className="p-3 text-xs capitalize">
                    {(entity.status ?? metadataText(entity, "status")) ?? NOT_AVAILABLE}
                  </td>
                  <td className="p-3 font-mono text-xs">
                    {views !== null ? views.toLocaleString() : NOT_AVAILABLE}
                  </td>
                  <td className="p-3 font-mono text-xs">
                    {submissions !== null ? submissions.toLocaleString() : NOT_AVAILABLE}
                  </td>
                  <td className="p-3 font-mono text-xs">
                    {rate !== null ? `${rate}%` : NOT_AVAILABLE}
                  </td>
                  <td className="p-3 text-xs text-muted-foreground">
                    {lastSubmission !== null ? formatShortDate(lastSubmission) : NOT_AVAILABLE}
                  </td>
                  <td className="p-3 text-xs capitalize">{crm ?? NOT_AVAILABLE}</td>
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
        entities={forms}
        signals={props.signals}
        selectedId={props.selectedId}
        provenance={props.provenance}
        now={props.now}
      />
    </div>
  );
}
