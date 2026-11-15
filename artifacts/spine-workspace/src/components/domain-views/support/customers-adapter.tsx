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

export interface SupportCustomersAdapterProps {
  entities: AuthorizedSpineEntity[];
  signals: AuthorizedSignal[];
  provenance: AuthorizedWorkbenchProvenance;
  selectedId: string | null;
  onSelect: (entityId: string) => void;
  now: Date;
}

// Customer records render verbatim — name, tier, health score, open ticket
// count, and average resolution time are independent authorized fields. The
// donor colored health by threshold bands; this adapter renders the score
// only when authorized and never derives a health verdict from it.
export function SupportCustomersAdapter(props: SupportCustomersAdapterProps) {
  const customers = props.entities.filter(
    (entity) => entity.entity_type.toLowerCase() === "customer"
  );
  if (props.entities.length === 0) {
    return (
      <div
        role="status"
        aria-label="Empty support customers"
        className="rounded-lg border p-4 text-sm"
      >
        No authorized customer records were returned for this view.
      </div>
    );
  }
  if (customers.length !== props.entities.length) {
    return (
      <div
        role="status"
        aria-label="Support customers unavailable"
        className="rounded-lg border p-4 text-sm"
      >
        The authorized payload did not contain only customer records for this view.
      </div>
    );
  }

  const withoutHealth = customers.filter(
    (entity) => metadataNumber(entity, "health_score", "health") === null
  ).length;

  return (
    <div className="space-y-4" data-authorized-record-count={customers.length}>
      <div className="flex items-end justify-between border-b pb-3">
        <div>
          <p className="text-xs font-semibold uppercase">Customer evidence</p>
          <p className="text-sm">
            <span className="font-mono font-semibold">{customers.length}</span> authorized{" "}
            {customers.length === 1 ? "customer" : "customers"}
            {withoutHealth > 0 ? ` · ${withoutHealth} without a health score` : ""}
          </p>
        </div>
      </div>

      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full min-w-160 text-left text-sm">
          <thead className="bg-muted/60">
            <tr>
              <th className="p-3">Customer</th>
              <th className="p-3">Tier</th>
              <th className="p-3">Health score</th>
              <th className="p-3">Open tickets</th>
              <th className="p-3">Avg resolution</th>
              <th className="p-3">Signals</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {customers.map((entity) => {
              const health = metadataNumber(entity, "health_score", "health");
              const openTickets = metadataNumber(entity, "open_tickets", "openTickets");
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
                    {metadataText(entity, "tier", "customer_tier", "plan") ?? NOT_AVAILABLE}
                  </td>
                  <td className="p-3 font-mono text-xs font-semibold">
                    {health !== null ? health : NOT_AVAILABLE}
                  </td>
                  <td className="p-3 font-mono text-xs">
                    {openTickets !== null ? openTickets : NOT_AVAILABLE}
                  </td>
                  <td className="p-3 text-xs">
                    {metadataText(entity, "avg_resolution_time", "avgResolutionTime") ??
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
        label="Customer continuity"
        entities={customers}
        signals={props.signals}
        selectedId={props.selectedId}
        provenance={props.provenance}
        now={props.now}
      />
    </div>
  );
}
