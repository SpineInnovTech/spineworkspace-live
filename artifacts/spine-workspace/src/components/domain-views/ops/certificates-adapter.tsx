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

export interface OpsCertificatesAdapterProps {
  entities: AuthorizedSpineEntity[];
  signals: AuthorizedSignal[];
  provenance: AuthorizedWorkbenchProvenance;
  selectedId: string | null;
  onSelect: (entityId: string) => void;
  now: Date;
}

// Certificate records render verbatim — issuer, status, and expiry date are
// independent authorized fields. Expiry is disclosed, never turned into a
// countdown verdict, and no renewal action is performed by this surface.
export function OpsCertificatesAdapter(props: OpsCertificatesAdapterProps) {
  const certificates = props.entities.filter(
    (entity) => entity.entity_type.toLowerCase() === "certificate"
  );
  if (props.entities.length === 0) {
    return (
      <div role="status" aria-label="Empty certificates" className="rounded-lg border p-4 text-sm">
        No authorized certificate records were returned for this view.
      </div>
    );
  }
  if (certificates.length !== props.entities.length) {
    return (
      <div
        role="status"
        aria-label="Certificates unavailable"
        className="rounded-lg border p-4 text-sm"
      >
        The authorized payload did not contain only certificate records for this view.
      </div>
    );
  }

  const withoutStatus = certificates.filter(
    (entity) => (entity.status ?? metadataText(entity, "status")) === null
  ).length;

  return (
    <div className="space-y-4" data-authorized-record-count={certificates.length}>
      <div className="flex items-end justify-between border-b pb-3">
        <div>
          <p className="text-xs font-semibold uppercase">Certificate evidence</p>
          <p className="text-sm">
            <span className="font-mono font-semibold">{certificates.length}</span> authorized{" "}
            {certificates.length === 1 ? "certificate" : "certificates"}
            {withoutStatus > 0 ? ` · ${withoutStatus} without a status` : ""}
          </p>
        </div>
      </div>

      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full min-w-140 text-left text-sm">
          <thead className="bg-muted/60">
            <tr>
              <th className="p-3">Certificate</th>
              <th className="p-3">Issuer</th>
              <th className="p-3">Status</th>
              <th className="p-3">Expiry</th>
              <th className="p-3">Signals</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {certificates.map((entity) => {
              const expiresAt = metadataDate(entity, "expires_at", "expiry_date", "valid_until");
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
                    {metadataText(entity, "issuer", "authority") ?? NOT_AVAILABLE}
                  </td>
                  <td className="p-3 text-xs capitalize">
                    {(entity.status ?? metadataText(entity, "status"))?.replace(/_/g, " ") ??
                      NOT_AVAILABLE}
                  </td>
                  <td className="p-3 text-xs">
                    {expiresAt !== null ? formatShortDate(expiresAt) : NOT_AVAILABLE}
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
        label="Certificates continuity"
        entities={certificates}
        signals={props.signals}
        selectedId={props.selectedId}
        provenance={props.provenance}
        now={props.now}
      />
    </div>
  );
}
