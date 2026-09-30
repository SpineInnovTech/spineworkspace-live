"use client";

// Calendar Workbench — multi-provider scheduling from the Common sidebar.
// AI scheduling, meeting prep, agenda generation, follow-up generation, linked entities.
// Part of the zero-juggling contract: one Workbench across every authorized system.

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import type { ProjectionDestination } from "@/lib/projections";
import { ProjectionShell } from "@/components/projections/projection-shell";
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock,
  Link2,
  MapPin,
  Plus,
  Sparkles,
  Users,
  Video,
  X,
} from "lucide-react";

// ─── Types ────────────────────────────────────────────────────────────────────

type EventType = "meeting" | "call" | "focus" | "review" | "external";

interface CalendarEvent {
  id: string;
  title: string;
  type: EventType;
  date: string; // ISO date string "2026-07-XX"
  startTime: string;
  endTime: string;
  location: string;
  attendees: { name: string; initials: string; role: string; external?: boolean }[];
  linkedEntity?: { id: string; name: string; type: string };
  description: string;
  twinBrief: string;
  twinActions: string[];
  isVideo: boolean;
}

// ─── Mock Data: July 2026 ─────────────────────────────────────────────────────

const EVENTS: CalendarEvent[] = [
  {
    id: "EVT-001",
    title: "Acme Corp — Q4 Renewal Alignment",
    type: "meeting",
    date: "2026-07-28",
    startTime: "10:00",
    endTime: "10:45",
    location: "Zoom",
    isVideo: true,
    attendees: [
      { name: "Sarah Kimura", initials: "SK", role: "VP Procurement · Acme", external: true },
      { name: "Nirmal Prince", initials: "NP", role: "CEO · SpineWorkspace" },
      { name: "Marcus Webb", initials: "MW", role: "AE · SpineWorkspace" },
    ],
    linkedEntity: { id: "DEA-882", name: "Enterprise Renewal $480k", type: "Deal" },
    description:
      "Alignment call to finalise Q4 renewal terms. Key items: SLA clause, 3-year pricing structure, and legal sign-off timeline.",
    twinBrief:
      "Acme's health score is 74. Last interaction 8 days ago. Sarah wants SLA sign-off and multi-year pricing confirmed today. Recommend going in with legal update + concrete pricing sheet. Deal value at stake: $480k.",
    twinActions: [
      "Share updated pricing deck before call",
      "Confirm legal status of SLA clause",
      "Prepare 3-year comparison table",
    ],
  },
  {
    id: "EVT-002",
    title: "Q3 Pipeline Review",
    type: "review",
    date: "2026-07-28",
    startTime: "14:00",
    endTime: "15:00",
    location: "Boardroom A",
    isVideo: false,
    attendees: [
      { name: "Nirmal Prince", initials: "NP", role: "CEO" },
      { name: "Jordan Lee", initials: "JL", role: "RevOps" },
      { name: "Marcus Webb", initials: "MW", role: "AE" },
      { name: "Arun Rivera", initials: "AR", role: "Head of Marketing" },
    ],
    linkedEntity: { id: "RPT-221", name: "Q3 Pipeline Report", type: "Report" },
    description:
      "Internal pipeline review ahead of board prep. Focus on the $380k gap and acceleration strategy for Q3 close.",
    twinBrief:
      "Pipeline gap is $380k across 3 at-risk deals: Bravo ($180k), Delta ($120k), Summit ($80k). Bravo is most recoverable. Delta needs champion re-mapping. Prepare deal-by-deal status for each AE.",
    twinActions: [
      "Pull latest pipeline report from Spine",
      "Prepare deal-by-deal risk summary",
      "Identify Q3 acceleration options",
    ],
  },
  {
    id: "EVT-003",
    title: "Deep work: Board deck preparation",
    type: "focus",
    date: "2026-07-29",
    startTime: "09:00",
    endTime: "11:00",
    location: "Remote",
    isVideo: false,
    attendees: [{ name: "Nirmal Prince", initials: "NP", role: "CEO" }],
    description: "Blocked time for Q3 board deck preparation. No meetings.",
    twinBrief:
      "Board meeting is Thursday. Key slides needed: financial performance, pipeline summary, product roadmap, and hiring plan. Twin can draft the pipeline and financial slides if approved.",
    twinActions: [
      "Draft pipeline slide from current data",
      "Prepare financial summary table",
      "Suggest roadmap highlights",
    ],
  },
  {
    id: "EVT-004",
    title: "Delta Tech — Technical Architecture Review",
    type: "call",
    date: "2026-07-29",
    startTime: "14:00",
    endTime: "15:00",
    location: "Google Meet",
    isVideo: true,
    attendees: [
      { name: "Raj Mehta", initials: "RM", role: "CTO · Delta Tech", external: true },
      { name: "You", initials: "NP", role: "CEO" },
    ],
    linkedEntity: { id: "DEA-771", name: "New Business $120k", type: "Deal" },
    description:
      "Technical review of integration architecture. Delta needs Kafka connector, EU data residency, and SOC 2 confirmation.",
    twinBrief:
      "Raj Mehta has 3 specific technical requirements. All are available on the platform. Have our Solutions team confirm Kafka connector availability. Send SOC 2 report before the call. This meeting is the deciding factor for their procurement sign-off.",
    twinActions: [
      "Send SOC 2 report to Raj before call",
      "Confirm Kafka connector support",
      "Prepare EU data residency statement",
    ],
  },
  {
    id: "EVT-005",
    title: "Bravo Industries — Pricing Discussion",
    type: "call",
    date: "2026-07-30",
    startTime: "11:00",
    endTime: "11:30",
    location: "Zoom",
    isVideo: true,
    attendees: [
      { name: "Marcus Webb", initials: "MW", role: "AE" },
      { name: "Bravo Industries CFO", initials: "BI", role: "CFO · Bravo", external: true },
    ],
    linkedEntity: { id: "DEA-771", name: "Bravo Industries $180k", type: "Deal" },
    description:
      "CFO-level pricing discussion. Goal: overcome budget objection without discounting. Position Business Case ROI.",
    twinBrief:
      "Bravo's CFO is pushing back on the $180k ACV. The deal is at risk. Do not lead with a discount — lead with the Business Case ROI document. If they insist, explore phased rollout at $60k/phase rather than a flat discount.",
    twinActions: [
      "Share CFO Business Case document",
      "Prepare phased rollout pricing option",
      "Coach Marcus on objection handling",
    ],
  },
  {
    id: "EVT-006",
    title: "Board Meeting",
    type: "external",
    date: "2026-07-31",
    startTime: "09:00",
    endTime: "12:00",
    location: "HQ Conference Room",
    isVideo: false,
    attendees: [
      { name: "Board Members", initials: "BM", role: "Board · SpineWorkspace", external: true },
      { name: "Nirmal Prince", initials: "NP", role: "CEO" },
    ],
    description:
      "Q3 board meeting. Financial review, pipeline outlook, product roadmap update, hiring plan discussion.",
    twinBrief:
      "Board is expecting Q3 pipeline summary, financial performance, and product roadmap. Deck preparation is in progress. Twin recommends reviewing slides 24 hours in advance for factual accuracy. Key metric to highlight: 22% YoY ARR growth.",
    twinActions: [
      "Review board deck for accuracy",
      "Prepare Q3 ARR talking points",
      "Confirm slide deck with CFO",
    ],
  },
  {
    id: "EVT-007",
    title: "1:1 — Marcus Webb",
    type: "meeting",
    date: "2026-07-30",
    startTime: "15:00",
    endTime: "15:30",
    location: "Video Call",
    isVideo: true,
    attendees: [
      { name: "Marcus Webb", initials: "MW", role: "AE" },
      { name: "Nirmal Prince", initials: "NP", role: "CEO" },
    ],
    description:
      "Regular 1:1 with Marcus. Review Bravo deal strategy, pipeline status, Q3 close plan.",
    twinBrief:
      "Marcus has 3 deals in late stages: Bravo ($180k at risk), Pinnacle ($240k at closing), Summit ($80k delayed). The 1:1 should focus on unblocking Bravo and celebrating Pinnacle progress. Twin can prepare a one-page deal status summary for the meeting.",
    twinActions: [
      "Prepare deal status summary for Marcus",
      "Flag Bravo Industries risk specifically",
      "Suggest talking points for Bravo objection handling",
    ],
  },
  {
    id: "EVT-008",
    title: "Customer Webinar: SpineWorkspace 2.0 Launch",
    type: "external",
    date: "2026-07-25",
    startTime: "16:00",
    endTime: "17:00",
    location: "Zoom Webinar",
    isVideo: true,
    attendees: [
      { name: "All Customers", initials: "CU", role: "Customers", external: true },
      { name: "Arun Rivera", initials: "AR", role: "Marketing" },
      { name: "Nirmal Prince", initials: "NP", role: "CEO" },
    ],
    description:
      "Launch webinar for SpineWorkspace 2.0. Live demo, Q&A, and product roadmap reveal.",
    twinBrief:
      "This is a critical brand moment. 240 registrations. Key talking points: AI-native operations, Twin Co-worker, Spine knowledge graph. Recommend having live demo environment ready 2 hours early.",
    twinActions: [
      "Prepare live demo environment",
      "Review webinar talking points",
      "Brief customer success on post-webinar follow-up",
    ],
  },
];

// ─── Helpers ──────────────────────────────────────────────────────────────────

const EVENT_TYPE_META: Record<EventType, { color: string; bg: string; label: string }> = {
  meeting: { color: "text-blue-400", bg: "bg-blue-500/20", label: "Meeting" },
  call: { color: "text-emerald-400", bg: "bg-emerald-500/20", label: "Call" },
  focus: { color: "text-violet-400", bg: "bg-violet-500/20", label: "Focus" },
  review: { color: "text-amber-400", bg: "bg-amber-500/20", label: "Review" },
  external: { color: "text-orange-400", bg: "bg-orange-500/20", label: "External" },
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

// ─── Event Detail Panel ───────────────────────────────────────────────────────

function EventDetailPanel({ event, onClose }: { event: CalendarEvent; onClose: () => void }) {
  const meta = EVENT_TYPE_META[event.type];

  return (
    <div className="flex h-full flex-col bg-card border-l border-border">
      {/* Header */}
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
              {event.startTime} – {event.endTime}
            </span>
            <span className="flex items-center gap-1">
              {event.isVideo ? <Video className="h-3 w-3" /> : <MapPin className="h-3 w-3" />}
              {event.location}
            </span>
          </div>
        </div>
        <Button variant="ghost" size="icon" className="h-7 w-7 flex-shrink-0" onClick={onClose}>
          <X className="h-4 w-4" />
        </Button>
      </div>

      <div className="flex flex-col gap-4 overflow-y-auto p-4">
        {/* Twin brief */}
        <div className="rounded-lg border border-primary/25 bg-primary/5 p-3.5">
          <div className="mb-2 flex items-center gap-2">
            <Sparkles className="h-3.5 w-3.5 text-primary" />
            <p className="text-xs font-semibold text-primary">Pre-meeting brief</p>
          </div>
          <p className="text-sm leading-relaxed text-foreground/90">{event.twinBrief}</p>
          <div className="mt-3 flex flex-col gap-1.5">
            {event.twinActions.map((action, i) => (
              <div key={i} className="flex items-center gap-2 text-xs text-muted-foreground">
                <div className="h-1.5 w-1.5 flex-shrink-0 rounded-full bg-primary/50" />
                {action}
              </div>
            ))}
          </div>
        </div>

        {/* Attendees */}
        <div>
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
            Attendees · {event.attendees.length}
          </p>
          <div className="flex flex-col gap-1.5">
            {event.attendees.map((att) => (
              <div key={att.name} className="flex items-center gap-2.5">
                <div className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full bg-muted text-[11px] font-bold">
                  {att.initials}
                </div>
                <div>
                  <p className="text-sm font-medium">{att.name}</p>
                  <p className="text-xs text-muted-foreground">{att.role}</p>
                </div>
                {att.external && (
                  <Badge variant="outline" className="ml-auto text-[10px]">
                    External
                  </Badge>
                )}
              </div>
            ))}
          </div>
        </div>

        <Separator />

        {/* Description */}
        {event.description && (
          <div>
            <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
              Notes
            </p>
            <p className="text-sm leading-relaxed text-foreground/85">{event.description}</p>
          </div>
        )}

        {/* Linked entity */}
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

        {/* Actions */}
        <div className="flex gap-2 pt-2">
          <Button size="sm" className="flex-1 gap-1.5 text-xs">
            {event.isVideo && <Video className="h-3.5 w-3.5" />}
            Join
          </Button>
          <Button size="sm" variant="outline" className="gap-1.5 text-xs">
            Edit
          </Button>
        </div>
      </div>
    </div>
  );
}

// ─── Month Grid ────────────────────────────────────────────────────────────────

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
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];

  // Pad to full weeks
  while (cells.length % 7 !== 0) cells.push(null);

  return (
    <div className="flex flex-col flex-1">
      {/* Day headers */}
      <div className="grid grid-cols-7 border-b border-border">
        {DAYS_OF_WEEK.map((d) => (
          <div key={d} className="py-2 text-center text-[11px] font-semibold text-muted-foreground">
            {d}
          </div>
        ))}
      </div>

      {/* Cells */}
      <div className="grid flex-1 grid-cols-7" style={{ gridAutoRows: "1fr" }}>
        {cells.map((day, idx) => {
          if (day === null) {
            return (
              <div
                key={`empty-${idx}`}
                className="border-r border-b border-border bg-muted/10 last:border-r-0"
              />
            );
          }
          const dateStr = formatDate(year, month, day);
          const dayEvents = events.filter((e) => e.date === dateStr);
          const isToday = dateStr === today;
          const isSelected = dateStr === selectedDate;

          return (
            <button
              key={dateStr}
              onClick={() => onSelectDate(dateStr)}
              className={cn(
                "group relative flex flex-col items-start border-r border-b border-border p-1.5 text-left transition-colors",
                (idx + 1) % 7 === 0 && "border-r-0",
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
                {dayEvents.slice(0, 3).map((ev) => {
                  const meta = EVENT_TYPE_META[ev.type];
                  return (
                    <div
                      key={ev.id}
                      className={cn(
                        "flex items-center gap-1 rounded px-1 py-0.5 text-[10px] font-medium truncate w-full",
                        meta.bg,
                        meta.color
                      )}
                    >
                      <span className="truncate">
                        {ev.startTime} {ev.title}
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

// ─── Day Events List ──────────────────────────────────────────────────────────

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
  const dayEvents = events.filter((e) => e.date === date);
  const [y, m, d] = date.split("-").map(Number);
  const label = `${DAYS_OF_WEEK[new Date(y, m - 1, d).getDay()]}, ${MONTH_NAMES[m - 1]} ${d}`;

  return (
    <div className="flex w-[260px] flex-shrink-0 flex-col border-r border-border">
      <div className="border-b border-border px-4 py-3">
        <p className="text-sm font-semibold">{label}</p>
        <p className="text-xs text-muted-foreground">{dayEvents.length} events</p>
      </div>
      <div className="flex-1 overflow-y-auto">
        {dayEvents.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-2 py-12 px-4">
            <CalendarDays className="h-8 w-8 text-muted-foreground/30" />
            <p className="text-center text-sm text-muted-foreground">No events scheduled</p>
          </div>
        ) : (
          <div className="flex flex-col gap-1 p-2">
            {dayEvents.map((ev) => {
              const meta = EVENT_TYPE_META[ev.type];
              return (
                <button
                  key={ev.id}
                  onClick={() => onSelect(ev.id)}
                  className={cn(
                    "flex items-start gap-2.5 rounded-lg border p-3 text-left transition-colors",
                    selectedId === ev.id
                      ? "border-primary/40 bg-accent"
                      : "border-border hover:bg-muted/50"
                  )}
                >
                  <div className={cn("mt-0.5 h-2 w-2 flex-shrink-0 rounded-full", meta.bg)} />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium leading-snug">{ev.title}</p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {ev.startTime} – {ev.endTime}
                    </p>
                    <div className="mt-1 flex items-center gap-1">
                      <Users className="h-3 w-3 text-muted-foreground" />
                      <span className="text-xs text-muted-foreground">
                        {ev.attendees.length} attendees
                      </span>
                    </div>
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

// ─── Main ─────────────────────────────────────────────────────────────────────

export function CalendarWorkbench({ destination }: { destination: ProjectionDestination }) {
  const now = new Date();
  const [year, setYear] = useState(2026);
  const [month, setMonth] = useState(6); // July = 6
  const [selectedDate, setSelectedDate] = useState<string | null>("2026-07-28");
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);

  const selectedEvent = EVENTS.find((e) => e.id === selectedEventId) ?? null;

  const prevMonth = () => {
    if (month === 0) {
      setMonth(11);
      setYear((y) => y - 1);
    } else setMonth((m) => m - 1);
  };
  const nextMonth = () => {
    if (month === 11) {
      setMonth(0);
      setYear((y) => y + 1);
    } else setMonth((m) => m + 1);
  };

  const selectedDateEvents = selectedDate ? EVENTS.filter((e) => e.date === selectedDate) : [];
  const selectedDateEventsSelected = selectedEvent
    ? {
        id: selectedEvent.id,
        title: selectedEvent.title,
        type: selectedEvent.type,
        subtitle: `${selectedEvent.startTime} – ${selectedEvent.endTime}`,
      }
    : null;

  return (
    <ProjectionShell
      breadcrumb={["Communications", "Calendar"]}
      title="Calendar"
      description="Your schedule, enriched with pre-meeting briefs and linked entities from Spine."
      entity="event"
      projection="calendar"
      projectionSwitcher={["calendar", "table"]}
      activeProjection="calendar"
      savedViews={["Month", "Week", "My events"]}
      selected={selectedDateEventsSelected}
    >
      <div className="-m-6 flex h-[calc(100%+3rem)] flex-col overflow-hidden">
        {/* Top nav bar */}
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
              setYear(2026);
              setMonth(6);
              setSelectedDate("2026-07-28");
            }}
          >
            Today
          </Button>
          <div className="flex-1" />
          <Button size="sm" className="gap-1.5 text-xs">
            <Plus className="h-3.5 w-3.5" />
            New event
          </Button>
        </div>

        {/* Body: month grid + day list + event detail */}
        <div className="flex min-h-0 flex-1 overflow-hidden">
          {/* Month grid */}
          <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
            <MonthGrid
              year={year}
              month={month}
              events={EVENTS}
              selectedDate={selectedDate}
              onSelectDate={(d) => {
                setSelectedDate(d);
                setSelectedEventId(null);
              }}
            />
          </div>

          {/* Day list */}
          {selectedDate && (
            <DayEventsList
              date={selectedDate}
              events={EVENTS}
              selectedId={selectedEventId}
              onSelect={setSelectedEventId}
            />
          )}

          {/* Event detail */}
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
