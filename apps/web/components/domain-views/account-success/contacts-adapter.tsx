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

export interface ContactsAdapterProps {
  entities: AuthorizedSpineEntity[];
  signals: AuthorizedSignal[];
  provenance: AuthorizedWorkbenchProvenance;
  selectedId: string | null;
  onSelect: (entityId: string) => void;
  now: Date;
}

function engagementCounts(entity: AuthorizedSpineEntity): string | null {
  const emails = metadataNumber(entity, "email_count", "emailCount");
  const meetings = metadataNumber(entity, "meeting_count", "meetingCount");
  const messages = metadataNumber(entity, "slack_messages", "slackMessages");
  const parts: string[] = [];
  if (emails !== null) parts.push(`${emails} emails`);
  if (meetings !== null) parts.push(`${meetings} meetings`);
  if (messages !== null) parts.push(`${messages} messages`);
  return parts.length > 0 ? parts.join(" · ") : null;
}

export function ContactsAdapter(props: ContactsAdapterProps) {
  const contacts = props.entities.filter(
    (entity) => entity.entity_type.toLowerCase() === "contact"
  );
  if (props.entities.length === 0) {
    return (
      <div role="status" aria-label="Empty contacts" className="rounded-lg border p-4 text-sm">
        No authorized contacts were returned for this view.
      </div>
    );
  }
  if (contacts.length !== props.entities.length) {
    return (
      <div role="status" aria-label="Contacts unavailable" className="rounded-lg border p-4 text-sm">
        The authorized payload did not contain only contact records for this view.
      </div>
    );
  }

  const ordered = [...contacts].sort((a, b) => a.name.localeCompare(b.name));
  const linked = ordered.filter(
    (entity) => metadataText(entity, "account_name", "accountName", "account_id", "accountId")
  ).length;

  return (
    <div className="space-y-4" data-authorized-record-count={contacts.length}>
      <div className="flex items-end justify-between border-b pb-3">
        <div>
          <p className="text-xs font-semibold uppercase">Relationship truth</p>
          <p className="text-sm">
            <span className="font-mono font-semibold">{contacts.length}</span> authorized{" "}
            {contacts.length === 1 ? "contact" : "contacts"} ·{" "}
            <span className="font-mono font-semibold">{linked}</span> with an account association
          </p>
        </div>
      </div>

      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full min-w-205 text-left text-sm">
          <thead className="bg-muted/60">
            <tr>
              <th className="p-3">Contact</th>
              <th className="p-3">Account</th>
              <th className="p-3">Role</th>
              <th className="p-3">Sentiment</th>
              <th className="p-3">Email</th>
              <th className="p-3">Last contact</th>
              <th className="p-3">Engagement</th>
              <th className="p-3">Signals</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {ordered.map((entity) => {
              const role = metadataText(entity, "role");
              const sentiment = metadataText(entity, "sentiment");
              const email = metadataText(entity, "email");
              const title = metadataText(entity, "title", "job_title");
              const lastContact = metadataDate(
                entity,
                "last_contact_date",
                "lastContactDate",
                "last_contact_at"
              );
              const engagement = engagementCounts(entity);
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
                    {title ? (
                      <p className="text-xs text-muted-foreground">{title}</p>
                    ) : null}
                  </td>
                  <td className="p-3 text-xs">
                    {metadataText(entity, "account_name", "accountName") ?? NOT_AVAILABLE}
                  </td>
                  <td className="p-3 text-xs capitalize">{role ?? NOT_AVAILABLE}</td>
                  <td className="p-3 text-xs capitalize">{sentiment ?? NOT_AVAILABLE}</td>
                  <td className="p-3 text-xs">{email ?? NOT_AVAILABLE}</td>
                  <td className="p-3 text-xs text-muted-foreground">
                    {lastContact ? formatShortDate(lastContact) : NOT_AVAILABLE}
                  </td>
                  <td className="p-3 text-xs text-muted-foreground">
                    {engagement ?? NOT_AVAILABLE}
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
