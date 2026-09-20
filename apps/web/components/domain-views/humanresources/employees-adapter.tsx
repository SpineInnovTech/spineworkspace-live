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

export interface HrEmployeesAdapterProps {
  entities: AuthorizedSpineEntity[];
  signals: AuthorizedSignal[];
  provenance: AuthorizedWorkbenchProvenance;
  selectedId: string | null;
  onSelect: (entityId: string) => void;
  now: Date;
}

// Employee records render verbatim — role, department, team, utilization, and
// status are independent authorized fields. Utilization renders only when
// authorized and is never turned into a capacity verdict; no headcount or
// attrition state is inferred.
export function HrEmployeesAdapter(props: HrEmployeesAdapterProps) {
  const employees = props.entities.filter(
    (entity) => entity.entity_type.toLowerCase() === "employee"
  );
  if (props.entities.length === 0) {
    return (
      <div role="status" aria-label="Empty employees" className="rounded-lg border p-4 text-sm">
        No authorized employee records were returned for this view.
      </div>
    );
  }
  if (employees.length !== props.entities.length) {
    return (
      <div
        role="status"
        aria-label="Employees unavailable"
        className="rounded-lg border p-4 text-sm"
      >
        The authorized payload did not contain only employee records for this view.
      </div>
    );
  }

  const withoutStatus = employees.filter(
    (entity) => metadataText(entity, "status", "employment_status") === null
  ).length;

  return (
    <div className="space-y-4" data-authorized-record-count={employees.length}>
      <div className="flex items-end justify-between border-b pb-3">
        <div>
          <p className="text-xs font-semibold uppercase">Employee evidence</p>
          <p className="text-sm">
            <span className="font-mono font-semibold">{employees.length}</span> authorized{" "}
            {employees.length === 1 ? "employee" : "employees"}
            {withoutStatus > 0 ? ` · ${withoutStatus} without a status` : ""}
          </p>
        </div>
      </div>

      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full min-w-160 text-left text-sm">
          <thead className="bg-muted/60">
            <tr>
              <th className="p-3">Employee</th>
              <th className="p-3">Role</th>
              <th className="p-3">Department</th>
              <th className="p-3">Team</th>
              <th className="p-3">Utilization</th>
              <th className="p-3">Status</th>
              <th className="p-3">Signals</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {employees.map((entity) => {
              const utilization = metadataNumber(entity, "utilization", "utilization_pct");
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
                    {metadataText(entity, "role", "title", "job_title") ?? NOT_AVAILABLE}
                  </td>
                  <td className="p-3 text-xs">
                    {metadataText(entity, "department", "dept") ?? NOT_AVAILABLE}
                  </td>
                  <td className="p-3 text-xs">
                    {metadataText(entity, "team", "team_name") ?? NOT_AVAILABLE}
                  </td>
                  <td className="p-3 font-mono text-xs">
                    {utilization !== null ? `${utilization}%` : NOT_AVAILABLE}
                  </td>
                  <td className="p-3 text-xs capitalize">
                    {metadataText(entity, "status", "employment_status")?.replace(/_/g, " ") ??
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
        label="Employee continuity"
        entities={employees}
        signals={props.signals}
        selectedId={props.selectedId}
        provenance={props.provenance}
        now={props.now}
      />
    </div>
  );
}
