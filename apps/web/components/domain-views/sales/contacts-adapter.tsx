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
  metadataDate,
  metadataNumber,
  metadataText,
  formatShortDate,
  signalsForEntity,
} from "./shared";

export interface SalesContactsAdapterProps {
  entities: AuthorizedSpineEntity[];
  signals: AuthorizedSignal[];
  provenance: AuthorizedWorkbenchProvenance;
  selectedId: string | null;
  onSelect: (entityId: string) => void;
  now: Date;
}

/**
 * sales/contacts — table / contact
 *
 * Verbatim contact evidence only: title, account linkage, email, phone,
 * owner, source, lifecycle, lead score, last-activity timestamp. Title is
 * never promoted into buying authority, lifecycle is verbatim, and a lead
 * score renders as the authorized number — never a derived band.
 * Interaction volume is not relationship strength.
 *
 * Fail-closed: any record whose entity type is not `contact` renders the
 * unavailable state.
 */
export function SalesContactsAdapter(props: SalesContactsAdapterProps) {
  const contacts = props.entities;

  if (contacts.some((entity) => entity.entity_type.toLowerCase() !== "contact")) {
    return (
      <div
        role="status"
        aria-label="Contacts unavailable"
        className="rounded-lg border p-4 text-sm"
      >
        The authorized payload carried records outside this view's declared entity kind.
      </div>
    );
  }

  if (contacts.length === 0) {
    return (
      <div role="status" aria-label="Empty contacts" className="rounded-lg border p-4 text-sm">
        No authorized contact records were returned for this view.
      </div>
    );
  }

  const sorted = [...contacts].sort((a, b) => a.name.localeCompare(b.name));
  const untitled = contacts.filter(
    (entity) => metadataText(entity, "title", "job_title", "jobTitle", "role") === null
  ).length;
  const unlinked = contacts.filter(
    (entity) =>
      metadataText(entity, "account_name", "accountName", "account", "company") === null
  ).length;
  const unreachable = contacts.filter(
    (entity) => metadataText(entity, "email", "phone") === null
  ).length;

  return (
    <div className="space-y-4" data-authorized-record-count={contacts.length}>
      <div className="flex items-end justify-between border-b pb-3">
        <div>
          <p className="text-xs font-semibold uppercase">Contact truth</p>
          <p className="text-sm">
            <span className="font-mono font-semibold">{contacts.length}</span> authorized{" "}
            {contacts.length === 1 ? "contact" : "contacts"}
            {untitled > 0 && ` · ${untitled} without a title`}
            {unlinked > 0 && ` · ${unlinked} without an account linkage`}
            {unreachable > 0 && ` · ${unreachable} without email or phone`}
          </p>
        </div>
      </div>

      <table className="w-full text-sm">
        <thead>
          <tr className="border-b text-left text-xs text-muted-foreground">
            <th className="pb-2 font-medium">Contact</th>
            <th className="pb-2 font-medium">Account</th>
            <th className="pb-2 font-medium">Email</th>
            <th className="pb-2 font-medium">Phone</th>
            <th className="pb-2 font-medium">Lifecycle</th>
            <th className="pb-2 font-medium">Lead score</th>
            <th className="pb-2 font-medium">Last activity</th>
            <th className="pb-2 font-medium">Signals</th>
          </tr>
        </thead>
        <tbody>
          {sorted.map((entity) => {
            const title = metadataText(entity, "title", "job_title", "jobTitle", "role");
            const account = metadataText(
              entity,
              "account_name",
              "accountName",
              "account",
              "company"
            );
            const lifecycle = metadataText(entity, "lifecycle", "lifecycle_stage", "stage");
            const leadScore = metadataNumber(entity, "lead_score", "leadScore");
            const lastActivity = metadataDate(
              entity,
              "last_activity",
              "lastActivity",
              "last_contacted",
              "last_touch"
            );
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
                  <p className="text-[10px] font-normal text-muted-foreground">
                    {title ?? NOT_AVAILABLE}
                  </p>
                </td>
                <td className="py-2 pr-2">{account ?? NOT_AVAILABLE}</td>
                <td className="py-2 pr-2">
                  {metadataText(entity, "email") ?? NOT_AVAILABLE}
                </td>
                <td className="py-2 pr-2">
                  {metadataText(entity, "phone", "mobile") ?? NOT_AVAILABLE}
                </td>
                <td className="py-2 pr-2 capitalize">{lifecycle ?? NOT_AVAILABLE}</td>
                <td className="py-2 pr-2 font-mono">{leadScore ?? NOT_AVAILABLE}</td>
                <td className="py-2 pr-2">
                  {lastActivity ? formatShortDate(lastActivity) : NOT_AVAILABLE}
                </td>
                <td className="py-2">
                  <SignalPill signals={signalsForEntity(entity, props.signals)} />
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>

      <ContinuityRail
        label="Contacts continuity"
        entities={contacts}
        signals={props.signals}
        selectedId={props.selectedId}
        provenance={props.provenance}
        now={props.now}
      />
    </div>
  );
}
