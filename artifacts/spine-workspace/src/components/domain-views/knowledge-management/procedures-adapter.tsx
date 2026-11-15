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

export interface KnowledgeProceduresAdapterProps {
  entities: AuthorizedSpineEntity[];
  signals: AuthorizedSignal[];
  provenance: AuthorizedWorkbenchProvenance;
  selectedId: string | null;
  onSelect: (entityId: string) => void;
  now: Date;
}

// Procedure records render verbatim — category, status, owner, and step
// counts are independent authorized fields. Step completion is rendered only
// when authorized and no readiness verdict is inferred from it.
export function KnowledgeProceduresAdapter(props: KnowledgeProceduresAdapterProps) {
  const procedures = props.entities.filter(
    (entity) => entity.entity_type.toLowerCase() === "procedure"
  );
  if (props.entities.length === 0) {
    return (
      <div role="status" aria-label="Empty procedures" className="rounded-lg border p-4 text-sm">
        No authorized procedure records were returned for this view.
      </div>
    );
  }
  if (procedures.length !== props.entities.length) {
    return (
      <div
        role="status"
        aria-label="Procedures unavailable"
        className="rounded-lg border p-4 text-sm"
      >
        The authorized payload did not contain only procedure records for this view.
      </div>
    );
  }

  const withoutStatus = procedures.filter(
    (entity) => (entity.status ?? metadataText(entity, "status")) === null
  ).length;

  return (
    <div className="space-y-4" data-authorized-record-count={procedures.length}>
      <div className="flex items-end justify-between border-b pb-3">
        <div>
          <p className="text-xs font-semibold uppercase">Procedure evidence</p>
          <p className="text-sm">
            <span className="font-mono font-semibold">{procedures.length}</span> authorized{" "}
            {procedures.length === 1 ? "procedure" : "procedures"}
            {withoutStatus > 0 ? ` · ${withoutStatus} without a status` : ""}
          </p>
        </div>
      </div>

      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full min-w-140 text-left text-sm">
          <thead className="bg-muted/60">
            <tr>
              <th className="p-3">Procedure</th>
              <th className="p-3">Category</th>
              <th className="p-3">Status</th>
              <th className="p-3">Owner</th>
              <th className="p-3">Steps</th>
              <th className="p-3">Signals</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {procedures.map((entity) => {
              const stepsTotal = metadataNumber(entity, "steps_total", "step_count");
              const stepsCompleted = metadataNumber(entity, "steps_completed");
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
                    {metadataText(entity, "category", "department")?.replace(/_/g, " ") ??
                      NOT_AVAILABLE}
                  </td>
                  <td className="p-3 text-xs capitalize">
                    {(entity.status ?? metadataText(entity, "status"))?.replace(/_/g, " ") ??
                      NOT_AVAILABLE}
                  </td>
                  <td className="p-3 text-xs">
                    {metadataText(entity, "owner", "author") ?? NOT_AVAILABLE}
                  </td>
                  <td className="p-3 font-mono text-xs">
                    {stepsCompleted !== null && stepsTotal !== null
                      ? `${stepsCompleted}/${stepsTotal}`
                      : stepsTotal !== null
                        ? stepsTotal.toLocaleString()
                        : NOT_AVAILABLE}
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
        label="Procedures continuity"
        entities={procedures}
        signals={props.signals}
        selectedId={props.selectedId}
        provenance={props.provenance}
        now={props.now}
      />
    </div>
  );
}
