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

export interface OpsAuditsAdapterProps {
  entities: AuthorizedSpineEntity[];
  signals: AuthorizedSignal[];
  provenance: AuthorizedWorkbenchProvenance;
  selectedId: string | null;
  onSelect: (entityId: string) => void;
  now: Date;
}

// Audit records render verbatim — type, scope, auditor, and date are
// independent authorized fields. No audit-readiness or findings verdict is
// inferred by this surface.
export function OpsAuditsAdapter(props: OpsAuditsAdapterProps) {
  const audits = props.entities.filter((entity) => entity.entity_type.toLowerCase() === "audit");
  if (props.entities.length === 0) {
    return (
      <div role="status" aria-label="Empty audits" className="rounded-lg border p-4 text-sm">
        No authorized audit records were returned for this view.
      </div>
    );
  }
  if (audits.length !== props.entities.length) {
    return (
      <div role="status" aria-label="Audits unavailable" className="rounded-lg border p-4 text-sm">
        The authorized payload did not contain only audit records for this view.
      </div>
    );
  }

  const withoutStatus = audits.filter(
    (entity) => (entity.status ?? metadataText(entity, "status")) === null
  ).length;

  return (
    <div className="space-y-4" data-authorized-record-count={audits.length}>
      <div className="flex items-end justify-between border-b pb-3">
        <div>
          <p className="text-xs font-semibold uppercase">Audit evidence</p>
          <p className="text-sm">
            <span className="font-mono font-semibold">{audits.length}</span> authorized{" "}
            {audits.length === 1 ? "audit" : "audits"}
            {withoutStatus > 0 ? ` · ${withoutStatus} without a status` : ""}
          </p>
        </div>
      </div>

      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full min-w-140 text-left text-sm">
          <thead className="bg-muted/60">
            <tr>
              <th className="p-3">Audit</th>
              <th className="p-3">Type</th>
              <th className="p-3">Auditor</th>
              <th className="p-3">Status</th>
              <th className="p-3">Date</th>
              <th className="p-3">Signals</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {audits.map((entity) => {
              const auditDate = metadataDate(entity, "audit_date", "conducted_at", "date");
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
                    {metadataText(entity, "type", "audit_type")?.replace(/_/g, " ") ??
                      NOT_AVAILABLE}
                  </td>
                  <td className="p-3 text-xs">
                    {metadataText(entity, "auditor", "firm") ?? NOT_AVAILABLE}
                  </td>
                  <td className="p-3 text-xs capitalize">
                    {(entity.status ?? metadataText(entity, "status"))?.replace(/_/g, " ") ??
                      NOT_AVAILABLE}
                  </td>
                  <td className="p-3 text-xs">
                    {auditDate !== null ? formatShortDate(auditDate) : NOT_AVAILABLE}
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
        label="Audits continuity"
        entities={audits}
        signals={props.signals}
        selectedId={props.selectedId}
        provenance={props.provenance}
        now={props.now}
      />
    </div>
  );
}
