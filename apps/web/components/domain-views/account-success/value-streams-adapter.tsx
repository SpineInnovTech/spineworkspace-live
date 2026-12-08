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

export interface ValueStreamsAdapterProps {
  entities: AuthorizedSpineEntity[];
  signals: AuthorizedSignal[];
  provenance: AuthorizedWorkbenchProvenance;
  selectedId: string | null;
  onSelect: (entityId: string) => void;
  now: Date;
}

function hours(entity: AuthorizedSpineEntity, ...keys: string[]): number | null {
  return metadataNumber(entity, ...keys);
}

export function ValueStreamsAdapter(props: ValueStreamsAdapterProps) {
  const streams = props.entities.filter(
    (entity) => entity.entity_type.toLowerCase() === "value_stream"
  );
  if (props.entities.length === 0) {
    return (
      <div role="status" aria-label="Empty value streams" className="rounded-lg border p-4 text-sm">
        No authorized value stream records were returned for this view.
      </div>
    );
  }
  if (streams.length !== props.entities.length) {
    return (
      <div
        role="status"
        aria-label="Value streams unavailable"
        className="rounded-lg border p-4 text-sm"
      >
        The authorized payload did not contain only value_stream records for this view.
      </div>
    );
  }

  // Cycle-time evidence stays independent: baseline, current, and target are
  // separate verbatim columns and the reduction percentage renders only when
  // authorized — never recomputed from the hour fields.
  const withReduction = streams.filter(
    (entity) =>
      metadataNumber(entity, "cycle_time_reduction_percent", "cycleTimeReductionPercent") !== null
  );
  const avgReduction =
    withReduction.length > 0
      ? Math.round(
          withReduction.reduce(
            (sum, entity) =>
              sum +
              metadataNumber(entity, "cycle_time_reduction_percent", "cycleTimeReductionPercent")!,
            0
          ) / withReduction.length
        )
      : null;
  const withValue = streams.filter(
    (entity) =>
      metadataNumber(
        entity,
        "total_business_value_usd",
        "totalBusinessValueUsd",
        "business_value",
        "businessValue"
      ) !== null
  );
  const totalValue = withValue.reduce(
    (sum, entity) =>
      sum +
      metadataNumber(
        entity,
        "total_business_value_usd",
        "totalBusinessValueUsd",
        "business_value",
        "businessValue"
      )!,
    0
  );
  const withoutRisk = streams.filter(
    (entity) =>
      metadataText(entity, "operational_risk_level", "operationalRiskLevel", "risk_level") === null
  ).length;

  return (
    <div className="space-y-4" data-authorized-record-count={streams.length}>
      <div className="flex items-end justify-between border-b pb-3">
        <div>
          <p className="text-xs font-semibold uppercase">Value stream truth</p>
          <p className="text-sm">
            <span className="font-mono font-semibold">{streams.length}</span> authorized{" "}
            {streams.length === 1 ? "stream" : "streams"}
            {withoutRisk > 0 && ` · ${withoutRisk} without a risk rating`}
          </p>
        </div>
      </div>

      <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-lg border p-3">
          <dt className="text-[10px] uppercase tracking-wider text-muted-foreground">
            Business value
          </dt>
          <dd className="mt-1 font-mono text-xl font-semibold">
            {withValue.length > 0 ? `$${totalValue.toLocaleString("en-US")}` : NOT_AVAILABLE}
          </dd>
          <dd className="text-[10px] text-muted-foreground">
            across {withValue.length} of {streams.length}
          </dd>
        </div>
        <div className="rounded-lg border p-3">
          <dt className="text-[10px] uppercase tracking-wider text-muted-foreground">
            Avg cycle reduction
          </dt>
          <dd className="mt-1 font-mono text-xl font-semibold">
            {avgReduction !== null ? `${avgReduction}%` : NOT_AVAILABLE}
          </dd>
          <dd className="text-[10px] text-muted-foreground">
            over {withReduction.length} with authorized reduction
          </dd>
        </div>
      </dl>

      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full min-w-205 text-left text-sm">
          <thead className="bg-muted/60">
            <tr>
              <th className="p-3">Stream</th>
              <th className="p-3">Account</th>
              <th className="p-3">Process</th>
              <th className="p-3">Owner</th>
              <th className="p-3">Baseline h</th>
              <th className="p-3">Current h</th>
              <th className="p-3">Target h</th>
              <th className="p-3">Reduction</th>
              <th className="p-3">Value</th>
              <th className="p-3">Risk</th>
              <th className="p-3">Signals</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {streams.map((entity) => {
              const objectives = metadataList(
                entity,
                "linked_strategic_objectives",
                "linkedStrategicObjectives",
                "objectives"
              );
              const capabilities = metadataList(
                entity,
                "enabled_capabilities",
                "enabledMuleSoftCapabilities",
                "capabilities"
              );
              return (
                <tr key={entity.id}>
                  <td className="p-3">
                    <button
                      type="button"
                      aria-label={`Select ${entity.name}`}
                      aria-pressed={props.selectedId === entity.id}
                      className="text-left font-medium focus-visible:ring-2"
                      onClick={() => props.onSelect(entity.id)}
                    >
                      {entity.name}
                    </button>
                    {(objectives || capabilities) && (
                      <p className="mt-0.5 text-[10px] text-muted-foreground">
                        {[
                          objectives && objectives.length > 0
                            ? `${objectives.length} objective${objectives.length === 1 ? "" : "s"}`
                            : null,
                          capabilities && capabilities.length > 0
                            ? `${capabilities.length} ${capabilities.length === 1 ? "capability" : "capabilities"}`
                            : null,
                        ]
                          .filter(Boolean)
                          .join(" · ")}
                      </p>
                    )}
                  </td>
                  <td className="p-3 text-xs">
                    {metadataText(entity, "account", "account_name", "accountName") ??
                      NOT_AVAILABLE}
                  </td>
                  <td className="p-3 text-xs">
                    {metadataText(entity, "business_process", "businessProcess", "process") ??
                      NOT_AVAILABLE}
                  </td>
                  <td className="p-3 text-xs">
                    {metadataText(entity, "process_owner", "processOwner", "owner") ??
                      NOT_AVAILABLE}
                  </td>
                  <td className="p-3 font-mono">
                    {hours(
                      entity,
                      "cycle_time_baseline_hours",
                      "cycleTimeBaselineHours",
                      "baseline_hours"
                    ) ?? NOT_AVAILABLE}
                  </td>
                  <td className="p-3 font-mono">
                    {hours(
                      entity,
                      "cycle_time_current_hours",
                      "cycleTimeCurrentHours",
                      "current_hours"
                    ) ?? NOT_AVAILABLE}
                  </td>
                  <td className="p-3 font-mono">
                    {hours(
                      entity,
                      "cycle_time_target_hours",
                      "cycleTimeTargetHours",
                      "target_hours"
                    ) ?? NOT_AVAILABLE}
                  </td>
                  <td className="p-3 font-mono">
                    {metadataNumber(
                      entity,
                      "cycle_time_reduction_percent",
                      "cycleTimeReductionPercent"
                    ) !== null
                      ? `${metadataNumber(
                          entity,
                          "cycle_time_reduction_percent",
                          "cycleTimeReductionPercent"
                        )}%`
                      : NOT_AVAILABLE}
                  </td>
                  <td className="p-3 font-mono">
                    {formatEntityCurrency(
                      entity,
                      "total_business_value_usd",
                      "totalBusinessValueUsd",
                      "business_value",
                      "businessValue"
                    )}
                  </td>
                  <td className="p-3 text-xs capitalize">
                    {metadataText(
                      entity,
                      "operational_risk_level",
                      "operationalRiskLevel",
                      "risk_level"
                    ) ?? NOT_AVAILABLE}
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
        label="Value streams continuity"
        entities={streams}
        signals={props.signals}
        selectedId={props.selectedId}
        provenance={props.provenance}
        now={props.now}
      />
    </div>
  );
}
