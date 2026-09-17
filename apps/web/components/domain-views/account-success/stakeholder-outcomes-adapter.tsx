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

export interface StakeholderOutcomesAdapterProps {
  entities: AuthorizedSpineEntity[];
  signals: AuthorizedSignal[];
  provenance: AuthorizedWorkbenchProvenance;
  selectedId: string | null;
  onSelect: (entityId: string) => void;
  now: Date;
}

function outcomeStatus(entity: AuthorizedSpineEntity): string | null {
  return entity.status ?? metadataText(entity, "status");
}

function measuredValue(entity: AuthorizedSpineEntity, ...keys: string[]): string | null {
  const value = metadataNumber(entity, ...keys);
  if (value === null) return null;
  const unit = metadataText(entity, "unit", "measurement_unit", "measurementUnit");
  return unit ? `${value} ${unit}` : `${value}`;
}

// Achievement renders only from an authorized percentage. It is never
// computed from baseline/current/target — target and actual stay
// independent evidence, and status is never derived from variance.
function authorizedAchievement(entity: AuthorizedSpineEntity): string | null {
  const value = metadataNumber(
    entity,
    "target_achievement_percent",
    "targetAchievementPercent",
    "achievement_percent",
    "achievementPercent"
  );
  if (value === null) return null;
  return `${Math.min(100, Math.max(0, value))}%`;
}

export function StakeholderOutcomesAdapter(props: StakeholderOutcomesAdapterProps) {
  const outcomes = props.entities.filter(
    (entity) => entity.entity_type.toLowerCase() === "outcome"
  );
  if (props.entities.length === 0) {
    return (
      <div
        role="status"
        aria-label="Empty stakeholder outcomes"
        className="rounded-lg border p-4 text-sm"
      >
        No authorized stakeholder outcomes were returned for this view.
      </div>
    );
  }
  if (outcomes.length !== props.entities.length) {
    return (
      <div
        role="status"
        aria-label="Stakeholder outcomes unavailable"
        className="rounded-lg border p-4 text-sm"
      >
        The authorized payload did not contain only outcome records for this view.
      </div>
    );
  }

  const ordered = [...outcomes].sort((a, b) => a.name.localeCompare(b.name));
  const withoutStatus = ordered.filter((entity) => outcomeStatus(entity) === null).length;
  const withoutActual = ordered.filter(
    (entity) =>
      metadataNumber(entity, "current_value", "currentValue", "actual_value", "actualValue") ===
      null
  ).length;

  return (
    <div className="space-y-4" data-authorized-record-count={outcomes.length}>
      <div className="flex items-end justify-between border-b pb-3">
        <div>
          <p className="text-xs font-semibold uppercase">Outcome truth</p>
          <p className="text-sm">
            <span className="font-mono font-semibold">{outcomes.length}</span> authorized{" "}
            {outcomes.length === 1 ? "outcome" : "outcomes"}
            {withoutStatus > 0 && ` · ${withoutStatus} without a status`}
            {withoutActual > 0 && ` · ${withoutActual} without a current value`}
          </p>
        </div>
      </div>

      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full min-w-205 text-left text-sm">
          <thead className="bg-muted/60">
            <tr>
              <th className="p-3">Outcome</th>
              <th className="p-3">Stakeholder</th>
              <th className="p-3">Owner</th>
              <th className="p-3">Metric</th>
              <th className="p-3">Baseline</th>
              <th className="p-3">Target</th>
              <th className="p-3">Actual</th>
              <th className="p-3">Achievement</th>
              <th className="p-3">Status</th>
              <th className="p-3">Date</th>
              <th className="p-3">Signals</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {ordered.map((entity) => {
              const stakeholder = metadataText(
                entity,
                "stakeholder_name",
                "stakeholderName",
                "stakeholder"
              );
              const stakeholderType = metadataText(
                entity,
                "stakeholder_type",
                "stakeholderType"
              );
              const owner = metadataText(entity, "owner", "owner_name", "ownerName");
              const metric = metadataText(
                entity,
                "success_metric_name",
                "successMetricName",
                "metric_name",
                "metricName",
                "metric"
              );
              const baseline = measuredValue(entity, "baseline_value", "baselineValue");
              const target = measuredValue(entity, "target_value", "targetValue");
              const actual = measuredValue(
                entity,
                "current_value",
                "currentValue",
                "actual_value",
                "actualValue"
              );
              const achievement = authorizedAchievement(entity);
              const status = outcomeStatus(entity);
              const date = metadataDate(
                entity,
                "target_date",
                "targetDate",
                "due_date",
                "dueDate",
                "review_date",
                "reviewDate"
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
                  </td>
                  <td className="p-3 text-xs">
                    {stakeholder ?? NOT_AVAILABLE}
                    {stakeholderType && (
                      <span className="text-muted-foreground"> · {stakeholderType}</span>
                    )}
                  </td>
                  <td className="p-3 text-xs">{owner ?? NOT_AVAILABLE}</td>
                  <td className="p-3 text-xs">{metric ?? NOT_AVAILABLE}</td>
                  <td className="p-3 text-xs">{baseline ?? NOT_AVAILABLE}</td>
                  <td className="p-3 text-xs">{target ?? NOT_AVAILABLE}</td>
                  <td className="p-3 text-xs">{actual ?? NOT_AVAILABLE}</td>
                  <td className="p-3 text-xs">{achievement ?? NOT_AVAILABLE}</td>
                  <td className="p-3 text-xs capitalize">{status ?? NOT_AVAILABLE}</td>
                  <td className="p-3 text-xs text-muted-foreground">
                    {date !== null ? formatShortDate(date) : NOT_AVAILABLE}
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
        label="Stakeholder outcomes continuity"
        entities={outcomes}
        signals={props.signals}
        selectedId={props.selectedId}
        provenance={props.provenance}
        now={props.now}
      />
    </div>
  );
}
