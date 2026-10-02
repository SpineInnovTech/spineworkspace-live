"use client";

// Calendar Workbench — multi-provider scheduling from the Common sidebar.
// Part of the zero-juggling contract: one Workbench across every authorized system.

import { useEffect, useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import type { ProjectionDestination } from "@/lib/projections";
import { ProjectionShell } from "@/components/projections/projection-shell";
import { useCalendarEvents } from "@/lib/hooks/use-data";
import type { SpineEntityRow } from "@/lib/hooks/use-data";
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock,
  Link2,
  Loader2,
  MapPin,
  Plus,
  Users,
  Video,
  X,
} from "lucide-react";

type EventType = "meeting" | "call" | "focus" | "review" | "external" | "event";

interface CalendarAttendee {
  name: string;
  initials: string;
  role?: string;
  external?: boolean;
}

interface CalendarEvent {
  id: string;
  title: string;
  type: EventType;
  date: string;
  startTime: string;
  endTime: string;
  location?: string;
  attendees: CalendarAttendee[];
  linkedEntity?: { id: string; name: string; type: string };
  description?: string;
  isVideo: boolean;
}

const EVENT_TYPE_META: Record<EventType, { color: string; bg: string; label: string }> = {
  meeting: { color: "text-blue-400", bg: "bg-blue-500/20", label: "Meeting" },
  call: { color: "text-emerald-400", bg: "bg-emerald-500/20", label: "Call" },
  focus: { color: "text-violet-400", bg: "bg-violet-500/20", label: "Focus" },
  review: { color: "text-amber-400", bg: "bg-amber-500/20", label: "Review" },
  external: { color: "text-orange-400", bg: "bg-orange-500/20", label: "External" },
  event: { color: "text-slate-400", bg: "bg-slate-500/20", label: "Event" },
};

const DAYS_OF_WEEK = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

function getDaysInMonth(year: number, month: number) {
  return new Date(year, month + 1, 0).getDate();
}

function getFirstDayOfMonth(year: number, month: number) {
  return new Date(year, month, 1).getDay();
}

function formatDate(year: number, month: number, day: number) {
  return `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

function asRecord(value: unknown): Record<string, unknown> | null {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

function stringValue(...values: unknown[]): string | null {
  for (const value of values) {
    if (typeof value === "string" && value.trim().length > 0) {
      return value.trim();
    }
  }
  return null;
}

function booleanValue(...values: unknown[]): boolean | null {
  for (const value of values) {
    if (typeof value === "boolean") {
      return value;
    }
  }
  return null;
}

function extractDate(value: string | null) {
  if (!value) return null;
  if (/^\d{4}-\d{2}-\d{2}/.test(value)) {
    return value.slice(0, 10);
  }
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return null;
  return formatDate(parsed.getFullYear(), parsed.getMonth(), parsed.getDate());
}

function formatClockValue(value: string | null, fallback = "All day") {
  if (!value) return fallback;
  if (/^\d{2}:\d{2}$/.test(value)) return value;
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return value;
  return parsed.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
}

function normalizeEventType(value: string | null): EventType {
  switch (value?.toLowerCase()) {
    case "meeting":
      return "meeting";
    case "call":
    case "video":
      return "call";
    case "focus":
      return "focus";
    case "review":
      return "review";
    case "external":
      return "external";
    default:
      return "event";
  }
}

function toInitials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

function mapAttendees(value: unknown): CalendarAttendee[] {
  if (!Array.isArray(value)) return [];

  return value.flatMap((attendee) => {
    if (typeof attendee === "string" && attendee.trim()) {
      const name = attendee.trim();
      return [{ name, initials: toInitials(name) }];
    }

    const record = asRecord(attendee);
    if (!record) return [];

    const name = stringValue(record.name, record.email);
    if (!name) return [];

    return [
      {
        name,
        initials: stringValue(record.initials) ?? toInitials(name),
        role: stringValue(record.role, record.title) ?? undefined,
        external: booleanValue(record.external, record.isExternal) ?? false,
      },
    ];
  });
}

function mapLinkedEntity(...values: unknown[]) {
  for (const value of values) {
    const record = asRecord(value);
    if (!record) continue;

    const id = stringValue(record.id);
    const name = stringValue(record.name, record.title);
    const type = stringValue(record.type);

    if (id && name && type) {
      return { id, name, type };
    }
  }

  return undefined;
}

function mapCalendarEvent(row: SpineEntityRow): CalendarEvent | null {
  const metadata = asRecord(row.metadata);
  const startRaw = stringValue(
    row.start_time,
    row.startTime,
    row.start_at,
    row.startAt,
    metadata?.start_time,
    metadata?.startTime,
    metadata?.start_at,
    metadata?.startAt
  );
  const endRaw = stringValue(
    row.end_time,
    row.endTime,
    row.end_at,
    row.endAt,
    metadata?.end_time,
    metadata?.endTime,
    metadata?.end_at,
    metadata?.endAt
  );
  const date =
    stringValue(row.date, metadata?.date) ??
    extractDate(startRaw) ??
    extractDate(stringValue(row.updatedAt));

  if (!date) return null;

  const title = stringValue(row.name, row.title, metadata?.title) ?? "Untitled event";
  const eventType = normalizeEventType(
    stringValue(
      row.event_type,
      row.eventType,
      row.category,
      metadata?.event_type,
      metadata?.eventType,
      metadata?.category
    )
  );
  const location =
    stringValue(row.location, metadata?.location, metadata?.meeting_location) ?? undefined;
  const isVideo =
    booleanValue(row.isVideo, metadata?.isVideo, metadata?.video) ??
    Boolean(location && /(zoom|meet|teams|video)/i.test(location));

  return {
    id: row.id,
    title,
    type: eventType,
    date,
    startTime: formatClockValue(startRaw),
    endTime: formatClockValue(endRaw, ""),
    location,
    attendees: mapAttendees((row as Record<string, unknown>).attendees ?? metadata?.attendees),
    linkedEntity: mapLinkedEntity(
      (row as Record<string, unknown>).linkedEntity,
      (row as Record<string, unknown>).linked_entity,
      metadata?.linkedEntity,
      metadata?.linked_entity
    ),
    description:
      stringValue((row as Record<string, unknown>).description, metadata?.description, metadata?.notes) ??
      undefined,
    isVideo,
  };
}

function EventDetailPanel({ event, onClose }: { event: CalendarEvent; onClose: () => void }) {
  const meta = EVENT_TYPE_META[event.type];

  return (
    <div className="flex h-full flex-col bg-card border-l border-border">
      <div className="flex flex-shrink-0 items-start justify-between gap-3 border-b border-border px-5 py-4">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <Badge variant="outline" className={cn("text-[10px]", meta.color, meta.bg, "border-0")}>
              {meta.label}
            </Badge>
          </div>
          <h3 className="mt-1.5 text-base font-semibold leading-snug">{event.title}</h3>
          <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
            <span className="flex items-center gap-1">
              <Clock className="h-3 w-3" />
              {event.startTime}
              {event.endTime ? ` – ${event.endTime}` : ""}
            </span>
            {event.location && (
              <span className="flex items-center gap-1">
                {event.isVideo ? <Video className="h-3 w-3" /> : <MapPin className="h-3 w-3" />}
                {event.location}
              </span>
            )}
          </div>
        </div>
        <Button variant="ghost" size="icon" className="h-7 w-7 flex-shrink-0" onClick={onClose}>
          <X className="h-4 w-4" />
        </Button>
      </div>

      <div className="flex flex-col gap-4 overflow-y-auto p-4">
        {event.attendees.length > 0 && (
          <div>
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
              Attendees · {event.attendees.length}
            </p>
            <div className="flex flex-col gap-1.5">
              {event.attendees.map((attendee) => (
                <div key={`${event.id}-${attendee.name}`} className="flex items-center gap-2.5">
                  <div className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full bg-muted text-[11px] font-bold">
                    {attendee.initials}
                  </div>
                  <div>
                    <p className="text-sm font-medium">{attendee.name}</p>
                    {attendee.role && <p className="text-xs text-muted-foreground">{attendee.role}</p>}
                  </div>
                  {attendee.external && (
                    <Badge variant="outline" className="ml-auto text-[10px]">
                      External
                    </Badge>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {event.attendees.length > 0 && event.description && <Separator />}

        {event.description && (
          <div>
            <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
              Notes
            </p>
            <p className="text-sm leading-relaxed text-foreground/85">{event.description}</p>
          </div>
        )}

        {event.linkedEntity && (
          <div>
            <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
              Linked entity
            </p>
            <button className="flex items-center gap-2 rounded-md border border-border bg-muted/30 px-3 py-2 text-sm hover:bg-muted">
              <Link2 className="h-3.5 w-3.5 text-muted-foreground" />
              <span className="font-medium">{event.linkedEntity.name}</span>
              <span className="text-muted-foreground">· {event.linkedEntity.type}</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function MonthGrid({
  year,
  month,
  events,
  selectedDate,
  onSelectDate,
}: {
  year: number;
  month: number;
  events: CalendarEvent[];
  selectedDate: string | null;
  onSelectDate: (date: string) => void;
}) {
  const daysInMonth = getDaysInMonth(year, month);
  const firstDay = getFirstDayOfMonth(year, month);
  const today = formatDate(new Date().getFullYear(), new Date().getMonth(), new Date().getDate());

  const cells: (number | null)[] = [
    ...Array(firstDay).fill(null),
    ...Array.from({ length: daysInMonth }, (_, index) => index + 1),
  ];

  while (cells.length % 7 !== 0) cells.push(null);

  return (
    <div className="flex flex-col flex-1">
      <div className="grid grid-cols-7 border-b border-border">
        {DAYS_OF_WEEK.map((day) => (
          <div key={day} className="py-2 text-center text-[11px] font-semibold text-muted-foreground">
            {day}
          </div>
        ))}
      </div>

      <div className="grid flex-1 grid-cols-7" style={{ gridAutoRows: "1fr" }}>
        {cells.map((day, index) => {
          if (day === null) {
            return (
              <div
                key={`empty-${index}`}
                className="border-r border-b border-border bg-muted/10 last:border-r-0"
              />
            );
          }

          const dateStr = formatDate(year, month, day);
          const dayEvents = events.filter((event) => event.date === dateStr);
          const isToday = dateStr === today;
          const isSelected = dateStr === selectedDate;

          return (
            <button
              key={dateStr}
              onClick={() => onSelectDate(dateStr)}
              className={cn(
                "group relative flex flex-col items-start border-r border-b border-border p-1.5 text-left transition-colors",
                (index + 1) % 7 === 0 && "border-r-0",
                isSelected ? "bg-accent" : "hover:bg-muted/50"
              )}
            >
              <span
                className={cn(
                  "flex h-6 w-6 items-center justify-center rounded-full text-xs font-medium",
                  isToday && "bg-primary text-primary-foreground font-bold",
                  !isToday && isSelected && "font-semibold text-foreground",
                  !isToday && !isSelected && "text-muted-foreground group-hover:text-foreground"
                )}
              >
                {day}
              </span>
              <div className="mt-0.5 flex w-full flex-col gap-0.5">
                {dayEvents.slice(0, 3).map((event) => {
                  const meta = EVENT_TYPE_META[event.type];
                  return (
                    <div
                      key={event.id}
                      className={cn(
                        "flex items-center gap-1 rounded px-1 py-0.5 text-[10px] font-medium truncate w-full",
                        meta.bg,
                        meta.color
                      )}
                    >
                      <span className="truncate">
                        {event.startTime !== "All day" ? `${event.startTime} ` : ""}
                        {event.title}
                      </span>
                    </div>
                  );
                })}
                {dayEvents.length > 3 && (
                  <span className="text-[10px] text-muted-foreground px-1">
                    +{dayEvents.length - 3} more
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function DayEventsList({
  date,
  events,
  selectedId,
  onSelect,
}: {
  date: string;
  events: CalendarEvent[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}) {
  const dayEvents = events.filter((event) => event.date === date);
  const [year, month, day] = date.split("-").map(Number);
  const label = `${DAYS_OF_WEEK[new Date(year, month - 1, day).getDay()]}, ${MONTH_NAMES[month - 1]} ${day}`;

  return (
    <div className="flex w-[260px] flex-shrink-0 flex-col border-r border-border">
      <div className="border-b border-border px-4 py-3">
        <p className="text-sm font-semibold">{label}</p>
        <p className="text-xs text-muted-foreground">{dayEvents.length} events</p>
      </div>
      <div className="flex-1 overflow-y-auto">
        {dayEvents.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-2 py-12 px-4 text-center">
            <CalendarDays className="h-8 w-8 text-muted-foreground/30" />
            <p className="text-sm text-muted-foreground">
              {events.length === 0 ? "No calendar events yet" : "No events scheduled"}
            </p>
            {events.length === 0 && (
              <p className="text-xs text-muted-foreground/70">
                This calendar is not yet connected, so events will appear here once it is available.
              </p>
            )}
          </div>
        ) : (
          <div className="flex flex-col gap-1 p-2">
            {dayEvents.map((event) => {
              const meta = EVENT_TYPE_META[event.type];
              return (
                <button
                  key={event.id}
                  onClick={() => onSelect(event.id)}
                  className={cn(
                    "flex items-start gap-2.5 rounded-lg border p-3 text-left transition-colors",
                    selectedId === event.id
                      ? "border-primary/40 bg-accent"
                      : "border-border hover:bg-muted/50"
                  )}
                >
                  <div className={cn("mt-0.5 h-2 w-2 flex-shrink-0 rounded-full", meta.bg)} />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium leading-snug">{event.title}</p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {event.startTime}
                      {event.endTime ? ` – ${event.endTime}` : ""}
                    </p>
                    {event.attendees.length > 0 && (
                      <div className="mt-1 flex items-center gap-1">
                        <Users className="h-3 w-3 text-muted-foreground" />
                        <span className="text-xs text-muted-foreground">
                          {event.attendees.length} attendees
                        </span>
                      </div>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export function CalendarWorkbench({ destination: _destination }: { destination: ProjectionDestination }) {
  const today = new Date();
  const todayYear = today.getFullYear();
  const todayMonth = today.getMonth();
  const todayDate = formatDate(todayYear, todayMonth, today.getDate());

  const [year, setYear] = useState(todayYear);
  const [month, setMonth] = useState(todayMonth);
  const [selectedDate, setSelectedDate] = useState<string | null>(todayDate);
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);
  const { data: rawEvents, isLoading } = useCalendarEvents();

  const events = useMemo(
    () => rawEvents.map(mapCalendarEvent).filter((event): event is CalendarEvent => Boolean(event)),
    [rawEvents]
  );

  useEffect(() => {
    if (selectedEventId && !events.some((event) => event.id === selectedEventId)) {
      setSelectedEventId(null);
    }
  }, [events, selectedEventId]);

  const selectedEvent = events.find((event) => event.id === selectedEventId) ?? null;
  const selectedDateEventsSelected = selectedEvent
    ? {
        id: selectedEvent.id,
        title: selectedEvent.title,
        type: selectedEvent.type,
        subtitle: selectedEvent.endTime
          ? `${selectedEvent.startTime} – ${selectedEvent.endTime}`
          : selectedEvent.startTime,
      }
    : null;

  const prevMonth = () => {
    if (month === 0) {
      setMonth(11);
      setYear((currentYear) => currentYear - 1);
    } else {
      setMonth((currentMonth) => currentMonth - 1);
    }
  };

  const nextMonth = () => {
    if (month === 11) {
      setMonth(0);
      setYear((currentYear) => currentYear + 1);
    } else {
      setMonth((currentMonth) => currentMonth + 1);
    }
  };

  return (
    <ProjectionShell
      breadcrumb={["Communications", "Calendar"]}
      title="Calendar"
      description="Your schedule and linked entities from connected calendar sources."
      entity="event"
      projection="calendar"
      projectionSwitcher={["calendar", "table"]}
      activeProjection="calendar"
      savedViews={["Month", "Week", "My events"]}
      selected={selectedDateEventsSelected}
    >
      <div className="-m-6 flex h-[calc(100%+3rem)] flex-col overflow-hidden">
        <div className="flex flex-shrink-0 items-center gap-3 border-b border-border px-5 py-3">
          <div className="flex items-center gap-1">
            <Button variant="ghost" size="icon" className="h-7 w-7" onClick={prevMonth}>
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <h2 className="min-w-[140px] text-center text-sm font-semibold">
              {MONTH_NAMES[month]} {year}
            </h2>
            <Button variant="ghost" size="icon" className="h-7 w-7" onClick={nextMonth}>
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
          <Button
            size="sm"
            variant="outline"
            className="text-xs"
            onClick={() => {
              setYear(todayYear);
              setMonth(todayMonth);
              setSelectedDate(todayDate);
              setSelectedEventId(null);
            }}
          >
            Today
          </Button>
          <div className="flex-1" />
          {isLoading && (
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              Loading calendar…
            </div>
          )}
          <Button size="sm" className="gap-1.5 text-xs" disabled>
            <Plus className="h-3.5 w-3.5" />
            New event
          </Button>
        </div>

        <div className="flex min-h-0 flex-1 overflow-hidden">
          <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
            <MonthGrid
              year={year}
              month={month}
              events={events}
              selectedDate={selectedDate}
              onSelectDate={(date) => {
                setSelectedDate(date);
                setSelectedEventId(null);
              }}
            />
          </div>

          {selectedDate && (
            <DayEventsList
              date={selectedDate}
              events={events}
              selectedId={selectedEventId}
              onSelect={setSelectedEventId}
            />
          )}

          {selectedEvent && (
            <div className="w-[320px] flex-shrink-0 overflow-hidden">
              <EventDetailPanel event={selectedEvent} onClose={() => setSelectedEventId(null)} />
            </div>
          )}
        </div>
      </div>
    </ProjectionShell>
  );
}
