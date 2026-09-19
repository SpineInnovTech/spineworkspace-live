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
  metadataNumber,
  metadataText,
  signalsForEntity,
} from "./shared";

export interface ProductReleasesAdapterProps {
  entities: AuthorizedSpineEntity[];
  signals: AuthorizedSignal[];
  provenance: AuthorizedWorkbenchProvenance;
  selectedId: string | null;
  onSelect: (entityId: string) => void;
  now: Date;
}

// Release records render verbatim — version, status, release date, feature
// count, and fixes are independent authorized fields. Release readiness or
// rollout health is never derived from counts or dates.
export function ProductReleasesAdapter(props: ProductReleasesAdapterProps) {
  const releases = props.entities.filter(
    (entity) => entity.entity_type.toLowerCase() === "release"
  );
  if (props.entities.length === 0) {
    return (
      <div role="status" aria-label="Empty releases" className="rounded-lg border p-4 text-sm">
        No authorized release records were returned for this view.
      </div>
    );
  }
  if (releases.length !== props.entities.length) {
    return (
      <div
        role="status"
        aria-label="Releases unavailable"
        className="rounded-lg border p-4 text-sm"
      >
        The authorized payload did not contain only release records for this view.
      </div>
    );
  }

  const withoutStatus = releases.filter(
    (entity) => (entity.status ?? metadataText(entity, "status")) === null
  ).length;

  return (
    <div className="space-y-4" data-authorized-record-count={releases.length}>
      <div className="flex items-end justify-between border-b pb-3">
        <div>
          <p className="text-xs font-semibold uppercase">Release evidence</p>
          <p className="text-sm">
            <span className="font-mono font-semibold">{releases.length}</span> authorized{" "}
            {releases.length === 1 ? "release" : "releases"}
            {withoutStatus > 0 ? ` · ${withoutStatus} without a status` : ""}
          </p>
        </div>
      </div>

      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full min-w-140 text-left text-sm">
          <thead className="bg-muted/60">
            <tr>
              <th className="p-3">Release</th>
              <th className="p-3">Status</th>
              <th className="p-3">Release date</th>
              <th className="p-3">Features</th>
              <th className="p-3">Fixes</th>
              <th className="p-3">Signals</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {releases.map((entity) => {
              const date = metadataDate(entity, "release_date", "date", "shipped_at");
              const featureCount = metadataNumber(entity, "features_count", "feature_count");
              const fixes = metadataNumber(entity, "bugs_fixed", "fixes", "fix_count");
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
                      {metadataText(entity, "version", "release_version") ?? NOT_AVAILABLE}
                    </div>
                  </td>
                  <td className="p-3 text-xs capitalize">
                    {(entity.status ?? metadataText(entity, "status"))?.replace(/_/g, " ") ??
                      NOT_AVAILABLE}
                  </td>
                  <td className="p-3 text-xs text-muted-foreground">
                    {date !== null ? formatShortDate(date) : NOT_AVAILABLE}
                  </td>
                  <td className="p-3 font-mono text-xs">
                    {featureCount !== null ? featureCount : NOT_AVAILABLE}
                  </td>
                  <td className="p-3 font-mono text-xs">
                    {fixes !== null ? fixes : NOT_AVAILABLE}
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
        label="Releases continuity"
        entities={releases}
        signals={props.signals}
        selectedId={props.selectedId}
        provenance={props.provenance}
        now={props.now}
      />
    </div>
  );
}
