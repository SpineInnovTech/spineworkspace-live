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

export interface OperationsScheduleAdapterProps {
  entities: AuthorizedSpineEntity[];
  signals: AuthorizedSignal[];
  provenance: AuthorizedWorkbenchProvenance;
  selectedId: string | null;
  onSelect: (entityId: string) => void;
  now: Date;
}

// Schedule records render verbatim — title, date, time, type, location, and
// account are independent authorized fields. Dates are formatted for display
// but never bucketed into upcoming/overdue or used to infer urgency.
export function OperationsScheduleAdapter(props: OperationsScheduleAdapterProps) {
  const records = props.entities.filter(
    (entity) => entity.entity_type.toLowerCase() === "schedule"
  );
  if (props.entities.length === 0) {
    return (
      <div role="status" aria-label="Empty schedule" className="rounded-lg border p-4 text-sm">
        No authorized schedule records were returned for this view.
      </div>
    );
  }
  if (records.length !== props.entities.length) {
    return (
      <div
        role="status"
        aria-label="Schedule unavailable"
        className="rounded-lg border p-4 text-sm"
      >
        The authorized payload did not contain only schedule records for this view.
      </div>
    );
  }

  const withoutDate = records.filter(
    (entity) => metadataDate(entity, "date", "start_date", "scheduled_at") === null
  ).length;

  return (
    <div className="space-y-4" data-authorized-record-count={records.length}>
      <div className="flex items-end justify-between border-b pb-3">
        <div>
          <p className="text-xs font-semibold uppercase">Schedule evidence</p>
          <p className="text-sm">
            <span className="font-mono font-semibold">{records.length}</span> authorized{" "}
            {records.length === 1 ? "record" : "records"}
            {withoutDate > 0 ? ` · ${withoutDate} without a date` : ""}
          </p>
        </div>
      </div>

      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full min-w-160 text-left text-sm">
          <thead className="bg-muted/60">
            <tr>
              <th className="p-3">Event</th>
              <th className="p-3">Type</th>
              <th className="p-3">Date</th>
              <th className="p-3">Time</th>
              <th className="p-3">Location</th>
              <th className="p-3">Account</th>
              <th className="p-3">Signals</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {records.map((entity) => {
              const date = metadataDate(entity, "date", "start_date", "scheduled_at");
              const duration = metadataNumber(entity, "duration", "duration_minutes");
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
                    {metadataText(entity, "type", "event_type")?.replace(/_/g, " ") ??
                      NOT_AVAILABLE}
                  </td>
                  <td className="p-3 text-xs text-muted-foreground">
                    {date !== null ? formatShortDate(date) : NOT_AVAILABLE}
                  </td>
                  <td className="p-3 text-xs">
                    {metadataText(entity, "time", "start_time") ??
                      (duration !== null ? `${duration} min` : NOT_AVAILABLE)}
                  </td>
                  <td className="p-3 text-xs">
                    {metadataText(entity, "location", "venue") ?? NOT_AVAILABLE}
                  </td>
                  <td className="p-3 text-xs">
                    {metadataText(entity, "account", "account_name") ?? NOT_AVAILABLE}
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
        label="Schedule continuity"
        entities={records}
        signals={props.signals}
        selectedId={props.selectedId}
        provenance={props.provenance}
        now={props.now}
      />
    </div>
  );
}
