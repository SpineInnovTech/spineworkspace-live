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

export interface LeadsAdapterProps {
  entities: AuthorizedSpineEntity[];
  signals: AuthorizedSignal[];
  provenance: AuthorizedWorkbenchProvenance;
  selectedId: string | null;
  onSelect: (entityId: string) => void;
  now: Date;
}

function leadStatus(entity: AuthorizedSpineEntity): string | null {
  return (entity.status ?? metadataText(entity, "status")) ?? null;
}

// Lead records render verbatim — score, source, status, and last activity are
// independent authorized fields. A missing score is disclosed, never treated
// as cold; activity recency is never promoted into engagement health.
export function LeadsAdapter(props: LeadsAdapterProps) {
  const leads = props.entities.filter(
    (entity) => entity.entity_type.toLowerCase() === "lead"
  );
  if (props.entities.length === 0) {
    return (
      <div role="status" aria-label="Empty leads" className="rounded-lg border p-4 text-sm">
        No authorized leads were returned for this view.
      </div>
    );
  }
  if (leads.length !== props.entities.length) {
    return (
      <div role="status" aria-label="Leads unavailable" className="rounded-lg border p-4 text-sm">
        The authorized payload did not contain only lead records for this view.
      </div>
    );
  }

  const unscored = leads.filter(
    (entity) => metadataNumber(entity, "score", "lead_score", "leadScore") === null
  ).length;
  const noActivity = leads.filter(
    (entity) =>
      metadataDate(entity, "last_activity", "lastActivity", "last_activity_date") === null
  ).length;

  return (
    <div className="space-y-4" data-authorized-record-count={leads.length}>
      <div className="flex items-end justify-between border-b pb-3">
        <div>
          <p className="text-xs font-semibold uppercase">Lead truth</p>
          <p className="text-sm">
            <span className="font-mono font-semibold">{leads.length}</span> authorized{" "}
            {leads.length === 1 ? "lead" : "leads"}
            {unscored > 0 ? ` · ${unscored} unscored` : ""}
            {noActivity > 0 ? ` · ${noActivity} without activity evidence` : ""}
          </p>
        </div>
      </div>

      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full min-w-205 text-left text-sm">
          <thead className="bg-muted/60">
            <tr>
              <th className="p-3">Lead</th>
              <th className="p-3">Company</th>
              <th className="p-3">Source</th>
              <th className="p-3">Status</th>
              <th className="p-3">Score</th>
              <th className="p-3">Last activity</th>
              <th className="p-3">Signals</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {leads.map((entity) => {
              const score = metadataNumber(entity, "score", "lead_score", "leadScore");
              const activity = metadataDate(
                entity,
                "last_activity",
                "lastActivity",
                "last_activity_date"
              );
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
                    <div className="mt-0.5 text-xs text-muted-foreground">
                      {metadataText(entity, "email") ?? NOT_AVAILABLE}
                    </div>
                  </td>
                  <td className="p-3 text-xs">
                    {metadataText(entity, "company", "account", "account_name") ?? NOT_AVAILABLE}
                  </td>
                  <td className="p-3 text-xs">
                    {metadataText(entity, "source", "lead_source") ?? NOT_AVAILABLE}
                  </td>
                  <td className="p-3 text-xs capitalize">{leadStatus(entity) ?? NOT_AVAILABLE}</td>
                  <td className="p-3 font-mono text-xs">
                    {score !== null ? score : NOT_AVAILABLE}
                  </td>
                  <td className="p-3 text-xs text-muted-foreground">
                    {activity !== null ? formatShortDate(activity) : NOT_AVAILABLE}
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
        label="Leads continuity"
        entities={leads}
        signals={props.signals}
        selectedId={props.selectedId}
        provenance={props.provenance}
        now={props.now}
      />
    </div>
  );
}
