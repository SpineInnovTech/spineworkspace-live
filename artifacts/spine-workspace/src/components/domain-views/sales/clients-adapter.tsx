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
  metadataNumber,
  metadataText,
  signalsForEntity,
} from "./shared";

export interface SalesClientsAdapterProps {
  entities: AuthorizedSpineEntity[];
  signals: AuthorizedSignal[];
  provenance: AuthorizedWorkbenchProvenance;
  selectedId: string | null;
  onSelect: (entityId: string) => void;
  now: Date;
}

/**
 * sales/clients — table / account
 *
 * Verbatim client relationship evidence only: company, industry, size,
 * tier, status, health score, revenue, and primary-contact linkage render
 * as authorized fields. The donor's computed aggregates (total revenue,
 * average health) are not inherited — health renders as the authorized
 * number, never a derived band, and missing tier, health, or revenue
 * evidence discloses rather than defaults.
 *
 * Fail-closed: any record whose entity type is not `account` renders the
 * unavailable state.
 */
export function SalesClientsAdapter(props: SalesClientsAdapterProps) {
  const clients = props.entities;

  if (clients.some((entity) => entity.entity_type.toLowerCase() !== "account")) {
    return (
      <div role="status" aria-label="Clients unavailable" className="rounded-lg border p-4 text-sm">
        The authorized payload carried records outside this view's declared entity kind.
      </div>
    );
  }

  if (clients.length === 0) {
    return (
      <div role="status" aria-label="Empty clients" className="rounded-lg border p-4 text-sm">
        No authorized client records were returned for this view.
      </div>
    );
  }

  const sorted = [...clients].sort((a, b) => a.name.localeCompare(b.name));
  const untiered = clients.filter(
    (entity) => metadataText(entity, "tier", "client_tier", "service_tier") === null
  ).length;
  const unscored = clients.filter(
    (entity) => metadataNumber(entity, "health_score", "healthScore") === null
  ).length;
  const unrevenued = clients.filter(
    (entity) =>
      formatEntityCurrency(entity, "total_revenue", "totalRevenue", "revenue", "arr") ===
      NOT_AVAILABLE
  ).length;

  return (
    <div className="space-y-4" data-authorized-record-count={clients.length}>
      <div className="flex items-end justify-between border-b pb-3">
        <div>
          <p className="text-xs font-semibold uppercase">Client truth</p>
          <p className="text-sm">
            <span className="font-mono font-semibold">{clients.length}</span> authorized{" "}
            {clients.length === 1 ? "client" : "clients"}
            {untiered > 0 && ` · ${untiered} without a tier`}
            {unscored > 0 && ` · ${unscored} without a health score`}
            {unrevenued > 0 && ` · ${unrevenued} without revenue evidence`}
          </p>
        </div>
      </div>

      <table className="w-full text-sm">
        <thead>
          <tr className="border-b text-left text-xs text-muted-foreground">
            <th className="pb-2 font-medium">Client</th>
            <th className="pb-2 font-medium">Tier</th>
            <th className="pb-2 font-medium">Status</th>
            <th className="pb-2 font-medium">Health</th>
            <th className="pb-2 font-medium">Revenue</th>
            <th className="pb-2 font-medium">Primary contact</th>
            <th className="pb-2 font-medium">Signals</th>
          </tr>
        </thead>
        <tbody>
          {sorted.map((entity) => {
            const tier = metadataText(entity, "tier", "client_tier", "service_tier");
            const status = entity.status ?? metadataText(entity, "status");
            const health = metadataNumber(entity, "health_score", "healthScore");
            const revenue = formatEntityCurrency(
              entity,
              "total_revenue",
              "totalRevenue",
              "revenue",
              "arr"
            );
            const contact = metadataText(
              entity,
              "primary_contact",
              "primaryContact",
              "primary_contact_name"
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
                    {metadataText(entity, "industry", "industry_vertical", "company") ??
                      NOT_AVAILABLE}
                  </p>
                </td>
                <td className="py-2 pr-2">
                  {tier ? (
                    <span className="inline-block rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider">
                      {tier}
                    </span>
                  ) : (
                    <span className="text-muted-foreground">{NOT_AVAILABLE}</span>
                  )}
                </td>
                <td className="py-2 pr-2 capitalize">{status ?? NOT_AVAILABLE}</td>
                <td className="py-2 pr-2 font-mono">{health ?? NOT_AVAILABLE}</td>
                <td className="py-2 pr-2 font-mono">{revenue}</td>
                <td className="py-2 pr-2">{contact ?? NOT_AVAILABLE}</td>
                <td className="py-2">
                  <SignalPill signals={signalsForEntity(entity, props.signals)} />
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>

      <ContinuityRail
        label="Clients continuity"
        entities={clients}
        signals={props.signals}
        selectedId={props.selectedId}
        provenance={props.provenance}
        now={props.now}
      />
    </div>
  );
}
