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
  formatEntityCurrency,
  metadataList,
  metadataNumber,
  metadataText,
  signalsForEntity,
} from "./shared";

export interface PeopleTeamAdapterProps {
  entities: AuthorizedSpineEntity[];
  signals: AuthorizedSignal[];
  provenance: AuthorizedWorkbenchProvenance;
  selectedId: string | null;
  onSelect: (entityId: string) => void;
  now: Date;
}

export function PeopleTeamAdapter(props: PeopleTeamAdapterProps) {
  const members = props.entities.filter(
    (entity) => entity.entity_type.toLowerCase() === "team_member"
  );
  if (props.entities.length === 0) {
    return (
      <div role="status" aria-label="Empty people team" className="rounded-lg border p-4 text-sm">
        No authorized team members were returned for this view.
      </div>
    );
  }
  if (members.length !== props.entities.length) {
    return (
      <div
        role="status"
        aria-label="People team unavailable"
        className="rounded-lg border p-4 text-sm"
      >
        The authorized payload did not contain only team member records for this view.
      </div>
    );
  }

  const ordered = [...members].sort((a, b) => a.name.localeCompare(b.name));
  const missingStatus = members.filter(
    (entity) =>
      (entity.status ?? metadataText(entity, "status", "active_status", "activeStatus")) === null
  ).length;
  const unrostered = members.filter((entity) => {
    const assigned = metadataList(entity, "accounts_assigned", "accountsAssigned");
    const count = metadataNumber(entity, "account_count", "accountCount");
    return assigned === null && count === null;
  }).length;

  return (
    <div className="space-y-4" data-authorized-record-count={members.length}>
      <div className="flex items-end justify-between border-b pb-3">
        <div>
          <p className="text-xs font-semibold uppercase">Roster truth</p>
          <p className="text-sm">
            <span className="font-mono font-semibold">{members.length}</span> authorized team{" "}
            {members.length === 1 ? "member" : "members"}
            {missingStatus > 0 && ` · ${missingStatus} without a status`}
            {unrostered > 0 && ` · ${unrostered} without assigned accounts`}
          </p>
        </div>
      </div>

      <table className="w-full text-sm">
        <thead>
          <tr className="border-b text-left text-xs text-muted-foreground">
            <th className="pb-2 font-medium">Member</th>
            <th className="pb-2 font-medium">Role</th>
            <th className="pb-2 font-medium">Department</th>
            <th className="pb-2 font-medium">Region</th>
            <th className="pb-2 font-medium">Status</th>
            <th className="pb-2 font-medium">Accounts</th>
            <th className="pb-2 font-medium">ARR managed</th>
            <th className="pb-2 font-medium">Avg health</th>
            <th className="pb-2 font-medium">Signals</th>
          </tr>
        </thead>
        <tbody>
          {ordered.map((entity) => {
            const status =
              entity.status ?? metadataText(entity, "status", "active_status", "activeStatus");
            const assigned = metadataList(entity, "accounts_assigned", "accountsAssigned");
            const accountCount = metadataNumber(entity, "account_count", "accountCount");
            const accounts =
              assigned !== null
                ? String(assigned.length)
                : accountCount !== null
                  ? String(accountCount)
                  : NOT_AVAILABLE;
            const avgHealth = metadataNumber(entity, "avg_health_score", "avgHealthScore");
            const atRisk = metadataNumber(entity, "at_risk_account_count", "atRiskAccountCount");
            const relationship = metadataText(
              entity,
              "relationship",
              "relationship_type",
              "influence"
            );
            const signals = signalsForEntity(entity, props.signals);
            return (
              <tr key={entity.id} className="border-b last:border-0">
                <td className="py-2 pr-2 font-medium">
                  <button
                    type="button"
                    aria-label={`Select ${entity.name}`}
                    aria-pressed={props.selectedId === entity.id}
                    className="text-left focus-visible:ring-2"
                    onClick={() => props.onSelect(entity.id)}
                  >
                    {entity.name}
                  </button>
                  {metadataText(entity, "email") && (
                    <p className="text-[10px] font-normal text-muted-foreground">
                      {metadataText(entity, "email")}
                    </p>
                  )}
                </td>
                <td className="py-2 pr-2">
                  {metadataText(entity, "role") ?? NOT_AVAILABLE}
                  {relationship && (
                    <p className="text-[10px] text-muted-foreground">{relationship}</p>
                  )}
                </td>
                <td className="py-2 pr-2">
                  {metadataText(entity, "department", "team") ?? NOT_AVAILABLE}
                </td>
                <td className="py-2 pr-2">
                  {metadataText(entity, "region", "territory", "geo") ?? NOT_AVAILABLE}
                </td>
                <td className="py-2 pr-2">
                  {status ? (
                    <span className="rounded-full border border-border bg-muted px-2 py-0.5 text-[10px] font-semibold capitalize">
                      {status}
                    </span>
                  ) : (
                    NOT_AVAILABLE
                  )}
                </td>
                <td className="py-2 pr-2 font-mono">{accounts}</td>
                <td className="py-2 pr-2">
                  {formatEntityCurrency(
                    entity,
                    "total_arr_managed",
                    "totalArrManaged",
                    "arr_managed"
                  ) ?? NOT_AVAILABLE}
                </td>
                <td className="py-2 pr-2 font-mono">
                  {avgHealth ?? NOT_AVAILABLE}
                  {atRisk !== null && (
                    <p className="text-[10px] font-normal text-muted-foreground">
                      {atRisk} at risk
                    </p>
                  )}
                </td>
                <td className="py-2">
                  <SignalPill signals={signals} />
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>

      <ContinuityRail
        label="People team continuity"
        entities={members}
        signals={props.signals}
        selectedId={props.selectedId}
        provenance={props.provenance}
        now={props.now}
      />
    </div>
  );
}
