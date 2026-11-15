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

export interface LegalRegulatoryAdapterProps {
  entities: AuthorizedSpineEntity[];
  signals: AuthorizedSignal[];
  provenance: AuthorizedWorkbenchProvenance;
  selectedId: string | null;
  onSelect: (entityId: string) => void;
  now: Date;
}

// Regulation records render verbatim — name, jurisdiction, deadline, and
// status are independent authorized fields. Deadline proximity is never
// turned into urgency and no regulatory posture is inferred.
export function LegalRegulatoryAdapter(props: LegalRegulatoryAdapterProps) {
  const regulations = props.entities.filter(
    (entity) => entity.entity_type.toLowerCase() === "regulation"
  );
  if (props.entities.length === 0) {
    return (
      <div
        role="status"
        aria-label="Empty regulatory records"
        className="rounded-lg border p-4 text-sm"
      >
        No authorized regulation records were returned for this view.
      </div>
    );
  }
  if (regulations.length !== props.entities.length) {
    return (
      <div
        role="status"
        aria-label="Regulatory records unavailable"
        className="rounded-lg border p-4 text-sm"
      >
        The authorized payload did not contain only regulation records for this view.
      </div>
    );
  }

  const withoutDeadline = regulations.filter(
    (entity) => metadataDate(entity, "compliance_deadline", "deadline", "effective_date") === null
  ).length;

  return (
    <div className="space-y-4" data-authorized-record-count={regulations.length}>
      <div className="flex items-end justify-between border-b pb-3">
        <div>
          <p className="text-xs font-semibold uppercase">Regulatory evidence</p>
          <p className="text-sm">
            <span className="font-mono font-semibold">{regulations.length}</span> authorized{" "}
            {regulations.length === 1 ? "regulation" : "regulations"}
            {withoutDeadline > 0 ? ` · ${withoutDeadline} without a deadline` : ""}
          </p>
        </div>
      </div>

      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full min-w-140 text-left text-sm">
          <thead className="bg-muted/60">
            <tr>
              <th className="p-3">Regulation</th>
              <th className="p-3">Jurisdiction</th>
              <th className="p-3">Deadline</th>
              <th className="p-3">Status</th>
              <th className="p-3">Signals</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {regulations.map((entity) => {
              const deadline = metadataDate(
                entity,
                "compliance_deadline",
                "deadline",
                "effective_date"
              );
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
                    {metadataText(entity, "jurisdiction", "region", "authority") ?? NOT_AVAILABLE}
                  </td>
                  <td className="p-3 text-xs text-muted-foreground">
                    {deadline !== null ? formatShortDate(deadline) : NOT_AVAILABLE}
                  </td>
                  <td className="p-3 text-xs capitalize">
                    {metadataText(entity, "status", "compliance_status")?.replace(/_/g, " ") ??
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
        label="Regulatory continuity"
        entities={regulations}
        signals={props.signals}
        selectedId={props.selectedId}
        provenance={props.provenance}
        now={props.now}
      />
    </div>
  );
}
