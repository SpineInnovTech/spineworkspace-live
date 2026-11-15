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

export interface OpsSecurityAdapterProps {
  entities: AuthorizedSpineEntity[];
  signals: AuthorizedSignal[];
  provenance: AuthorizedWorkbenchProvenance;
  selectedId: string | null;
  onSelect: (entityId: string) => void;
  now: Date;
}

// Vulnerability records render verbatim — severity, CVE reference, affected
// count, and status are independent authorized fields. No exposure verdict or
// patch priority is computed by this surface.
export function OpsSecurityAdapter(props: OpsSecurityAdapterProps) {
  const vulnerabilities = props.entities.filter(
    (entity) => entity.entity_type.toLowerCase() === "vulnerability"
  );
  if (props.entities.length === 0) {
    return (
      <div
        role="status"
        aria-label="Empty vulnerabilities"
        className="rounded-lg border p-4 text-sm"
      >
        No authorized vulnerability records were returned for this view.
      </div>
    );
  }
  if (vulnerabilities.length !== props.entities.length) {
    return (
      <div
        role="status"
        aria-label="Vulnerabilities unavailable"
        className="rounded-lg border p-4 text-sm"
      >
        The authorized payload did not contain only vulnerability records for this view.
      </div>
    );
  }

  const withoutSeverity = vulnerabilities.filter(
    (entity) => metadataText(entity, "severity") === null
  ).length;

  return (
    <div className="space-y-4" data-authorized-record-count={vulnerabilities.length}>
      <div className="flex items-end justify-between border-b pb-3">
        <div>
          <p className="text-xs font-semibold uppercase">Vulnerability evidence</p>
          <p className="text-sm">
            <span className="font-mono font-semibold">{vulnerabilities.length}</span> authorized{" "}
            {vulnerabilities.length === 1 ? "vulnerability" : "vulnerabilities"}
            {withoutSeverity > 0 ? ` · ${withoutSeverity} without a severity` : ""}
          </p>
        </div>
      </div>

      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full min-w-140 text-left text-sm">
          <thead className="bg-muted/60">
            <tr>
              <th className="p-3">Vulnerability</th>
              <th className="p-3">Severity</th>
              <th className="p-3">Reference</th>
              <th className="p-3">Affected</th>
              <th className="p-3">Status</th>
              <th className="p-3">Signals</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {vulnerabilities.map((entity) => {
              const affected = metadataNumber(entity, "affected", "affected_count");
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
                    {metadataText(entity, "severity")?.replace(/_/g, " ") ?? NOT_AVAILABLE}
                  </td>
                  <td className="p-3 font-mono text-xs">
                    {metadataText(entity, "cve", "reference") ?? NOT_AVAILABLE}
                  </td>
                  <td className="p-3 font-mono text-xs">
                    {affected !== null ? affected.toLocaleString() : NOT_AVAILABLE}
                  </td>
                  <td className="p-3 text-xs capitalize">
                    {(entity.status ?? metadataText(entity, "status"))?.replace(/_/g, " ") ??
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
        label="Vulnerabilities continuity"
        entities={vulnerabilities}
        signals={props.signals}
        selectedId={props.selectedId}
        provenance={props.provenance}
        now={props.now}
      />
    </div>
  );
}
