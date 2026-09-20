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

export interface OperationsResourcesAdapterProps {
  entities: AuthorizedSpineEntity[];
  signals: AuthorizedSignal[];
  provenance: AuthorizedWorkbenchProvenance;
  selectedId: string | null;
  onSelect: (entityId: string) => void;
  now: Date;
}

// Resource records render verbatim — name, department/role, allocation, and
// utilization are independent authorized fields. The donor tiered allocation
// colors by threshold (>=90 red, >=70 gold) and averaged utilization across
// resources; this adapter renders each authorized figure only and never
// derives capacity, over-allocation, or bench verdicts.
export function OperationsResourcesAdapter(props: OperationsResourcesAdapterProps) {
  const records = props.entities.filter(
    (entity) => entity.entity_type.toLowerCase() === "resource"
  );
  if (props.entities.length === 0) {
    return (
      <div role="status" aria-label="Empty resources" className="rounded-lg border p-4 text-sm">
        No authorized resource records were returned for this view.
      </div>
    );
  }
  if (records.length !== props.entities.length) {
    return (
      <div
        role="status"
        aria-label="Resources unavailable"
        className="rounded-lg border p-4 text-sm"
      >
        The authorized payload did not contain only resource records for this view.
      </div>
    );
  }

  const withoutDepartment = records.filter(
    (entity) => metadataText(entity, "department", "role", "team") === null
  ).length;

  return (
    <div className="space-y-4" data-authorized-record-count={records.length}>
      <div className="flex items-end justify-between border-b pb-3">
        <div>
          <p className="text-xs font-semibold uppercase">Resource evidence</p>
          <p className="text-sm">
            <span className="font-mono font-semibold">{records.length}</span> authorized{" "}
            {records.length === 1 ? "resource" : "resources"}
            {withoutDepartment > 0 ? ` · ${withoutDepartment} without a department` : ""}
          </p>
        </div>
      </div>

      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full min-w-140 text-left text-sm">
          <thead className="bg-muted/60">
            <tr>
              <th className="p-3">Resource</th>
              <th className="p-3">Department</th>
              <th className="p-3">Allocation</th>
              <th className="p-3">Utilization</th>
              <th className="p-3">Signals</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {records.map((entity) => {
              const allocation = metadataNumber(entity, "allocation_percent", "allocation");
              const utilization = metadataNumber(entity, "utilization", "utilization_percent");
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
                    {metadataText(entity, "department", "role", "team") ?? NOT_AVAILABLE}
                  </td>
                  <td className="p-3 font-mono text-xs">
                    {allocation !== null ? `${allocation}%` : NOT_AVAILABLE}
                  </td>
                  <td className="p-3 font-mono text-xs">
                    {utilization !== null ? `${utilization}%` : NOT_AVAILABLE}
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
        label="Resources continuity"
        entities={records}
        signals={props.signals}
        selectedId={props.selectedId}
        provenance={props.provenance}
        now={props.now}
      />
    </div>
  );
}
