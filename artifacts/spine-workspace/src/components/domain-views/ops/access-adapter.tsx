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

export interface OpsAccessAdapterProps {
  entities: AuthorizedSpineEntity[];
  signals: AuthorizedSignal[];
  provenance: AuthorizedWorkbenchProvenance;
  selectedId: string | null;
  onSelect: (entityId: string) => void;
  now: Date;
}

// Access-grant records render verbatim — role, scope, grantee, and granted
// date are independent authorized fields. No grant is approved, revoked, or
// flagged as excessive by this surface.
export function OpsAccessAdapter(props: OpsAccessAdapterProps) {
  const grants = props.entities.filter(
    (entity) => entity.entity_type.toLowerCase() === "access_grant"
  );
  if (props.entities.length === 0) {
    return (
      <div role="status" aria-label="Empty access grants" className="rounded-lg border p-4 text-sm">
        No authorized access grant records were returned for this view.
      </div>
    );
  }
  if (grants.length !== props.entities.length) {
    return (
      <div
        role="status"
        aria-label="Access grants unavailable"
        className="rounded-lg border p-4 text-sm"
      >
        The authorized payload did not contain only access grant records for this view.
      </div>
    );
  }

  const withoutRole = grants.filter(
    (entity) => metadataText(entity, "role", "permission_level") === null
  ).length;

  return (
    <div className="space-y-4" data-authorized-record-count={grants.length}>
      <div className="flex items-end justify-between border-b pb-3">
        <div>
          <p className="text-xs font-semibold uppercase">Access grant evidence</p>
          <p className="text-sm">
            <span className="font-mono font-semibold">{grants.length}</span> authorized{" "}
            {grants.length === 1 ? "grant" : "grants"}
            {withoutRole > 0 ? ` · ${withoutRole} without a role` : ""}
          </p>
        </div>
      </div>

      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full min-w-140 text-left text-sm">
          <thead className="bg-muted/60">
            <tr>
              <th className="p-3">Grant</th>
              <th className="p-3">Grantee</th>
              <th className="p-3">Role</th>
              <th className="p-3">Scope</th>
              <th className="p-3">Granted</th>
              <th className="p-3">Signals</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {grants.map((entity) => {
              const grantedAt = metadataDate(entity, "granted_at", "created_at");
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
                    {metadataText(entity, "grantee", "user", "principal") ?? NOT_AVAILABLE}
                  </td>
                  <td className="p-3 text-xs capitalize">
                    {metadataText(entity, "role", "permission_level")?.replace(/_/g, " ") ??
                      NOT_AVAILABLE}
                  </td>
                  <td className="p-3 text-xs">
                    {metadataText(entity, "scope", "resource") ?? NOT_AVAILABLE}
                  </td>
                  <td className="p-3 text-xs">
                    {grantedAt !== null ? formatShortDate(grantedAt) : NOT_AVAILABLE}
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
        label="Access grants continuity"
        entities={grants}
        signals={props.signals}
        selectedId={props.selectedId}
        provenance={props.provenance}
        now={props.now}
      />
    </div>
  );
}
