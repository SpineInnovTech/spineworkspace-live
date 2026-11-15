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

export interface ProductDashboardAdapterProps {
  entities: AuthorizedSpineEntity[];
  signals: AuthorizedSignal[];
  provenance: AuthorizedWorkbenchProvenance;
  selectedId: string | null;
  onSelect: (entityId: string) => void;
  now: Date;
}

// Feature records render verbatim — status, progress, owner, and team are
// independent authorized fields. Progress renders only when authorized and
// never becomes a delivery-confidence or health verdict.
export function ProductDashboardAdapter(props: ProductDashboardAdapterProps) {
  const features = props.entities.filter(
    (entity) => entity.entity_type.toLowerCase() === "feature"
  );
  if (props.entities.length === 0) {
    return (
      <div
        role="status"
        aria-label="Empty product dashboard"
        className="rounded-lg border p-4 text-sm"
      >
        No authorized feature records were returned for this view.
      </div>
    );
  }
  if (features.length !== props.entities.length) {
    return (
      <div
        role="status"
        aria-label="Product dashboard unavailable"
        className="rounded-lg border p-4 text-sm"
      >
        The authorized payload did not contain only feature records for this view.
      </div>
    );
  }

  const withoutOwner = features.filter(
    (entity) => metadataText(entity, "owner", "owner_name", "team") === null
  ).length;

  return (
    <div className="space-y-4" data-authorized-record-count={features.length}>
      <div className="flex items-end justify-between border-b pb-3">
        <div>
          <p className="text-xs font-semibold uppercase">Product truth</p>
          <p className="text-sm">
            <span className="font-mono font-semibold">{features.length}</span> authorized{" "}
            {features.length === 1 ? "feature" : "features"}
            {withoutOwner > 0 ? ` · ${withoutOwner} without an owner` : ""}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
        {features.map((entity) => {
          const progress = metadataNumber(entity, "progress", "progress_percent");
          return (
            <article key={entity.id} className="rounded-lg border p-4">
              <button
                type="button"
                aria-label={`Select ${entity.name}`}
                aria-pressed={props.selectedId === entity.id}
                className="w-full text-left font-medium focus-visible:ring-2"
                onClick={() => props.onSelect(entity.id)}
              >
                {entity.name}
              </button>
              <div className="mt-1 text-xs text-muted-foreground">
                {(entity.status ?? metadataText(entity, "status"))?.replace(/_/g, " ") ??
                  NOT_AVAILABLE}
                {" · "}
                {metadataText(entity, "owner", "owner_name", "team") ?? NOT_AVAILABLE}
              </div>
              <div className="mt-2 flex items-center justify-between text-xs">
                <span className="font-mono">
                  {progress !== null ? `${progress}%` : NOT_AVAILABLE}
                </span>
                <SignalPill signals={signalsForEntity(entity, props.signals)} />
              </div>
            </article>
          );
        })}
      </div>

      <ContinuityRail
        label="Product continuity"
        entities={features}
        signals={props.signals}
        selectedId={props.selectedId}
        provenance={props.provenance}
        now={props.now}
      />
    </div>
  );
}
