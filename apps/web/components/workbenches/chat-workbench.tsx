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



const THREADS: ChatThread[] = [];

export function ChatWorkbench({ destination }: { destination: ProjectionDestination }) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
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
