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

export interface CalendarAdapterProps {
  entities: AuthorizedSpineEntity[];
  signals: AuthorizedSignal[];
  provenance: AuthorizedWorkbenchProvenance;
  selectedId: string | null;
  onSelect: (entityId: string) => void;
  now: Date;
}

const UNSCHEDULED = "Unscheduled";

const EVENT_TYPE_TONE: Record<string, string> = {
  meeting: "bg-emerald-500/10 text-emerald-600 border-emerald-500/30 dark:text-emerald-400",
  renewal: "bg-sky-500/10 text-sky-600 border-sky-500/30 dark:text-sky-400",
  milestone: "bg-violet-500/10 text-violet-600 border-violet-500/30 dark:text-violet-400",
  "task-due": "bg-amber-500/10 text-amber-600 border-amber-500/30 dark:text-amber-400",
};

function eventStart(entity: AuthorizedSpineEntity): Date | null {
  return metadataDate(
    entity,
    "date",
    "start",
    "start_time",
    "startTime",
    "starts_at",
    "startsAt",
    "scheduled_at",
    "scheduledAt"
  );
}

function dayKey(entity: AuthorizedSpineEntity): string | null {
  for (const key of [
    "date",
    "start",
    "start_time",
    "startTime",
    "starts_at",
    "startsAt",
    "scheduled_at",
    "scheduledAt",
  ]) {
    const raw = entity.metadata[key];
    if (typeof raw === "string") {
      const match = raw.match(/^(\d{4}-\d{2}-\d{2})/);
      if (match) return match[1]!;
    }
  }
  const parsed = eventStart(entity);
  if (!parsed) return null;
  const y = parsed.getFullYear();
  const m = String(parsed.getMonth() + 1).padStart(2, "0");
  const d = String(parsed.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function eventTime(entity: AuthorizedSpineEntity): string | null {
  const raw = metadataText(entity, "time", "start_clock", "startClock");
  if (raw) return raw;
  const parsed = eventStart(entity);
  const rawStart = eventStartRaw(entity);
  if (!parsed || !rawStart || !/T\d{2}:\d{2}/.test(rawStart)) return null;
  return parsed.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
}

function eventStartRaw(entity: AuthorizedSpineEntity): string | null {
  for (const key of [
    "date",
    "start",
    "start_time",
    "startTime",
    "starts_at",
    "startsAt",
    "scheduled_at",
    "scheduledAt",
  ]) {
    const raw = entity.metadata[key];
    if (typeof raw === "string" && raw.trim()) return raw;
  }
  return null;
}

function dayLabel(key: string, now: Date): string {
  const parsed = new Date(`${key}T00:00:00`);
  const todayKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(
    now.getDate()
  ).padStart(2, "0")}`;
  if (key === todayKey) return "Today";
  return parsed.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function CalendarAdapter(props: CalendarAdapterProps) {
  const events = props.entities.filter(
    (entity) => entity.entity_type.toLowerCase() === "event"
  );
  if (props.entities.length === 0) {
    return (
      <div role="status" aria-label="Empty CSM Calendar" className="rounded-lg border p-4 text-sm">
        No authorized events were returned for this view.
      </div>
    );
  }
  if (events.length !== props.entities.length) {
    return (
      <div
        role="status"
        aria-label="CSM Calendar unavailable"
        className="rounded-lg border p-4 text-sm"
      >
        The authorized payload did not contain only event records for this view.
      </div>
    );
  }

  const buckets = new Map<string, AuthorizedSpineEntity[]>();
  const unscheduled: AuthorizedSpineEntity[] = [];
  for (const entity of events) {
    const key = dayKey(entity);
    if (!key) {
      unscheduled.push(entity);
      continue;
    }
    const bucket = buckets.get(key) ?? [];
    bucket.push(entity);
    buckets.set(key, bucket);
  }
  const days = [...buckets.keys()].sort();
  for (const bucket of buckets.values()) {
    bucket.sort(
      (a, b) =>
        (eventStart(a)?.getTime() ?? Number.MAX_SAFE_INTEGER) -
        (eventStart(b)?.getTime() ?? Number.MAX_SAFE_INTEGER)
    );
  }
  unscheduled.sort((a, b) => a.name.localeCompare(b.name));

  return (
    <div className="space-y-4" data-authorized-record-count={events.length}>
      <div className="flex items-end justify-between border-b pb-3">
        <div>
          <p className="text-xs font-semibold uppercase">Schedule truth</p>
          <p className="text-sm">
            <span className="font-mono font-semibold">{events.length}</span> authorized{" "}
            {events.length === 1 ? "event" : "events"} across{" "}
            <span className="font-mono font-semibold">{days.length}</span>{" "}
            {days.length === 1 ? "day" : "days"}
            {unscheduled.length > 0 && ` · ${unscheduled.length} without a date`}
          </p>
        </div>
      </div>

      <div className="space-y-5">
        {days.map((key) => (
          <section key={key} aria-label={dayLabel(key, props.now)}>
            <header className="mb-2 flex items-center gap-2">
              <h3 className="text-xs font-semibold uppercase tracking-wider">
                {dayLabel(key, props.now)}
              </h3>
              <span className="font-mono text-xs text-muted-foreground">
                {buckets.get(key)?.length ?? 0}
              </span>
            </header>
            <ol className="ml-2 space-y-2 border-l-2 border-border pl-4">
              {(buckets.get(key) ?? []).map((entity) => (
                <EventRow
                  key={entity.id}
                  entity={entity}
                  signals={props.signals}
                  selectedId={props.selectedId}
                  onSelect={props.onSelect}
                />
              ))}
            </ol>
          </section>
        ))}

        {unscheduled.length > 0 && (
          <section aria-label={UNSCHEDULED}>
            <header className="mb-2 flex items-center gap-2">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                {UNSCHEDULED}
              </h3>
              <span className="font-mono text-xs text-muted-foreground">
                {unscheduled.length}
              </span>
            </header>
            <ol className="ml-2 space-y-2 border-l-2 border-dashed border-border pl-4">
              {unscheduled.map((entity) => (
                <EventRow
                  key={entity.id}
                  entity={entity}
                  signals={props.signals}
                  selectedId={props.selectedId}
                  onSelect={props.onSelect}
                />
              ))}
            </ol>
          </section>
        )}
      </div>

      <ContinuityRail
        label="Calendar continuity"
        entities={events}
        signals={props.signals}
        selectedId={props.selectedId}
        provenance={props.provenance}
        now={props.now}
      />
    </div>
  );
}

function EventRow({
  entity,
  signals,
  selectedId,
  onSelect,
}: {
  entity: AuthorizedSpineEntity;
  signals: AuthorizedSignal[];
  selectedId: string | null;
  onSelect: (entityId: string) => void;
}) {
  const type = metadataText(entity, "event_type", "eventType", "type");
  const time = eventTime(entity);
  const duration = metadataNumber(entity, "duration", "duration_minutes");
  const account = metadataText(entity, "account_name", "accountName");
  const attendees = metadataCount(entity, "attendees", "participants");
  return (
    <li>
      <article className="flex items-center gap-3 rounded-lg border bg-card p-3">
        <button
          type="button"
          aria-label={`Select ${entity.name}`}
          aria-pressed={selectedId === entity.id}
          className="min-w-0 flex-1 text-left font-medium focus-visible:ring-2"
          onClick={() => onSelect(entity.id)}
        >
          {entity.name}
        </button>
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          {time && <span className="font-mono">{time}</span>}
          {duration !== null && <span className="font-mono">{duration}min</span>}
          {account && <span className="truncate">{account}</span>}
          {attendees !== null && <span>{attendees} attendees</span>}
        </div>
        {type && (
          <span
            className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${
              EVENT_TYPE_TONE[type.toLowerCase()] ??
              "bg-muted text-muted-foreground border-border"
            }`}
          >
            {type}
          </span>
        )}
        <SignalPill signals={signalsForEntity(entity, signals)} />
      </article>
    </li>
  );
}
