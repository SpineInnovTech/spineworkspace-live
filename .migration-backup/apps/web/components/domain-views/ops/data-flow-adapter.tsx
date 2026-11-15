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
  metadataText,
  signalsForEntity,
} from "./shared";

export interface OpsDataFlowAdapterProps {
  entities: AuthorizedSpineEntity[];
  signals: AuthorizedSignal[];
  provenance: AuthorizedWorkbenchProvenance;
  selectedId: string | null;
  onSelect: (entityId: string) => void;
  now: Date;
}

// Data-flow records render as an evidence canvas — source, target, and status
// are independent authorized fields. No topology is inferred, no flow is
// simulated, and no throughput verdict is computed by this surface.
export function OpsDataFlowAdapter(props: OpsDataFlowAdapterProps) {
  const flows = props.entities.filter((entity) => entity.entity_type.toLowerCase() === "data_flow");
  if (props.entities.length === 0) {
    return (
      <div role="status" aria-label="Empty data flow" className="rounded-lg border p-4 text-sm">
        No authorized data flow records were returned for this view.
      </div>
    );
  }
  if (flows.length !== props.entities.length) {
    return (
      <div
        role="status"
        aria-label="Data flow unavailable"
        className="rounded-lg border p-4 text-sm"
      >
        The authorized payload did not contain only data flow records for this view.
      </div>
    );
  }

  const withoutStatus = flows.filter(
    (entity) => (entity.status ?? metadataText(entity, "status")) === null
  ).length;

  return (
    <div className="space-y-4" data-authorized-record-count={flows.length}>
      <div className="flex items-end justify-between border-b pb-3">
        <div>
          <p className="text-xs font-semibold uppercase">Data flow evidence</p>
          <p className="text-sm">
            <span className="font-mono font-semibold">{flows.length}</span> authorized{" "}
            {flows.length === 1 ? "flow" : "flows"}
            {withoutStatus > 0 ? ` · ${withoutStatus} without a status` : ""}
          </p>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {flows.map((entity) => {
          const source = metadataText(entity, "source", "source_system");
          const target = metadataText(entity, "target", "target_system");
          const status = entity.status ?? metadataText(entity, "status");
          return (
            <article key={entity.id} className="rounded-lg border p-3">
              <button
                type="button"
                aria-label={`Select ${entity.name}`}
                aria-pressed={props.selectedId === entity.id}
                className="w-full text-left font-medium focus-visible:ring-2"
                onClick={() => props.onSelect(entity.id)}
              >
                {entity.name}
              </button>
              <p className="mt-1 text-xs">
                {source ?? NOT_AVAILABLE} → {target ?? NOT_AVAILABLE}
              </p>
              <p className="mt-1 text-xs capitalize">
                {status?.replace(/_/g, " ") ?? NOT_AVAILABLE}
              </p>
              <SignalPill signals={signalsForEntity(entity, props.signals)} />
            </article>
          );
        })}
      </div>

      <ContinuityRail
        label="Data flow continuity"
        entities={flows}
        signals={props.signals}
        selectedId={props.selectedId}
        provenance={props.provenance}
        now={props.now}
      />
    </div>
  );
}
