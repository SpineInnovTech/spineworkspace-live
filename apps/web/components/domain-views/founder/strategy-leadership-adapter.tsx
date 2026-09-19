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

export interface FounderStrategyLeadershipAdapterProps {
  entities: AuthorizedSpineEntity[];
  signals: AuthorizedSignal[];
  provenance: AuthorizedWorkbenchProvenance;
  selectedId: string | null;
  onSelect: (entityId: string) => void;
  now: Date;
}

// Strategic-objective records render title, progress, owner, status, and
// target date verbatim. Progress is an authorized field — it is never
// converted into an at-risk derivation, threshold color, or roll-up score.
export function FounderStrategyLeadershipAdapter(props: FounderStrategyLeadershipAdapterProps) {
  const objectives = props.entities.filter(
    (entity) => entity.entity_type.toLowerCase() === "strategic_objective"
  );
  if (props.entities.length === 0) {
    return (
      <div
        role="status"
        aria-label="Empty strategy leadership"
        className="rounded-lg border p-4 text-sm"
      >
        No authorized strategic-objective records were returned for this view.
      </div>
    );
  }
  if (objectives.length !== props.entities.length) {
    return (
      <div
        role="status"
        aria-label="Strategy leadership unavailable"
        className="rounded-lg border p-4 text-sm"
      >
        The authorized payload did not contain only strategic-objective records for this view.
      </div>
    );
  }

  return (
    <div className="space-y-4" data-authorized-record-count={objectives.length}>
      <div className="flex items-end justify-between border-b pb-3">
        <div>
          <p className="text-xs font-semibold uppercase">Strategic-objective evidence</p>
          <p className="text-sm">
            <span className="font-mono font-semibold">{objectives.length}</span> authorized{" "}
            {objectives.length === 1 ? "objective" : "objectives"}
          </p>
        </div>
      </div>

      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full min-w-160 text-left text-sm">
          <thead className="bg-muted/60">
            <tr>
              <th className="p-3">Objective</th>
              <th className="p-3">Progress</th>
              <th className="p-3">Owner</th>
              <th className="p-3">Status</th>
              <th className="p-3">Target date</th>
              <th className="p-3">Signals</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {objectives.map((entity) => {
              const title = metadataText(entity, "title", "objective") ?? entity.name;
              const progress = metadataNumber(entity, "progress", "progress_percent");
              const owner = metadataText(entity, "owner", "owner_name");
              const target = metadataDate(entity, "target_date", "due_date");
              return (
                <tr key={entity.id}>
                  <td className="p-3">
                    <button
                      type="button"
                      aria-label={`Select ${title}`}
                      aria-pressed={props.selectedId === entity.id}
                      onClick={() => props.onSelect(entity.id)}
                      className="w-full text-left font-medium focus-visible:ring-2"
                    >
                      {title}
                    </button>
                  </td>
                  <td className="p-3 font-mono text-xs">
                    {progress === null ? NOT_AVAILABLE : `${progress}%`}
                  </td>
                  <td className="p-3 text-xs">{owner ?? NOT_AVAILABLE}</td>
                  <td className="p-3 text-xs capitalize">{entity.status ?? NOT_AVAILABLE}</td>
                  <td className="p-3 text-xs">
                    {target ? formatShortDate(target) : NOT_AVAILABLE}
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
        label="Strategy-leadership continuity"
        entities={objectives}
        signals={props.signals}
        selectedId={props.selectedId}
        provenance={props.provenance}
        now={props.now}
      />
    </div>
  );
}
