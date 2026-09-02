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
  Phone,
  PhoneIncoming,
  PhoneMissed,
  PhoneOutgoing,
  Sparkles,
  TrendingUp,
  X,
} from "lucide-react";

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

const CALLS: CallRecord[] = [
  {
    id: "CALL-001",
    contact: "Sarah Kimura",
    contactInitials: "SK",
    contactRole: "VP Procurement",
    company: "Acme Corp",
    direction: "inbound",
    duration: "18:34",
    date: "Jul 28 · 10:00 AM",
    sentiment: "positive",
    talkRatio: { speaker: 35, listener: 65 },
    linkedEntity: { id: "DEA-882", name: "Enterprise Renewal $480k", type: "Deal" },
    transcriptExcerpt:
      'Sarah: "We\'re happy with the 3-year structure at $480k. The only blocker is the SLA language."\n\nNirmal: "I\'ll escalate that today and have something to you by Thursday."\n\nSarah: "Once we have that, we can move to signature."',
    twinSummary:
      "Strong positive call. Sarah confirmed verbal commit to 3-year renewal at $480k/year. SLA clause is the only remaining blocker. Move deal to Verbal Commit stage.",
    nextSteps: [
      "Escalate SLA clause to legal today",
      "Schedule countersign call",
      "Update deal stage",
    ],
    topics: ["Pricing", "SLA", "Renewal Timeline", "Legal"],
  },
  {
    id: "CALL-002",
    contact: "Raj Mehta",
    contactInitials: "RM",
    contactRole: "CTO",
    company: "Delta Tech",
    direction: "outbound",
    duration: "42:10",
    date: "Jul 29 · 2:00 PM",
    sentiment: "neutral",
    talkRatio: { speaker: 50, listener: 50 },
    linkedEntity: { id: "DEA-771", name: "New Business $120k", type: "Deal" },
    transcriptExcerpt:
      'Raj: "We need the Kafka connector documented before procurement sign-off."\n\nNirmal: "Understood. I\'ll have our solutions architect send you the integration spec by end of week."\n\nRaj: "That works. The EU residency confirmation is also critical for our DPO."',
    twinSummary:
      "Technical requirements confirmed. Raj needs Kafka connector docs, EU residency statement, and SOC 2 report. All achievable this week. Deal is on track if deliverables arrive on time.",
    nextSteps: [
      "Send Kafka connector integration spec",
      "Provide EU data residency statement",
      "Forward SOC 2 report",
    ],
    topics: ["Technical Requirements", "EU Compliance", "SOC 2", "Integration"],
  },
  {
    id: "CALL-003",
    contact: "Bravo Industries CFO",
    contactInitials: "BI",
    contactRole: "CFO",
    company: "Bravo Industries",
    direction: "outbound",
    duration: "22:45",
    date: "Jul 30 · 11:00 AM",
    sentiment: "neutral",
    talkRatio: { speaker: 40, listener: 60 },
    linkedEntity: { id: "DEA-771", name: "Bravo Industries $180k", type: "Deal" },
    transcriptExcerpt:
      'CFO: "The $180k number is hard for us to justify to the board right now."\n\nMarcus: "I understand. Can I walk you through the ROI model? Most companies see payback in under 6 months."\n\nCFO: "I\'m open to seeing the numbers."',
    twinSummary:
      "CFO is open but skeptical on $180k ACV. ROI conversation started — positive opening. CFO agreed to review the Business Case document. Follow up within 24 hours.",
    nextSteps: [
      "Send Business Case document today",
      "Schedule follow-up call in 2 days",
      "Loop in AE on next steps",
    ],
    topics: ["Pricing", "ROI", "Budget", "Business Case"],
  },
  {
    id: "CALL-004",
    contact: "Linda Foster",
    contactInitials: "LF",
    contactRole: "Procurement",
    company: "Pinnacle Group",
    direction: "inbound",
    duration: "8:20",
    date: "Mon · 3:30 PM",
    sentiment: "positive",
    talkRatio: { speaker: 30, listener: 70 },
    linkedEntity: { id: "DEA-667", name: "$240k New Business", type: "Deal" },
    transcriptExcerpt:
      'Linda: "Legal has reviewed and we\'re good on all standard terms. Just need the two open items resolved."\n\nNirmal: "I can confirm EU hosting today. Liability cap at 12 months is acceptable."\n\nLinda: "Perfect. We\'ll have the countersigned contract to you by Thursday."',
    twinSummary:
      "Deal very close to signing. Linda confirmed both open items can be resolved quickly. Expect countersigned contract Thursday. Extremely positive signal — close by end of week.",
    nextSteps: ["Confirm EU hosting in writing", "Countersign and return contract by Thursday"],
    topics: ["Contract", "Legal", "Closing"],
  },
  {
    id: "CALL-005",
    contact: "Marcus Webb",
    contactInitials: "MW",
    contactRole: "AE",
    company: "IntegrateWise",
    direction: "outbound",
    duration: "28:00",
    date: "Jul 30 · 3:00 PM",
    sentiment: "positive",
    talkRatio: { speaker: 55, listener: 45 },
    linkedEntity: { id: "RPT-221", name: "Q3 Pipeline Report", type: "Report" },
    transcriptExcerpt:
      'Nirmal: "Let\'s focus on Bravo this week. The CFO responded positively to the ROI approach."\n\nMarcus: "I think we can move it forward if we get the document to them today."\n\nNirmal: "Agreed. Pinnacle is in great shape. Let\'s celebrate that close when it comes."',
    twinSummary:
      "Alignment on deal strategy. Marcus is motivated and has clear next steps for both Bravo and Pinnacle. Good coaching session — morale high despite Q3 pressure.",
    nextSteps: ["Send Bravo Business Case today", "Track Pinnacle countersign status"],
    topics: ["Deal Strategy", "Pipeline", "Coaching"],
  },
];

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
                className="h-2 rounded-full bg-primary transition-all"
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

export function CallsWorkbench({ destination }: { destination: ProjectionDestination }) {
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
