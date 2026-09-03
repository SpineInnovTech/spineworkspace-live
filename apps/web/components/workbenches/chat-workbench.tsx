"use client";

// Chat Workbench — unified conversation from the Common sidebar.
// Slack, Teams, Discord, internal chat, MCP messaging, AI conversations all in one surface.
// Part of the zero-juggling contract: one Workbench across every authorized system.

import { useState, useRef } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { ProjectionDestination } from "@/lib/projections";
import { ProjectionShell } from "@/components/projections/projection-shell";
import {
  Archive,
  Check,
  ChevronRight,
  Hash,
  Link2,
  MessageSquare,
  Pin,
  Send,
  Sparkles,
  X,
} from "lucide-react";

interface ChatMessage {
  id: string;
  from: string;
  fromInitials: string;
  text: string;
  timestamp: string;
  pinned?: boolean;
}

interface ChatThread {
  id: string;
  channel: string;
  isChannel: boolean;
  participants: string[];
  preview: string;
  timestamp: string;
  unreadCount: number;
  linkedEntity?: { id: string; name: string; type: string };
  extractedActions: { text: string; done: boolean }[];
  twinSummary: string;
  messages: ChatMessage[];
}

const THREADS: ChatThread[] = [
  {
    id: "CHT-001",
    channel: "deal-bravo",
    isChannel: true,
    participants: ["Marcus Webb", "Jordan Lee", "You"],
    preview: "Marcus: The champion just told me they're getting pushback from the CFO...",
    timestamp: "8:52 AM",
    unreadCount: 3,
    linkedEntity: { id: "DEA-771", name: "Bravo Industries $180k", type: "Deal" },
    extractedActions: [
      { text: "Prepare CFO Business Case for Bravo", done: false },
      { text: "Schedule pricing call for Wednesday", done: false },
    ],
    twinSummary:
      "Deal risk: CFO is pushing back on $180k ACV. Champion is on-side. Recommend Business Case over discount.",
    messages: [
      {
        id: "m1",
        from: "Marcus Webb",
        fromInitials: "MW",
        text: "The champion just told me they're getting pushback from the CFO on the $180k ACV. They want either a phased rollout or a pilot at $60k first.",
        timestamp: "8:48 AM",
      },
      {
        id: "m2",
        from: "Jordan Lee",
        fromInitials: "JL",
        text: "How big is their tech stack budget for this year? Is this a real budget issue or a negotiation tactic?",
        timestamp: "8:50 AM",
      },
      {
        id: "m3",
        from: "Marcus Webb",
        fromInitials: "MW",
        text: "Based on what the champion said, I think it's real. They had a board budget review last week. But the champion is still pushing internally for us.",
        timestamp: "8:52 AM",
      },
    ],
  },
  {
    id: "CHT-002",
    channel: "revenue-ops",
    isChannel: true,
    participants: ["Jordan Lee", "Arun Rivera", "You", "Sofia Patel"],
    preview: "Jordan: RevOps analysis shows a $380k gap between current pipeline and Q3 target...",
    timestamp: "Mon",
    unreadCount: 1,
    linkedEntity: { id: "RPT-221", name: "Q3 Pipeline Report", type: "Report" },
    extractedActions: [
      { text: "Review Q3 gap analysis", done: true },
      { text: "Schedule exec pipeline review", done: false },
    ],
    twinSummary:
      "Q3 pipeline gap of $380k. Three at-risk deals. Marketing may be able to bridge with SaaStr pipeline.",
    messages: [
      {
        id: "m1",
        from: "Jordan Lee",
        fromInitials: "JL",
        text: "RevOps analysis shows a $380k gap between current pipeline and Q3 target. Three deals are at risk: Bravo, Delta, Summit.",
        timestamp: "Mon 9:15 AM",
      },
      {
        id: "m2",
        from: "Arun Rivera",
        fromInitials: "AR",
        text: "SaaStr pipeline could help. I'm estimating $120–150k from that event if the sponsorship is approved.",
        timestamp: "Mon 9:22 AM",
      },
      {
        id: "m3",
        from: "Jordan Lee",
        fromInitials: "JL",
        text: "That would close a meaningful portion of the gap. Let's get that approval through today.",
        timestamp: "Mon 9:25 AM",
        pinned: true,
      },
    ],
  },
  {
    id: "CHT-003",
    channel: "Priya Nair",
    isChannel: false,
    participants: ["Priya Nair", "You"],
    preview:
      "Priya: Engineering has identified the SAML SSO issue. Fix is scheduled for tomorrow...",
    timestamp: "Sat",
    unreadCount: 0,
    linkedEntity: { id: "ACC-104", name: "Vertex Systems", type: "Account" },
    extractedActions: [{ text: "Confirm Vertex onboarding back on track", done: false }],
    twinSummary:
      "Vertex SAML blocker resolved. Engineering fix deploying tomorrow. Proactively update Vertex CTO.",
    messages: [
      {
        id: "m1",
        from: "Priya Nair",
        fromInitials: "PN",
        text: "Engineering has identified the root cause of the SAML SSO issue. The API was returning 403 due to a misconfigured tenant ID parser on our side.",
        timestamp: "Sat 2:10 PM",
      },
      {
        id: "m2",
        from: "You",
        fromInitials: "NP",
        text: "Good news. Fix is going out tomorrow — I'll send the CTO an update today so they hear from us first.",
        timestamp: "Sat 2:18 PM",
      },
      {
        id: "m3",
        from: "Priya Nair",
        fromInitials: "PN",
        text: "Perfect. I'll monitor the deployment and confirm with the client by Wednesday.",
        timestamp: "Sat 2:22 PM",
      },
    ],
  },
];

export function ChatWorkbench({ destination }: { destination: ProjectionDestination }) {
  const [selectedId, setSelectedId] = useState<string | null>(THREADS[0].id);
  const [reply, setReply] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const selected = THREADS.find((t) => t.id === selectedId) ?? null;

  return (
    <ProjectionShell
      breadcrumb={["Communications", "Chat"]}
      title="Chat"
      description="Team conversations with extracted actions and Spine entity links."
      entity="conversation"
      projection="feed"
      projectionSwitcher={["feed", "table"]}
      activeProjection="feed"
      savedViews={["All", "Unread", "Pinned"]}
      selected={
        selected
          ? {
              id: selected.id,
              title: selected.channel,
              type: "conversation",
              subtitle: selected.twinSummary,
            }
          : null
      }
    >
      <div className="-m-6 flex h-[calc(100%+3rem)] overflow-hidden">
        {/* Left: thread list */}
        <div className="flex w-[280px] flex-shrink-0 flex-col border-r border-border">
          <div className="border-b border-border px-3 py-2.5">
            <p className="text-sm font-medium">Messages</p>
          </div>
          <div className="flex-1 overflow-y-auto">
            {THREADS.map((thread) => (
              <button
                key={thread.id}
                onClick={() => setSelectedId(thread.id)}
                className={cn(
                  "flex w-full items-start gap-2.5 border-b border-border px-3 py-3 text-left transition-colors",
                  selectedId === thread.id ? "bg-accent" : "hover:bg-muted/50"
                )}
              >
                <div className="mt-0.5 flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full bg-muted">
                  {thread.isChannel ? (
                    <Hash className="h-3.5 w-3.5 text-muted-foreground" />
                  ) : (
                    <MessageSquare className="h-3.5 w-3.5 text-muted-foreground" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-1">
                    <p className="truncate text-sm font-medium">{thread.channel}</p>
                    <span className="flex-shrink-0 text-[11px] text-muted-foreground">
                      {thread.timestamp}
                    </span>
                  </div>
                  <p className="mt-0.5 truncate text-xs text-muted-foreground">{thread.preview}</p>
                </div>
                {thread.unreadCount > 0 && (
                  <Badge className="flex-shrink-0 text-[10px] px-1.5 py-0 bg-primary text-primary-foreground">
                    {thread.unreadCount}
                  </Badge>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Right: thread view */}
        {selected ? (
          <div className="flex min-w-0 flex-1 flex-col">
            {/* Header */}
            <div className="flex flex-shrink-0 items-center gap-3 border-b border-border px-4 py-3">
              {selected.isChannel ? (
                <Hash className="h-4 w-4 text-muted-foreground" />
              ) : (
                <MessageSquare className="h-4 w-4 text-muted-foreground" />
              )}
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold">{selected.channel}</p>
                <p className="text-xs text-muted-foreground">{selected.participants.join(", ")}</p>
              </div>
              {selected.linkedEntity && (
                <button className="flex items-center gap-1.5 rounded-md border border-border bg-muted/30 px-2 py-1 text-xs hover:bg-muted">
                  <Link2 className="h-3 w-3 text-muted-foreground" />
                  {selected.linkedEntity.name}
                  <ChevronRight className="h-3 w-3 text-muted-foreground" />
                </button>
              )}
            </div>

            {/* Twin strip */}
            <div className="border-b border-border bg-primary/5 px-4 py-2.5">
              <div className="flex items-start gap-2">
                <Sparkles className="mt-0.5 h-3.5 w-3.5 flex-shrink-0 text-primary" />
                <p className="text-xs leading-relaxed text-foreground/85">{selected.twinSummary}</p>
                <div className="ml-auto flex flex-shrink-0 gap-1">
                  {selected.extractedActions
                    .filter((a) => !a.done)
                    .map((a, i) => (
                      <Badge
                        key={i}
                        variant="outline"
                        className="text-[10px] border-primary/20 bg-primary/5 text-primary"
                      >
                        {a.text}
                      </Badge>
                    ))}
                </div>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3">
              {selected.messages.map((msg) => (
                <div
                  key={msg.id}
                  className={cn(
                    "flex items-start gap-2.5",
                    msg.pinned && "rounded-lg border border-amber-500/20 bg-amber-500/5 p-2"
                  )}
                >
                  <div className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full bg-muted text-[11px] font-bold">
                    {msg.fromInitials}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-semibold">{msg.from}</p>
                      <span className="text-xs text-muted-foreground">{msg.timestamp}</span>
                      {msg.pinned && <Pin className="h-3 w-3 text-amber-400" />}
                    </div>
                    <p className="mt-0.5 text-sm leading-relaxed text-foreground/90">{msg.text}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Reply bar */}
            <div className="flex-shrink-0 border-t border-border px-4 py-3">
              <div className="flex items-center gap-2 rounded-lg border border-border bg-muted/30 px-3 py-2">
                <input
                  ref={inputRef}
                  type="text"
                  value={reply}
                  onChange={(e) => setReply(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.nativeEvent.isComposing) {
                      setReply("");
                    }
                  }}
                  placeholder={`Reply in #${selected.channel}...`}
                  className="flex-1 bg-transparent text-sm outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring placeholder:text-muted-foreground"
                />
                <Button
                  size="icon"
                  variant="ghost"
                  className="h-7 w-7 flex-shrink-0"
                  disabled={!reply}
                >
                  <Send className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex flex-1 items-center justify-center">
            <p className="text-sm text-muted-foreground">Select a conversation</p>
          </div>
        )}
      </div>
    </ProjectionShell>
  );
}
