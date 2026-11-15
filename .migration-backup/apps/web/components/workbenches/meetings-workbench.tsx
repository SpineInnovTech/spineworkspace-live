"use client";

// Meetings Workbench — meeting OS from the Common sidebar.
// Preparation, briefing, live assistance, recording, transcript, action extraction, follow-ups.
// Part of the zero-juggling contract: one Workbench across every authorized system.

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import type { ProjectionDestination } from "@/lib/projections";
import { ProjectionShell } from "@/components/projections/projection-shell";
import {
  Check,
  ChevronRight,
  Clock,
  FileText,
  Link2,
  Mic,
  Plus,
  Sparkles,
  Users,
  X} from "lucide-react";

interface MeetingRecord {
  id: string;
  title: string;
  date: string;
  duration: string;
  attendeeCount: number;
  attendees: { name: string; initials: string; role: string }[];
  linkedEntity?: { id: string; name: string; type: string };
  summary: string;
  decisions: string[];
  actionItems: { text: string; owner: string; done: boolean }[];
  transcriptExcerpt: string;
  sentiment: "positive" | "neutral" | "negative";
}



const SENTIMENT_META = {
  positive: {
    label: "Positive",
    className: "bg-emerald-500/15 text-emerald-400 border-emerald-500/20",
  },
  neutral: { label: "Neutral", className: "bg-muted text-muted-foreground border-border" },
  negative: { label: "Negative", className: "bg-red-500/15 text-red-400 border-red-500/20" },
};

function MeetingDetail({ meeting, onClose }: { meeting: MeetingRecord; onClose: () => void }) {
  const [actions, setActions] = useState(meeting.actionItems);
  return (
    <aside className="hidden w-[340px] flex-shrink-0 overflow-y-auto border-l border-border bg-card/70 xl:block">
      <div className="sticky top-0 flex items-center justify-between border-b border-border bg-card px-4 py-3">
        <p className="text-sm font-semibold truncate pr-4">{meeting.title}</p>
        <Button variant="ghost" size="icon" className="h-7 w-7 flex-shrink-0" onClick={onClose}>
          <X className="h-3.5 w-3.5" />
        </Button>
      </div>
      <div className="flex flex-col gap-4 p-4">
        {/* Summary */}
        <div className="rounded-lg border border-primary/20 bg-primary/5 p-3">
          <div className="mb-1.5 flex items-center gap-2">
            <Sparkles className="h-3.5 w-3.5 text-primary" />
            <p className="text-xs font-semibold text-primary">AI Summary</p>
            <Badge
              variant="outline"
              className={cn("ml-auto text-[10px]", SENTIMENT_META[meeting.sentiment].className)}
            >
              {SENTIMENT_META[meeting.sentiment].label}
            </Badge>
          </div>
          <p className="text-xs leading-relaxed text-foreground/90">{meeting.summary}</p>
        </div>
        {/* Decisions */}
        <div>
          <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
            Decisions
          </p>
          {meeting.decisions.map((d, i) => (
            <div key={i} className="flex items-start gap-2 py-1 text-sm">
              <Check className="mt-0.5 h-3.5 w-3.5 flex-shrink-0 text-primary" />
              {d}
            </div>
          ))}
        </div>
        <Separator />
        {/* Action items */}
        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
              Action items
            </p>
            <Button size="sm" variant="ghost" className="h-6 gap-1 text-xs">
              <Plus className="h-3 w-3" />
              Add
            </Button>
          </div>
          {actions.map((a, i) => (
            <button
              key={i}
              onClick={() =>
                setActions((prev) => prev.map((x, j) => (j === i ? { ...x, done: !x.done } : x)))
              }
              className={cn(
                "flex w-full items-start gap-2 rounded-md px-2 py-1.5 text-left text-sm hover:bg-muted",
                a.done && "opacity-50"
              )}
            >
              <div
                className={cn(
                  "mt-0.5 flex h-4 w-4 flex-shrink-0 items-center justify-center rounded border",
                  a.done ? "border-primary bg-primary" : "border-muted-foreground/40"
                )}
              >
                {a.done && <Check className="h-2.5 w-2.5 text-white" />}
              </div>
              <span className={cn("flex-1 leading-snug", a.done && "line-through")}>{a.text}</span>
              <span className="flex-shrink-0 text-xs text-muted-foreground">
                {a.owner.split(" ")[0]}
              </span>
            </button>
          ))}
        </div>
        <Separator />
        {/* Transcript excerpt */}
        <div>
          <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
            Transcript excerpt
          </p>
          <div className="rounded-lg border border-border bg-background p-3">
            <p className="whitespace-pre-line text-xs leading-relaxed text-foreground/80">
              {meeting.transcriptExcerpt}
            </p>
          </div>
        </div>
        {meeting.linkedEntity && (
          <button className="flex items-center gap-2 rounded-md border border-border bg-muted/30 px-3 py-2 text-sm hover:bg-muted">
            <Link2 className="h-3.5 w-3.5 text-muted-foreground" />
            <span className="font-medium">{meeting.linkedEntity.name}</span>
            <ChevronRight className="ml-auto h-3.5 w-3.5 text-muted-foreground" />
          </button>
        )}
      </div>
    </aside>
  );
}

const MEETINGS: MeetingRecord[] = [];

export function MeetingsWorkbench({ destination: _destination }: { destination: ProjectionDestination }) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = MEETINGS.find((m) => m.id === selectedId) ?? null;

  return (
    <ProjectionShell
      breadcrumb={["Communications", "Meetings"]}
      title="Meetings"
      description="Meeting records with AI summaries, decisions, and extracted action items."
      entity="meeting"
      projection="table"
      projectionSwitcher={["table", "feed"]}
      activeProjection="table"
      savedViews={["All", "My meetings", "With action items"]}
      selected={
        selected
          ? { id: selected.id, title: selected.title, type: "meeting", subtitle: selected.date }
          : null
      }
    >
      <div className="-m-6 flex h-[calc(100%+3rem)] overflow-hidden">
        <div className="flex min-w-0 flex-1 flex-col overflow-y-auto">
          {/* Table header */}
          <div className="sticky top-0 z-10 grid grid-cols-[2fr_1fr_1fr_1fr_auto] gap-4 border-b border-border bg-card/80 px-5 py-2.5 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground backdrop-blur">
            <span>Meeting</span>
            <span>Date</span>
            <span>Duration</span>
            <span>Sentiment</span>
            <span />
          </div>

          {MEETINGS.map((mtg) => (
            <button
              key={mtg.id}
              onClick={() => setSelectedId(selectedId === mtg.id ? null : mtg.id)}
              className={cn(
                "grid grid-cols-[2fr_1fr_1fr_1fr_auto] items-center gap-4 border-b border-border px-5 py-3.5 text-left transition-colors hover:bg-muted/50",
                selectedId === mtg.id && "bg-accent"
              )}
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-medium">{mtg.title}</p>
                <p className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground">
                  <Users className="h-3 w-3" />
                  {mtg.attendeeCount} attendees
                  {mtg.linkedEntity && (
                    <span className="ml-2 flex items-center gap-1">
                      <Link2 className="h-3 w-3" />
                      {mtg.linkedEntity.name}
                    </span>
                  )}
                </p>
              </div>
              <span className="text-sm text-muted-foreground">{mtg.date}</span>
              <span className="flex items-center gap-1 text-sm text-muted-foreground">
                <Clock className="h-3.5 w-3.5" />
                {mtg.duration}
              </span>
              <Badge
                variant="outline"
                className={cn("w-fit text-[10px]", SENTIMENT_META[mtg.sentiment].className)}
              >
                {SENTIMENT_META[mtg.sentiment].label}
              </Badge>
              <div className="flex items-center gap-1">
                <Button size="sm" variant="ghost" className="h-7 gap-1 text-xs">
                  <FileText className="h-3.5 w-3.5" />
                  Notes
                </Button>
                <Button size="sm" variant="ghost" className="h-7 gap-1 text-xs">
                  <Mic className="h-3.5 w-3.5" />
                  Transcript
                </Button>
              </div>
            </button>
          ))}
        </div>

        {selected && <MeetingDetail meeting={selected} onClose={() => setSelectedId(null)} />}
      </div>
    </ProjectionShell>
  );
}
