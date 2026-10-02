"use client";

// Chat Workbench — unified conversation from the Common sidebar.
// Slack, Teams, Discord, internal chat, MCP messaging, AI conversations all in one surface.
// Part of the zero-juggling contract: one Workbench across every authorized system.

import { useRef, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { ProjectionDestination } from "@/lib/projections";
import { ProjectionShell } from "@/components/projections/projection-shell";
import { ChevronRight, Hash, Link2, MessageSquare, Pin, Send } from "lucide-react";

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
  messages: ChatMessage[];
}

export function ChatWorkbench({ destination: _destination }: { destination: ProjectionDestination }) {
  const [threads] = useState<ChatThread[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [reply, setReply] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const selected = threads.find((thread) => thread.id === selectedId) ?? null;

  return (
    <ProjectionShell
      breadcrumb={["Communications", "Chat"]}
      title="Chat"
      description="Team conversations and linked entities from your connected messaging systems."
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
              subtitle: selected.participants.join(", "),
            }
          : null
      }
    >
      <div className="-m-6 flex h-[calc(100%+3rem)] overflow-hidden">
        <div className="flex w-[280px] flex-shrink-0 flex-col border-r border-border">
          <div className="border-b border-border px-3 py-2.5">
            <p className="text-sm font-medium">Messages</p>
          </div>
          <div className="flex-1 overflow-y-auto">
            {threads.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center gap-2 px-6 py-16 text-center">
                <MessageSquare className="h-8 w-8 text-muted-foreground/40" />
                <p className="text-sm text-muted-foreground">No conversations yet</p>
                <p className="text-xs text-muted-foreground/70">
                  This messaging surface is not yet connected, so conversations will appear here
                  once it is available.
                </p>
              </div>
            ) : (
              threads.map((thread) => (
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
                    <p className="mt-0.5 truncate text-xs text-muted-foreground">
                      {thread.preview}
                    </p>
                  </div>
                  {thread.unreadCount > 0 && (
                    <Badge className="flex-shrink-0 text-[10px] px-1.5 py-0 bg-primary text-primary-foreground">
                      {thread.unreadCount}
                    </Badge>
                  )}
                </button>
              ))
            )}
          </div>
        </div>

        {selected ? (
          <div className="flex min-w-0 flex-1 flex-col">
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

            <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3">
              {selected.messages.map((message) => (
                <div
                  key={message.id}
                  className={cn(
                    "flex items-start gap-2.5",
                    message.pinned && "rounded-lg border border-amber-500/20 bg-amber-500/5 p-2"
                  )}
                >
                  <div className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full bg-muted text-[11px] font-bold">
                    {message.fromInitials}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-semibold">{message.from}</p>
                      <span className="text-xs text-muted-foreground">{message.timestamp}</span>
                      {message.pinned && <Pin className="h-3 w-3 text-amber-400" />}
                    </div>
                    <p className="mt-0.5 text-sm leading-relaxed text-foreground/90">{message.text}</p>
                  </div>
                </div>
              ))}
            </div>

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
                  placeholder={
                    selected.isChannel ? `Reply in #${selected.channel}...` : `Reply to ${selected.channel}...`
                  }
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
          <div className="flex flex-1 items-center justify-center px-6 text-center">
            <div className="space-y-2">
              <MessageSquare className="mx-auto h-8 w-8 text-muted-foreground/40" />
              <p className="text-sm text-muted-foreground">No conversation selected</p>
              <p className="text-xs text-muted-foreground/70">
                This messaging surface is not yet connected, so there are no conversations to open.
              </p>
            </div>
          </div>
        )}
      </div>
    </ProjectionShell>
  );
}
