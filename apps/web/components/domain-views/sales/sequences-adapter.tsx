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

export interface SalesSequencesAdapterProps {
  entities: AuthorizedSpineEntity[];
  signals: AuthorizedSignal[];
  provenance: AuthorizedWorkbenchProvenance;
  selectedId: string | null;
  onSelect: (entityId: string) => void;
  now: Date;
}

/**
 * sales/sequences — table / sequence
 *
 * Sales-execution evidence: name, owner, verbatim status, enrolled count,
 * steps, channel/type, and explicit authorized metrics (replied,
 * converted, avg open) rendered as supplied numbers only. Enrollment is
 * never success, replies are never qualified pipeline, open/click volume
 * is never engagement quality, and missing metrics are disclosed — never
 * zeroed. No conversion, response rate, effectiveness, or ROI is
 * recomputed.
 *
 * Fail-closed: any record whose entity type is not `sequence` renders the
 * unavailable state.
 */
export function SalesSequencesAdapter(props: SalesSequencesAdapterProps) {
  const sequences = props.entities;

  if (sequences.some((entity) => entity.entity_type.toLowerCase() !== "sequence")) {
    return (
      <div
        role="status"
        aria-label="Sequences unavailable"
        className="rounded-lg border p-4 text-sm"
      >
        The authorized payload carried records outside this view's declared entity kind.
      </div>
    );
  }

  if (sequences.length === 0) {
    return (
      <div role="status" aria-label="Empty sequences" className="rounded-lg border p-4 text-sm">
        No authorized sequence records were returned for this view.
      </div>
    );
  }

  const sorted = [...sequences].sort((a, b) => a.name.localeCompare(b.name));
  const unstatused = sequences.filter(
    (entity) => (entity.status ?? metadataText(entity, "status")) === null
  ).length;
  const unenrolled = sequences.filter(
    (entity) => metadataNumber(entity, "enrolled", "enrolled_count", "enrolledCount") === null
  ).length;
  const unmeasured = sequences.filter(
    (entity) =>
      metadataNumber(entity, "replied", "reply_count", "replyCount") === null &&
      metadataNumber(entity, "converted", "converted_count", "convertedCount") === null &&
      metadataNumber(entity, "avg_open", "avgOpen", "open_rate") === null
  ).length;

  return (
    <div className="space-y-4" data-authorized-record-count={sequences.length}>
      <div className="flex items-end justify-between border-b pb-3">
        <div>
          <p className="text-xs font-semibold uppercase">Sequence truth</p>
          <p className="text-sm">
            <span className="font-mono font-semibold">{sequences.length}</span> authorized{" "}
            {sequences.length === 1 ? "sequence" : "sequences"}
            {unstatused > 0 && ` · ${unstatused} without a status`}
            {unenrolled > 0 && ` · ${unenrolled} without an enrolled count`}
            {unmeasured > 0 && ` · ${unmeasured} without authorized metrics`}
          </p>
        </div>
      </div>

      <table className="w-full text-sm">
        <thead>
          <tr className="border-b text-left text-xs text-muted-foreground">
            <th className="pb-2 font-medium">Sequence</th>
            <th className="pb-2 font-medium">Status</th>
            <th className="pb-2 font-medium">Steps</th>
            <th className="pb-2 font-medium">Enrolled</th>
            <th className="pb-2 font-medium">Replied</th>
            <th className="pb-2 font-medium">Converted</th>
            <th className="pb-2 font-medium">Avg open</th>
            <th className="pb-2 font-medium">Signals</th>
          </tr>
        </thead>
        <tbody>
          {sorted.map((entity) => {
            const status = entity.status ?? metadataText(entity, "status");
            const steps = metadataNumber(entity, "steps", "step_count", "stepCount");
            const enrolled = metadataNumber(entity, "enrolled", "enrolled_count", "enrolledCount");
            const replied = metadataNumber(entity, "replied", "reply_count", "replyCount");
            const converted = metadataNumber(
              entity,
              "converted",
              "converted_count",
              "convertedCount"
            );
            const avgOpen = metadataNumber(entity, "avg_open", "avgOpen", "open_rate");
            const channel = metadataText(entity, "channel", "sequence_type", "type");
            const owner = metadataText(entity, "owner", "owner_name", "ownerName");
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
                    {[owner, channel].filter(Boolean).join(" · ") || NOT_AVAILABLE}
                  </p>
                </td>
                <td className="py-2 pr-2">
                  {status ? (
                    <span className="inline-block rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider">
                      {status}
                    </span>
                  ) : (
                    <span className="text-muted-foreground">{NOT_AVAILABLE}</span>
                  )}
                </td>
                <td className="py-2 pr-2 font-mono">{steps ?? NOT_AVAILABLE}</td>
                <td className="py-2 pr-2 font-mono">{enrolled ?? NOT_AVAILABLE}</td>
                <td className="py-2 pr-2 font-mono">{replied ?? NOT_AVAILABLE}</td>
                <td className="py-2 pr-2 font-mono">{converted ?? NOT_AVAILABLE}</td>
                <td className="py-2 pr-2 font-mono">
                  {avgOpen !== null ? `${avgOpen}%` : NOT_AVAILABLE}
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
        label="Sequences continuity"
        entities={sequences}
        signals={props.signals}
        selectedId={props.selectedId}
        provenance={props.provenance}
        now={props.now}
      />
    </div>
  );
}
