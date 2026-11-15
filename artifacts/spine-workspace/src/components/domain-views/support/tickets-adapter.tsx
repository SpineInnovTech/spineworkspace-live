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

export interface SupportTicketsAdapterProps {
  entities: AuthorizedSpineEntity[];
  signals: AuthorizedSignal[];
  provenance: AuthorizedWorkbenchProvenance;
  selectedId: string | null;
  onSelect: (entityId: string) => void;
  now: Date;
}

// Ticket records render verbatim — subject, customer, priority, status,
// assignee, and SLA reference are independent authorized fields. Status and
// priority render only as authorized values; breach or urgency is never
// derived from dates or labels.
export function SupportTicketsAdapter(props: SupportTicketsAdapterProps) {
  const tickets = props.entities.filter((entity) => entity.entity_type.toLowerCase() === "ticket");
  if (props.entities.length === 0) {
    return (
      <div
        role="status"
        aria-label="Empty support tickets"
        className="rounded-lg border p-4 text-sm"
      >
        No authorized ticket records were returned for this view.
      </div>
    );
  }
  if (tickets.length !== props.entities.length) {
    return (
      <div
        role="status"
        aria-label="Support tickets unavailable"
        className="rounded-lg border p-4 text-sm"
      >
        The authorized payload did not contain only ticket records for this view.
      </div>
    );
  }

  const withoutStatus = tickets.filter(
    (entity) => metadataText(entity, "status", "ticket_status") === null
  ).length;

  return (
    <div className="space-y-4" data-authorized-record-count={tickets.length}>
      <div className="flex items-end justify-between border-b pb-3">
        <div>
          <p className="text-xs font-semibold uppercase">Ticket evidence</p>
          <p className="text-sm">
            <span className="font-mono font-semibold">{tickets.length}</span> authorized{" "}
            {tickets.length === 1 ? "ticket" : "tickets"}
            {withoutStatus > 0 ? ` · ${withoutStatus} without a status` : ""}
          </p>
        </div>
      </div>

      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full min-w-160 text-left text-sm">
          <thead className="bg-muted/60">
            <tr>
              <th className="p-3">Ticket</th>
              <th className="p-3">Customer</th>
              <th className="p-3">Priority</th>
              <th className="p-3">Status</th>
              <th className="p-3">Assignee</th>
              <th className="p-3">SLA</th>
              <th className="p-3">Opened</th>
              <th className="p-3">Signals</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {tickets.map((entity) => {
              const opened = metadataDate(entity, "created_at", "opened_at", "createdAt");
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
                    <p className="text-xs text-muted-foreground">
                      {metadataText(entity, "ticket_id", "reference") ?? NOT_AVAILABLE}
                    </p>
                  </td>
                  <td className="p-3 text-xs">
                    {metadataText(entity, "customer_name", "customer", "account_name") ??
                      NOT_AVAILABLE}
                  </td>
                  <td className="p-3 text-xs capitalize">
                    {metadataText(entity, "priority", "ticket_priority") ?? NOT_AVAILABLE}
                  </td>
                  <td className="p-3 text-xs capitalize">
                    {metadataText(entity, "status", "ticket_status")?.replace(/_/g, " ") ??
                      NOT_AVAILABLE}
                  </td>
                  <td className="p-3 text-xs">
                    {metadataText(entity, "assignee", "assigned_to", "owner") ?? NOT_AVAILABLE}
                  </td>
                  <td className="p-3 text-xs">
                    {metadataText(entity, "sla", "sla_policy", "sla_name") ?? NOT_AVAILABLE}
                  </td>
                  <td className="p-3 text-xs text-muted-foreground">
                    {opened !== null ? formatShortDate(opened) : NOT_AVAILABLE}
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
        label="Ticket continuity"
        entities={tickets}
        signals={props.signals}
        selectedId={props.selectedId}
        provenance={props.provenance}
        now={props.now}
      />
    </div>
  );
}
