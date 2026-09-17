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
  metadataList,
  metadataText,
  signalsForEntity,
} from "./shared";

export interface AccountTeamAdapterProps {
  entities: AuthorizedSpineEntity[];
  signals: AuthorizedSignal[];
  provenance: AuthorizedWorkbenchProvenance;
  selectedId: string | null;
  onSelect: (entityId: string) => void;
  now: Date;
}

export function AccountTeamAdapter(props: AccountTeamAdapterProps) {
  const members = props.entities.filter(
    (entity) => entity.entity_type.toLowerCase() === "team_member"
  );
  if (props.entities.length === 0) {
    return (
      <div role="status" aria-label="Empty account team" className="rounded-lg border p-4 text-sm">
        No authorized team assignments were returned for this view.
      </div>
    );
  }
  if (members.length !== props.entities.length) {
    return (
      <div
        role="status"
        aria-label="Account team unavailable"
        className="rounded-lg border p-4 text-sm"
      >
        The authorized payload did not contain only team member records for this view.
      </div>
    );
  }

  const ordered = [...members].sort((a, b) => a.name.localeCompare(b.name));
  const unassigned = members.filter(
    (entity) =>
      metadataText(entity, "account_name", "accountName", "account") === null
  ).length;
  const missingStatus = members.filter(
    (entity) => (entity.status ?? metadataText(entity, "status", "active_status")) === null
  ).length;

  return (
    <div className="space-y-4" data-authorized-record-count={members.length}>
      <div className="flex items-end justify-between border-b pb-3">
        <div>
          <p className="text-xs font-semibold uppercase">Assignment truth</p>
          <p className="text-sm">
            <span className="font-mono font-semibold">{members.length}</span> authorized team{" "}
            {members.length === 1 ? "assignment" : "assignments"}
            {unassigned > 0 && ` · ${unassigned} without an account linkage`}
            {missingStatus > 0 && ` · ${missingStatus} without a status`}
          </p>
        </div>
      </div>

      <table className="w-full text-sm">
        <thead>
          <tr className="border-b text-left text-xs text-muted-foreground">
            <th className="pb-2 font-medium">Member</th>
            <th className="pb-2 font-medium">Role</th>
            <th className="pb-2 font-medium">Side</th>
            <th className="pb-2 font-medium">Title</th>
            <th className="pb-2 font-medium">Account</th>
            <th className="pb-2 font-medium">Contact</th>
            <th className="pb-2 font-medium">Status</th>
            <th className="pb-2 font-medium">Signals</th>
          </tr>
        </thead>
        <tbody>
          {ordered.map((entity) => {
            const email = metadataText(entity, "email", "work_email");
            const phone = metadataText(entity, "phone", "mobile");
            const contact = [email, phone]
              .filter((value): value is string => typeof value === "string")
              .join(" · ");
            const lastContact = metadataDate(
              entity,
              "last_contact",
              "lastContact",
              "last_contact_date"
            );
            const status = entity.status ?? metadataText(entity, "status", "active_status");
            const responsibilities =
              metadataList(entity, "key_responsibilities", "keyResponsibilities") ?? [];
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
                  {responsibilities.length > 0 && (
                    <p className="text-[10px] font-normal text-muted-foreground">
                      {responsibilities.slice(0, 2).join(" · ")}
                    </p>
                  )}
                </td>
                <td className="py-2 pr-2">
                  {metadataText(entity, "role", "assignment_role") ?? NOT_AVAILABLE}
                </td>
                <td className="py-2 pr-2">
                  {metadataText(entity, "company", "side", "organization") ?? NOT_AVAILABLE}
                </td>
                <td className="py-2 pr-2">
                  {metadataText(entity, "title", "job_title") ?? NOT_AVAILABLE}
                </td>
                <td className="py-2 pr-2">
                  {metadataText(entity, "account_name", "accountName", "account") ??
                    NOT_AVAILABLE}
                </td>
                <td className="py-2 pr-2">
                  {contact || NOT_AVAILABLE}
                  {lastContact && (
                    <p className="text-[10px] text-muted-foreground">
                      last {formatShortDate(lastContact)}
                    </p>
                  )}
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
                <td className="py-2">
                  <SignalPill signals={signals} />
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>

      <ContinuityRail
        label="Account team continuity"
        entities={members}
        signals={props.signals}
        selectedId={props.selectedId}
        provenance={props.provenance}
        now={props.now}
      />
    </div>
  );
}
