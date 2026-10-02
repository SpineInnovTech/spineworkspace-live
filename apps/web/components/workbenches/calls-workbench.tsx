"use client";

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
  Phone,
  PhoneIncoming,
  PhoneMissed,
  PhoneOutgoing,
  X,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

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
  linkedEntity?: { id: string; name: string; type: string };
}

const DIR_META: Record<CallDirection, { icon: LucideIcon; label: string; color: string }> = {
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
  const dirMeta = DIR_META[call.direction];
  const DirIcon = dirMeta.icon;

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
        <div className="grid grid-cols-2 gap-3 text-xs">
          <div>
            <p className="text-[11px] uppercase tracking-wide text-muted-foreground">Direction</p>
            <div className={cn("mt-0.5 flex items-center gap-1 font-medium", dirMeta.color)}>
              <DirIcon className="h-3 w-3" /> {dirMeta.label}
            </div>
          </div>
          <div>
            <p className="text-[11px] uppercase tracking-wide text-muted-foreground">Duration</p>
            <div className="mt-0.5 flex items-center gap-1 font-medium">
              <Clock className="h-3 w-3 text-muted-foreground" /> {call.duration}
            </div>
          </div>
          <div>
            <p className="text-[11px] uppercase tracking-wide text-muted-foreground">Sentiment</p>
            <Badge variant="outline" className={cn("mt-0.5 text-[10px]", SENTIMENT_META[call.sentiment].className)}>
              {SENTIMENT_META[call.sentiment].label}
            </Badge>
          </div>
          <div>
            <p className="text-[11px] uppercase tracking-wide text-muted-foreground">Date</p>
            <div className="mt-0.5 text-sm font-medium">{call.date}</div>
          </div>
        </div>

        {call.linkedEntity && (
          <>
            <Separator />
            <button className="flex items-center gap-2 rounded-md border border-border bg-muted/30 px-3 py-2 text-sm hover:bg-muted">
              <Link2 className="h-3.5 w-3.5 text-muted-foreground" />
              <span className="font-medium">{call.linkedEntity.name}</span>
              <ChevronRight className="ml-auto h-3.5 w-3.5 text-muted-foreground" />
            </button>
          </>
        )}
      </div>
    </aside>
  );
}

export function CallsWorkbench({ destination }: { destination: ProjectionDestination }) {
  void destination;

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [calls] = useState<CallRecord[]>([]);
  const selected = calls.find((call) => call.id === selectedId) ?? null;

  return (
    <ProjectionShell
      breadcrumb={["Communications", "Calls"]}
      title="Calls"
      description="Call records from your connected communication systems."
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
          <div className="sticky top-0 z-10 grid grid-cols-[2fr_1fr_1fr_1fr_1fr] gap-4 border-b border-border bg-card/80 px-5 py-2.5 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground backdrop-blur">
            <span>Contact</span>
            <span>Direction</span>
            <span>Duration</span>
            <span>Sentiment</span>
            <span>Date</span>
          </div>

          {calls.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center gap-2 px-6 py-16 text-center">
              <Phone className="h-6 w-6 text-muted-foreground/40" />
              <p className="text-sm text-muted-foreground">No calls yet</p>
              <p className="max-w-sm text-xs text-muted-foreground/70">
                Call activity is not yet connected for this workspace.
              </p>
            </div>
          ) : (
            calls.map((call) => {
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
                  <Badge variant="outline" className={cn("w-fit text-[10px]", SENTIMENT_META[call.sentiment].className)}>
                    {SENTIMENT_META[call.sentiment].label}
                  </Badge>
                  <span className="text-sm text-muted-foreground">{call.date}</span>
                </button>
              );
            })
          )}
        </div>

        {selected && <CallDetailPanel call={selected} onClose={() => setSelectedId(null)} />}
      </div>
    </ProjectionShell>
  );
}
