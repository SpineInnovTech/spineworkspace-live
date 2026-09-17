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
  metadataCount,
  metadataDate,
  metadataNumber,
  metadataText,
  signalsForEntity,
} from "./shared";

export interface MeetingsAdapterProps {
  entities: AuthorizedSpineEntity[];
  signals: AuthorizedSignal[];
  provenance: AuthorizedWorkbenchProvenance;
  selectedId: string | null;
  onSelect: (entityId: string) => void;
  now: Date;
}

const TYPE_TONE: Record<string, string> = {
  qbr: "bg-emerald-500/10 text-emerald-600 border-emerald-500/30 dark:text-emerald-400",
  ebr: "bg-amber-500/10 text-amber-600 border-amber-500/30 dark:text-amber-400",
  "check-in": "bg-sky-500/10 text-sky-600 border-sky-500/30 dark:text-sky-400",
  onboarding: "bg-violet-500/10 text-violet-600 border-violet-500/30 dark:text-violet-400",
  training: "bg-sky-500/10 text-sky-600 border-sky-500/30 dark:text-sky-400",
  internal: "bg-muted text-muted-foreground border-border",
};

function meetingStart(entity: AuthorizedSpineEntity): Date | null {
  return metadataDate(
    entity,
    "start_time",
    "startTime",
    "starts_at",
    "startsAt",
    "scheduled_at",
    "scheduledAt",
    "date"
  );
}

function meetingType(entity: AuthorizedSpineEntity): string | null {
  return metadataText(entity, "meeting_type", "meetingType", "type");
}

function typeTone(type: string): string {
  return TYPE_TONE[type.toLowerCase()] ?? "bg-muted text-muted-foreground border-border";
}

function formatDateTime(date: Date): string {
  return date.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export function MeetingsAdapter(props: MeetingsAdapterProps) {
  const meetings = props.entities.filter(
    (entity) => entity.entity_type.toLowerCase() === "meeting"
  );
  if (props.entities.length === 0) {
    return (
      <div role="status" aria-label="Empty Meetings" className="rounded-lg border p-4 text-sm">
        No authorized meetings were returned for this view.
      </div>
    );
  }
  if (meetings.length !== props.entities.length) {
    return (
      <div
        role="status"
        aria-label="Meetings unavailable"
        className="rounded-lg border p-4 text-sm"
      >
        The authorized payload did not contain only meeting records for this view.
      </div>
    );
  }

  const sorted = [...meetings].sort((a, b) => {
    const da = meetingStart(a);
    const db = meetingStart(b);
    if (da === null && db === null) return a.name.localeCompare(b.name);
    if (da === null) return 1;
    if (db === null) return -1;
    return da.getTime() - db.getTime();
  });
  const unscheduled = sorted.filter((entity) => meetingStart(entity) === null).length;
  const upcoming = sorted.filter((entity) => {
    const start = meetingStart(entity);
    return start !== null && start.getTime() >= props.now.getTime();
  }).length;

  return (
    <div className="space-y-4" data-authorized-record-count={meetings.length}>
      <div className="flex items-end justify-between border-b pb-3">
        <div>
          <p className="text-xs font-semibold uppercase">Meeting truth</p>
          <p className="text-sm">
            <span className="font-mono font-semibold">{meetings.length}</span> authorized{" "}
            {meetings.length === 1 ? "meeting" : "meetings"} ·{" "}
            <span className="font-mono font-semibold">{upcoming}</span> upcoming
            {unscheduled > 0 && ` · ${unscheduled} without a start time`}
          </p>
        </div>
      </div>

      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full min-w-[880px] text-left text-sm">
          <thead className="bg-muted/60">
            <tr>
              <th className="p-3">Meeting</th>
              <th className="p-3">Type</th>
              <th className="p-3">When</th>
              <th className="p-3">Duration</th>
              <th className="p-3">Account</th>
              <th className="p-3">Participants</th>
              <th className="p-3">Artifacts</th>
              <th className="p-3">Status</th>
              <th className="p-3">Signals</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {sorted.map((entity) => {
              const start = meetingStart(entity);
              const type = meetingType(entity);
              const duration = metadataNumber(entity, "duration", "duration_minutes");
              const participants = metadataCount(entity, "participants", "attendees");
              const followUps = metadataCount(
                entity,
                "follow_up_tasks",
                "followUpTasks",
                "action_items",
                "actionItems"
              );
              const hasNotes =
                entity.metadata.has_notes === true || entity.metadata.hasNotes === true;
              const hasRecording =
                entity.metadata.has_recording === true || entity.metadata.hasRecording === true;
              const past = start !== null && start.getTime() < props.now.getTime();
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
                  <td className="p-3">
                    {type ? (
                      <span
                        className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${typeTone(type)}`}
                      >
                        {type}
                      </span>
                    ) : (
                      <span className="text-xs text-muted-foreground">{NOT_AVAILABLE}</span>
                    )}
                  </td>
                  <td className={`p-3 text-xs ${past ? "text-muted-foreground" : ""}`}>
                    {start ? (
                      <time dateTime={start.toISOString()}>{formatDateTime(start)}</time>
                    ) : (
                      NOT_AVAILABLE
                    )}
                  </td>
                  <td className="p-3 font-mono text-xs">
                    {duration === null ? NOT_AVAILABLE : `${duration}min`}
                  </td>
                  <td className="p-3 text-muted-foreground">
                    {metadataText(entity, "account_name", "accountName") ?? NOT_AVAILABLE}
                  </td>
                  <td className="p-3 font-mono text-xs">
                    {participants === null ? NOT_AVAILABLE : participants}
                  </td>
                  <td className="p-3 text-xs text-muted-foreground">
                    {[
                      hasNotes && "Notes",
                      hasRecording && "Recording",
                      followUps !== null && followUps > 0 && `${followUps} follow-ups`,
                    ]
                      .filter(Boolean)
                      .join(" · ") || NOT_AVAILABLE}
                  </td>
                  <td className="p-3 text-xs capitalize">{entity.status ?? NOT_AVAILABLE}</td>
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
        label="Meetings continuity"
        entities={meetings}
        signals={props.signals}
        selectedId={props.selectedId}
        provenance={props.provenance}
        now={props.now}
      />
    </div>
  );
}
