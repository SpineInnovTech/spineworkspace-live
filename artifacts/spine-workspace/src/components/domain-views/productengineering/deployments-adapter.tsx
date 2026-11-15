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

export interface DeploymentsAdapterProps {
  entities: AuthorizedSpineEntity[];
  signals: AuthorizedSignal[];
  provenance: AuthorizedWorkbenchProvenance;
  selectedId: string | null;
  onSelect: (entityId: string) => void;
  now: Date;
}

// Deployment records render verbatim — version, environment, status, and
// deployed-at are independent authorized fields. Status renders as
// authorized, never re-derived from timestamps, and no release-frequency or
// reliability verdict is inferred from partial records.
export function DeploymentsAdapter(props: DeploymentsAdapterProps) {
  const records = props.entities.filter(
    (entity) => entity.entity_type.toLowerCase() === "deployment"
  );
  if (props.entities.length === 0) {
    return (
      <div role="status" aria-label="Empty deployments" className="rounded-lg border p-4 text-sm">
        No authorized deployment records were returned for this view.
      </div>
    );
  }
  if (records.length !== props.entities.length) {
    return (
      <div
        role="status"
        aria-label="Deployments unavailable"
        className="rounded-lg border p-4 text-sm"
      >
        The authorized payload did not contain only deployment records for this view.
      </div>
    );
  }

  const withoutStatus = records.filter(
    (entity) => (entity.status ?? metadataText(entity, "status")) === null
  ).length;
  const withoutEnv = records.filter(
    (entity) => metadataText(entity, "environment", "env", "target") === null
  ).length;

  return (
    <div className="space-y-4" data-authorized-record-count={records.length}>
      <div className="flex items-end justify-between border-b pb-3">
        <div>
          <p className="text-xs font-semibold uppercase">Deployment truth</p>
          <p className="text-sm">
            <span className="font-mono font-semibold">{records.length}</span> authorized{" "}
            {records.length === 1 ? "deployment" : "deployments"}
            {withoutStatus > 0 ? ` · ${withoutStatus} without a status` : ""}
            {withoutEnv > 0 ? ` · ${withoutEnv} without an environment` : ""}
          </p>
        </div>
      </div>

      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full min-w-160 text-left text-sm">
          <thead className="bg-muted/60">
            <tr>
              <th className="p-3">Deployment</th>
              <th className="p-3">Version</th>
              <th className="p-3">Environment</th>
              <th className="p-3">Status</th>
              <th className="p-3">Deployed</th>
              <th className="p-3">Signals</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {records.map((entity) => {
              const deployedAt = metadataDate(
                entity,
                "deployed_at",
                "deployedAt",
                "date",
                "released_at"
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
                  <td className="p-3 font-mono text-xs">
                    {metadataText(entity, "version", "release_version", "tag") ?? NOT_AVAILABLE}
                  </td>
                  <td className="p-3 text-xs capitalize">
                    {metadataText(entity, "environment", "env", "target") ?? NOT_AVAILABLE}
                  </td>
                  <td className="p-3 text-xs capitalize">
                    {(entity.status ?? metadataText(entity, "status"))?.replace(/-/g, " ") ??
                      NOT_AVAILABLE}
                  </td>
                  <td className="p-3 text-xs text-muted-foreground">
                    {deployedAt !== null ? formatShortDate(deployedAt) : NOT_AVAILABLE}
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
        label="Deployments continuity"
        entities={records}
        signals={props.signals}
        selectedId={props.selectedId}
        provenance={props.provenance}
        now={props.now}
      />
    </div>
  );
}
