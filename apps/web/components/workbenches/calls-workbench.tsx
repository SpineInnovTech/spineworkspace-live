"use client";

// Calls Workbench — voice communication from the Common sidebar.
// Call preparation, live notes, transcript, CRM linking, entity extraction, follow-up tasks.
// Part of the zero-juggling contract: one Workbench across every authorized system.

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import type { ProjectionDestination } from "@/lib/projections";
import { ProjectionShell } from "@/components/projections/projection-shell";
import {
  ChevronRight,
  Clock,
  Link2,
  Mic,
  MicOff, 
  PhoneIncoming,
  PhoneMissed,
  PhoneOutgoing,
  Sparkles,
  TrendingUp,
  X} from "lucide-react";

type CallDirection = "inbound" | "outbound" | "missed";
type CallSentiment = "positive" | "neutral" | "negative";

interface CallRecord {
  id: string;
  contact: string;
  contactInitials: string;
  contactRole: string;
  company: string;
  direction: CallDirection;
  duration: string;
  date: string;
  sentiment: CallSentiment;
  talkRatio: { speaker: number; listener: number };
  linkedEntity?: { id: string; name: string; type: string };
  transcriptExcerpt: string;
  twinSummary: string;
  nextSteps: string[];
  topics: string[];
}



const DIR_META: Record<CallDirection, { icon: React.ElementType; label: string; color: string }> = {
  inbound: { icon: PhoneIncoming, label: "Inbound", color: "text-emerald-400" },
  outbound: { icon: PhoneOutgoing, label: "Outbound", color: "text-blue-400" },
  missed: { icon: PhoneMissed, label: "Missed", color: "text-red-400" },
};

const SENTIMENT_META: Record<CallSentiment, { label: string; className: string }> = {
  positive: {
    label: "Positive",
    className: "bg-emerald-500/15 text-emerald-400 border-emerald-500/20",
  },
  neutral: { label: "Neutral", className: "bg-muted text-muted-foreground border-border" },
  negative: { label: "Negative", className: "bg-red-500/15 text-red-400 border-red-500/20" },
};

function CallDetailPanel({ call, onClose }: { call: CallRecord; onClose: () => void }) {
  return (
    <aside className="hidden w-[340px] flex-shrink-0 overflow-y-auto border-l border-border bg-card/70 xl:block">
      <div className="sticky top-0 flex items-center justify-between border-b border-border bg-card px-4 py-3">
        <div>
          <p className="text-sm font-semibold">{call.contact}</p>
          <p className="text-xs text-muted-foreground">
            {call.contactRole} · {call.company}
          </p>
        </div>
        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={onClose}>
          <X className="h-3.5 w-3.5" />
        </Button>
      </div>
      <div className="flex flex-col gap-4 p-4">
        {/* Twin summary */}
        <div className="rounded-lg border border-primary/20 bg-primary/5 p-3">
          <div className="mb-1.5 flex items-center gap-2">
            <Sparkles className="h-3.5 w-3.5 text-primary" />
            <p className="text-xs font-semibold text-primary">Call intelligence</p>
          </div>
          <p className="text-xs leading-relaxed text-foreground/90">{call.twinSummary}</p>
        </div>

        {/* Talk ratio */}
        <div>
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
            Talk ratio
          </p>
          <div className="flex items-center gap-3">
            <Mic className="h-3.5 w-3.5 text-primary" />
            <div className="flex flex-1 overflow-hidden rounded-full bg-muted h-2">
              <div
                className="h-2 rounded-full bg-primary transition"
                style={{ width: `${call.talkRatio.speaker}%` }}
              />
            </div>
            <MicOff className="h-3.5 w-3.5 text-muted-foreground" />
          </div>
          <div className="mt-1 flex justify-between text-xs text-muted-foreground">
            <span>You · {call.talkRatio.speaker}%</span>
            <span>Them · {call.talkRatio.listener}%</span>
          </div>
        </div>

        <Separator />

        {/* Topics */}
        <div>
          <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
            Topics covered
          </p>
          <div className="flex flex-wrap gap-1.5">
            {call.topics.map((t) => (
              <Badge key={t} variant="outline" className="text-[10px]">
                {t}
              </Badge>
            ))}
          </div>
        </div>

        {/* Next steps */}
        <div>
          <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
            Extracted next steps
          </p>
          {call.nextSteps.map((step, i) => (
            <div key={i} className="flex items-start gap-2 py-1 text-sm">
              <TrendingUp className="mt-0.5 h-3.5 w-3.5 flex-shrink-0 text-primary/70" />
              {step}
            </div>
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
              {call.transcriptExcerpt}
            </p>
          </div>
        </div>

        {call.linkedEntity && (
          <button className="flex items-center gap-2 rounded-md border border-border bg-muted/30 px-3 py-2 text-sm hover:bg-muted">
            <Link2 className="h-3.5 w-3.5 text-muted-foreground" />
            <span className="font-medium">{call.linkedEntity.name}</span>
            <ChevronRight className="ml-auto h-3.5 w-3.5 text-muted-foreground" />
          </button>
        )}
      </div>
    </aside>
  );
}

const CALLS: CallRecord[] = [];

export function CallsWorkbench({ destination: _destination }: { destination: ProjectionDestination }) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = CALLS.find((c) => c.id === selectedId) ?? null;

  return (
    <ProjectionShell
      breadcrumb={["Communications", "Calls"]}
      title="Calls"
      description="Call records with talk ratio analysis, topic extraction, and AI summaries."
      entity="call"
      projection="table"
      projectionSwitcher={["table", "feed"]}
      activeProjection="table"
      savedViews={["All", "Inbound", "Outbound", "Missed"]}
      selected={
        selected
          ? {
              id: selected.id,
              title: `${selected.contact} · ${selected.company}`,
              type: "call",
              subtitle: selected.date,
            }
          : null
      }
    >
      <div className="-m-6 flex h-[calc(100%+3rem)] overflow-hidden">
        <div className="flex min-w-0 flex-1 flex-col overflow-y-auto">
          {/* Header */}
          <div className="sticky top-0 z-10 grid grid-cols-[2fr_1fr_1fr_1fr_1fr] gap-4 border-b border-border bg-card/80 px-5 py-2.5 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground backdrop-blur">
            <span>Contact</span>
            <span>Direction</span>
            <span>Duration</span>
            <span>Sentiment</span>
            <span>Date</span>
          </div>

          {CALLS.map((call) => {
            const dirMeta = DIR_META[call.direction];
            const DirIcon = dirMeta.icon;
            return (
              <button
                key={call.id}
                onClick={() => setSelectedId(selectedId === call.id ? null : call.id)}
                className={cn(
                  "grid grid-cols-[2fr_1fr_1fr_1fr_1fr] items-center gap-4 border-b border-border px-5 py-3.5 text-left transition-colors hover:bg-muted/50",
                  selectedId === call.id && "bg-accent"
                )}
              >
                <div className="min-w-0 flex items-center gap-3">
                  <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-muted text-xs font-bold">
                    {call.contactInitials}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{call.contact}</p>
                    <p className="text-xs text-muted-foreground">
                      {call.contactRole} · {call.company}
                    </p>
                  </div>
                </div>
                <span className={cn("flex items-center gap-1.5 text-sm", dirMeta.color)}>
                  <DirIcon className="h-3.5 w-3.5" />
                  {dirMeta.label}
                </span>
                <span className="flex items-center gap-1.5 text-sm text-muted-foreground">
                  <Clock className="h-3.5 w-3.5" />
                  {call.duration}
                </span>
                <Badge
                  variant="outline"
                  className={cn("w-fit text-[10px]", SENTIMENT_META[call.sentiment].className)}
                >
                  {SENTIMENT_META[call.sentiment].label}
                </Badge>
                <span className="text-sm text-muted-foreground">{call.date}</span>
              </button>
            );
          })}
        </div>

        {selected && <CallDetailPanel call={selected} onClose={() => setSelectedId(null)} />}
      </div>
    </ProjectionShell>
  );
}
