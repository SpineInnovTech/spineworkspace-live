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

export interface ComplianceAdapterProps {
  entities: AuthorizedSpineEntity[];
  signals: AuthorizedSignal[];
  provenance: AuthorizedWorkbenchProvenance;
  selectedId: string | null;
  onSelect: (entityId: string) => void;
  now: Date;
}

// Compliance records render verbatim — framework, control, status, owner,
// review date, and evidence reference are independent authorized fields.
// Status renders as authorized, never re-derived from review recency, and
// no audit-readiness verdict is inferred.
export function ComplianceAdapter(props: ComplianceAdapterProps) {
  const records = props.entities.filter(
    (entity) => entity.entity_type.toLowerCase() === "compliance_record"
  );
  if (props.entities.length === 0) {
    return (
      <div
        role="status"
        aria-label="Empty compliance records"
        className="rounded-lg border p-4 text-sm"
      >
        No authorized compliance records were returned for this view.
      </div>
    );
  }
  if (records.length !== props.entities.length) {
    return (
      <div
        role="status"
        aria-label="Compliance records unavailable"
        className="rounded-lg border p-4 text-sm"
      >
        The authorized payload did not contain only compliance records for this view.
      </div>
    );
  }

  const withoutFramework = records.filter(
    (entity) => metadataText(entity, "framework", "regulation", "standard") === null
  ).length;
  const withoutStatus = records.filter(
    (entity) => (entity.status ?? metadataText(entity, "status")) === null
  ).length;

  return (
    <div className="space-y-4" data-authorized-record-count={records.length}>
      <div className="flex items-end justify-between border-b pb-3">
        <div>
          <p className="text-xs font-semibold uppercase">Compliance truth</p>
          <p className="text-sm">
            <span className="font-mono font-semibold">{records.length}</span> authorized{" "}
            {records.length === 1 ? "record" : "records"}
            {withoutFramework > 0 ? ` · ${withoutFramework} without a framework` : ""}
            {withoutStatus > 0 ? ` · ${withoutStatus} without a status` : ""}
          </p>
        </div>
      </div>

      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full min-w-180 text-left text-sm">
          <thead className="bg-muted/60">
            <tr>
              <th className="p-3">Control</th>
              <th className="p-3">Framework</th>
              <th className="p-3">Status</th>
              <th className="p-3">Owner</th>
              <th className="p-3">Reviewed</th>
              <th className="p-3">Due</th>
              <th className="p-3">Evidence</th>
              <th className="p-3">Signals</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {records.map((entity) => {
              const reviewed = metadataDate(entity, "reviewed_at", "reviewedAt", "last_review");
              const due = metadataDate(entity, "due_date", "dueDate", "review_due");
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
                      {metadataText(entity, "control_id", "controlId") ?? NOT_AVAILABLE}
                    </div>
                  </td>
                  <td className="p-3 text-xs capitalize">
                    {metadataText(entity, "framework", "regulation", "standard") ?? NOT_AVAILABLE}
                  </td>
                  <td className="p-3 text-xs capitalize">
                    {entity.status ?? metadataText(entity, "status") ?? NOT_AVAILABLE}
                  </td>
                  <td className="p-3 text-xs">
                    {metadataText(entity, "owner", "owner_name", "assignee") ?? NOT_AVAILABLE}
                  </td>
                  <td className="p-3 text-xs text-muted-foreground">
                    {reviewed !== null ? formatShortDate(reviewed) : NOT_AVAILABLE}
                  </td>
                  <td className="p-3 text-xs text-muted-foreground">
                    {due !== null ? formatShortDate(due) : NOT_AVAILABLE}
                  </td>
                  <td className="p-3 font-mono text-xs">
                    {metadataText(entity, "evidence_ref", "evidenceRef", "evidence") ??
                      NOT_AVAILABLE}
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
        label="Compliance continuity"
        entities={records}
        signals={props.signals}
        selectedId={props.selectedId}
        provenance={props.provenance}
        now={props.now}
      />
    </div>
  );
}
