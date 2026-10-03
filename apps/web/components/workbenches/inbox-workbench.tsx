"use client";

// Inbox Workbench — unified operational inbox from the Common sidebar.
// Aggregates email, chat, CRM, AI-generated follow-ups, connector events, workflow events.
// Part of the Self-Organizing Workspace: signals flow into Spine via Flow A/B/C, inbox surfaces them.
// From tools we extract context and business context, not raw dumps.

import { useState, startTransition } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import type { ProjectionDestination } from "@/lib/projections";
import { ProjectionShell } from "@/components/projections/projection-shell";
import { useInboxList } from "@/lib/spine-network/hooks";
import { SpineNetworkError } from "@/lib/spine-network/client";
import {
  Archive,
  ArrowRight,
  Check,
  CheckCheck,
  ChevronRight,
  Circle,
  CornerDownLeft,
  Filter,
  Forward,
  Inbox,
  Link2,
  Mail,
  MessageSquare,
  MoreHorizontal,
  Plus,
  RadioTower,
  RotateCcw,
  Search,
  Send,
  Sparkles,
  Star,
  Tag,
  X,
} from "lucide-react";

// ─── Types ──────────────────────────────────────────────────────────────────

type InboxSource = "email" | "slack" | "signal" | "approval" | "handoff";
type InboxUrgency = "urgent" | "high" | "normal" | "low";

interface InboxItem {
  id: string;
  source: InboxSource;
  sender: string;
  senderInitials: string;
  senderRole: string;
  entity: string;
  entityType: "account" | "deal" | "contact";
  subject: string;
  preview: string;
  timestamp: string;
  read: boolean;
  starred: boolean;
  urgency: InboxUrgency;
  tags: string[];
  linkedEntities: { id: string; name: string; type: string }[];
  extractedActions: { text: string; done: boolean }[];
  fullContent: string;
  twinContext: {
    summary: string;
    draftReply: string;
    proposedAction: string;
    confidence: number;
  };
}

// ─── Helpers ────────────────────────────────────────────────────────────────

const SOURCE_META: Record<InboxSource, { icon: React.ElementType; label: string; color: string }> =
  {
    email: { icon: Mail, label: "Email", color: "text-blue-400" },
    slack: { icon: MessageSquare, label: "Slack", color: "text-emerald-400" },
    signal: { icon: RadioTower, label: "Signal", color: "text-amber-400" },
    approval: { icon: CheckCheck, label: "Approval", color: "text-violet-400" },
    handoff: { icon: ArrowRight, label: "Handoff", color: "text-orange-400" },
  };

const INBOX_SOURCES: InboxSource[] = ["email", "slack", "signal", "approval", "handoff"];
const INBOX_URGENCIES: InboxUrgency[] = ["urgent", "high", "normal", "low"];

/** Narrow an MCP Pool inbox row into the UI shape. Unknown enum values fall
 * back honestly instead of being cast — a provider drift never renders a
 * fabricated source or urgency. */
function toInboxItem(row: {
  id: string;
  source: string;
  sender: string;
  subject: string;
  preview: string;
  timestamp: string;
  urgency: string;
  linkedEntities: Array<{ id: string; type: string; name: string }>;
}): InboxItem {
  const source = INBOX_SOURCES.includes(row.source as InboxSource)
    ? (row.source as InboxSource)
    : "signal";
  const urgency = INBOX_URGENCIES.includes(row.urgency as InboxUrgency)
    ? (row.urgency as InboxUrgency)
    : "normal";
  const sender = row.sender || "Unknown";
  const linked = Array.isArray(row.linkedEntities) ? row.linkedEntities : [];
  return {
    id: row.id,
    source,
    sender,
    senderInitials: sender
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase(),
    senderRole: sender,
    entity: linked[0]?.name || "Unknown",
    entityType: "account",
    subject: row.subject,
    preview: row.preview,
    timestamp: row.timestamp,
    read: false,
    starred: false,
    urgency,
    tags: [],
    linkedEntities: linked,
    extractedActions: [],
    fullContent: row.preview,
    twinContext: {
      summary: `Item from ${source}`,
      draftReply: "",
      proposedAction: "",
      confidence: 0.75,
    },
  };
}

const URGENCY_META: Record<InboxUrgency, { label: string; className: string }> = {
  urgent: { label: "Urgent", className: "bg-red-500/15 text-red-400 border-red-500/20" },
  high: { label: "High", className: "bg-amber-500/15 text-amber-400 border-amber-500/20" },
  normal: { label: "Normal", className: "bg-muted text-muted-foreground border-border" },
  low: { label: "Low", className: "bg-muted text-muted-foreground border-border" },
};

// ─── Sub-components ──────────────────────────────────────────────────────────

function InboxItemRow({
  item,
  selected,
  onSelect,
}: {
  item: InboxItem;
  selected: boolean;
  onSelect: () => void;
}) {
  const srcMeta = SOURCE_META[item.source];
  const SourceIcon = srcMeta.icon;
  const urgencyMeta = URGENCY_META[item.urgency];

  return (
    <button
      onClick={onSelect}
      className={cn(
        "group flex w-full items-start gap-3 border-b border-border px-4 py-3 text-left transition-colors",
        selected ? "bg-accent" : "hover:bg-muted/50",
        !item.read && "bg-card/80"
      )}
    >
      <div className="mt-0.5 flex flex-shrink-0 items-center gap-2">
        {!item.read ? (
          <Circle className="h-2 w-2 fill-primary text-primary" />
        ) : (
          <Circle className="h-2 w-2 text-transparent" />
        )}
        <div className="flex h-7 w-7 items-center justify-center rounded-full bg-muted text-[11px] font-bold text-foreground">
          {item.senderInitials}
        </div>
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2">
          <p
            className={cn(
              "truncate text-sm",
              !item.read ? "font-semibold text-foreground" : "text-foreground/80"
            )}
          >
            {item.sender}
          </p>
          <span className="flex-shrink-0 text-[11px] text-muted-foreground">{item.timestamp}</span>
        </div>
        <p
          className={cn(
            "mt-0.5 truncate text-sm",
            !item.read ? "font-medium text-foreground" : "text-muted-foreground"
          )}
        >
          {item.subject}
        </p>
        <p className="mt-0.5 truncate text-xs text-muted-foreground">{item.preview}</p>
        <div className="mt-1.5 flex items-center gap-1.5">
          <span className={cn("flex items-center gap-1 text-[10px]", srcMeta.color)}>
            <SourceIcon className="h-3 w-3" />
            {srcMeta.label}
          </span>
          {(item.urgency === "urgent" || item.urgency === "high") && (
            <Badge
              variant="outline"
              className={cn("px-1.5 py-0 text-[10px]", urgencyMeta.className)}
            >
              {urgencyMeta.label}
            </Badge>
          )}
          {item.tags.slice(0, 1).map((tag) => (
            <Badge key={tag} variant="outline" className="px-1.5 py-0 text-[10px]">
              {tag}
            </Badge>
          ))}
        </div>
      </div>

      {item.starred && (
        <Star className="mt-1 h-3.5 w-3.5 flex-shrink-0 fill-amber-400 text-amber-400" />
      )}
    </button>
  );
}

function InboxDetailPanel({
  item,
  onClose,
  onArchive,
  onMarkRead,
}: {
  item: InboxItem;
  onClose: () => void;
  onArchive: (id: string) => void;
  onMarkRead: (id: string) => void;
}) {
  const [replyOpen, setReplyOpen] = useState(false);
  const [replyText, setReplyText] = useState(item.twinContext.draftReply);
  const [actionsState, setActionsState] = useState(item.extractedActions);
  const [twinDraftAccepted, setTwinDraftAccepted] = useState(false);

  const toggleAction = (idx: number) => {
    setActionsState((prev) => prev.map((a, i) => (i === idx ? { ...a, done: !a.done } : a)));
  };

  return (
    <div className="flex h-full flex-col bg-card">
      {/* Header */}
      <div className="flex flex-shrink-0 items-start justify-between gap-3 border-b border-border px-5 py-4">
        <div className="min-w-0">
          <p className="text-xs text-muted-foreground">{item.senderRole}</p>
          <h2 className="mt-0.5 text-base font-semibold leading-snug text-foreground">
            {item.subject}
          </h2>
          <div className="mt-1.5 flex items-center gap-2">
            <Badge
              variant="outline"
              className={cn("text-[10px]", URGENCY_META[item.urgency].className)}
            >
              {URGENCY_META[item.urgency].label}
            </Badge>
            {item.tags.map((tag) => (
              <Badge key={tag} variant="outline" className="text-[10px]">
                {tag}
              </Badge>
            ))}
          </div>
        </div>
        <Button variant="ghost" size="icon" className="h-7 w-7 flex-shrink-0" onClick={onClose}>
          <X className="h-4 w-4" />
        </Button>
      </div>

      {/* Action bar */}
      <div className="flex flex-shrink-0 items-center gap-1 border-b border-border px-4 py-2">
        <Button
          size="sm"
          variant="outline"
          className="gap-1.5 text-xs"
          onClick={() => setReplyOpen((v) => !v)}
        >
          <CornerDownLeft className="h-3.5 w-3.5" />
          Reply
        </Button>
        <Button size="sm" variant="outline" className="gap-1.5 text-xs">
          <Forward className="h-3.5 w-3.5" />
          Forward
        </Button>
        <Button
          size="sm"
          variant="outline"
          className="gap-1.5 text-xs"
          onClick={() => onArchive(item.id)}
        >
          <Archive className="h-3.5 w-3.5" />
          Archive
        </Button>
        <Button
          size="sm"
          variant="outline"
          className="gap-1.5 text-xs"
          onClick={() => onMarkRead(item.id)}
        >
          <CheckCheck className="h-3.5 w-3.5" />
          Mark read
        </Button>
        <Button size="sm" variant="outline" className="gap-1.5 text-xs">
          <Plus className="h-3.5 w-3.5" />
          Task
        </Button>
        <div className="flex-1" />
        <Button size="icon" variant="ghost" className="h-7 w-7">
          <MoreHorizontal className="h-4 w-4" />
        </Button>
      </div>

      <div className="flex min-h-0 flex-1 flex-col gap-0 overflow-y-auto">
        {/* Twin strip */}
        <div className="mx-4 mt-4 rounded-lg border border-primary/25 bg-primary/5 p-3">
          <div className="flex items-start gap-2">
            <div className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded bg-primary/20">
              <Sparkles className="h-3.5 w-3.5 text-primary" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-foreground">Twin</p>
              <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                {item.twinContext.summary}
              </p>
              {item.twinContext.proposedAction && (
                <div className="mt-2 flex items-center gap-2">
                  <span className="flex items-center gap-1 rounded-md border border-primary/20 bg-primary/10 px-2 py-0.5 text-[11px] font-medium text-primary">
                    <ArrowRight className="h-3 w-3" />
                    {item.twinContext.proposedAction}
                  </span>
                  <span className="text-[10px] text-muted-foreground">
                    {item.twinContext.confidence}% confidence
                  </span>
                </div>
              )}
              {item.twinContext.draftReply && !twinDraftAccepted && (
                <Button
                  size="sm"
                  variant="outline"
                  className="mt-2 gap-1.5 text-xs border-primary/25 text-primary hover:bg-primary/10"
                  onClick={() => {
                    setReplyText(item.twinContext.draftReply);
                    setReplyOpen(true);
                    setTwinDraftAccepted(true);
                  }}
                >
                  <Sparkles className="h-3 w-3" />
                  Use draft reply
                </Button>
              )}
            </div>
          </div>
        </div>

        {/* Message body */}
        <div className="mx-4 mt-3 rounded-lg border border-border bg-background p-4">
          <div className="mb-3 flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-muted text-xs font-bold">
              {item.senderInitials}
            </div>
            <div>
              <p className="text-sm font-semibold">{item.sender}</p>
              <p className="text-xs text-muted-foreground">
                {item.senderRole} · {item.timestamp}
              </p>
            </div>
          </div>
          <div className="whitespace-pre-line text-sm leading-relaxed text-foreground/90">
            {item.fullContent}
          </div>
        </div>

        {/* Extracted actions */}
        {actionsState.length > 0 && (
          <div className="mx-4 mt-3">
            <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
              Extracted actions
            </p>
            <div className="flex flex-col gap-1">
              {actionsState.map((action, idx) => (
                <button
                  key={idx}
                  onClick={() => toggleAction(idx)}
                  className={cn(
                    "flex items-center gap-2 rounded-md border border-border px-3 py-2 text-left text-sm transition-colors hover:bg-muted",
                    action.done && "opacity-50"
                  )}
                >
                  <div
                    className={cn(
                      "flex h-4 w-4 flex-shrink-0 items-center justify-center rounded border",
                      action.done ? "border-primary bg-primary" : "border-muted-foreground/40"
                    )}
                  >
                    {action.done && <Check className="h-2.5 w-2.5 text-primary-foreground" />}
                  </div>
                  <span className={cn(action.done && "line-through")}>{action.text}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Linked entities */}
        {item.linkedEntities.length > 0 && (
          <div className="mx-4 mt-3">
            <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
              Linked entities
            </p>
            <div className="flex flex-col gap-1">
              {item.linkedEntities.map((ent) => (
                <button
                  key={ent.id}
                  className="flex items-center justify-between rounded-md border border-border px-3 py-2 text-left text-sm hover:bg-muted"
                >
                  <span className="flex items-center gap-2">
                    <Link2 className="h-3.5 w-3.5 text-muted-foreground" />
                    <span className="font-medium">{ent.name}</span>
                  </span>
                  <span className="flex items-center gap-1 text-xs text-muted-foreground">
                    {ent.type}
                    <ChevronRight className="h-3.5 w-3.5" />
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Reply composer */}
        {replyOpen && (
          <div className="mx-4 mt-3 mb-4 rounded-lg border border-border bg-background p-3">
            <p className="mb-2 text-xs font-semibold text-muted-foreground">
              Reply to {item.sender}
            </p>
            <Textarea
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
              className="min-h-[120px] resize-none border-0 bg-transparent p-0 text-sm focus-visible:ring-0"
              placeholder="Write your reply..."
            />
            <div className="mt-2 flex items-center justify-between">
              <div className="flex gap-1">
                <Button size="sm" variant="ghost" className="h-7 w-7 p-0">
                  <Tag className="h-3.5 w-3.5 text-muted-foreground" />
                </Button>
              </div>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => setReplyOpen(false)}
                  className="text-xs"
                >
                  Cancel
                </Button>
                <Button size="sm" className="gap-1.5 text-xs">
                  <Send className="h-3.5 w-3.5" />
                  Send
                </Button>
              </div>
            </div>
          </div>
        )}

        <div className="h-4" />
      </div>
    </div>
  );
}

// ─── Main Component ──────────────────────────────────────────────────────────

export function InboxWorkbench({ destination: _destination }: { destination: ProjectionDestination }) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [filter, setFilter] = useState<"all" | "unread" | "starred" | "urgent">("all");
  const [search, setSearch] = useState("");

  // Fetch inbox from MCP Pool
  const status = filter === "unread" ? "unread" : filter === "all" ? "all" : "all";
  const { data: inboxData, isLoading, error } = useInboxList(
    {
      status: status as "all" | "unread",
      limit: 50,
      offset: 0,
    },
    { revalidate: false }
  );

  // Transform MCP Pool response to InboxItem format (maintain backward compat with UI)
  const items: InboxItem[] = inboxData.items.map(toInboxItem);

  // Initialize selectedId to first item once data loads
  if (!selectedId && items.length > 0 && !isLoading) {
    setSelectedId(items[0].id);
  }

  const selectedItem = items.find((i) => i.id === selectedId) ?? null;

  const filteredItems = items
    .filter((item) => {
      if (filter === "starred") return item.starred;
      if (filter === "urgent") return item.urgency === "urgent" || item.urgency === "high";
      return true;
    })
    .filter(
      (item) =>
        search === "" ||
        item.subject.toLowerCase().includes(search.toLowerCase()) ||
        item.sender.toLowerCase().includes(search.toLowerCase()) ||
        item.entity.toLowerCase().includes(search.toLowerCase())
    );

  const unreadCount = items.filter((i) => !i.read).length;

  const archiveItem = (_id: string) => {
    startTransition(() => {
      setSelectedId(null);
    });
  };

  const markRead = (_id: string) => {
    // TODO: Wire to memory.propose for marking read in platform
  };

  const FILTERS: { key: typeof filter; label: string }[] = [
    { key: "all", label: "All" },
    { key: "unread", label: `Unread · ${unreadCount}` },
    { key: "starred", label: "Starred" },
    { key: "urgent", label: "Urgent" },
  ];

  return (
    <ProjectionShell
      breadcrumb={["My Work", "Inbox"]}
      title="Inbox"
      description="All signals, emails, handoffs, and approvals routed to you — prioritised by Twin."
      entity="work_item"
      projection="feed"
      projectionSwitcher={["feed", "table"]}
      activeProjection="feed"
      savedViews={["All", "Unread", "Starred", "Urgent"]}
      selected={
        selectedItem
          ? {
              id: selectedItem.id,
              title: selectedItem.subject,
              type: selectedItem.source,
              subtitle: selectedItem.senderRole,
            }
          : null
      }
    >
      <div className="-m-6 flex h-[calc(100%+3rem)] overflow-hidden">
        {/* Left: list */}
        <div className="flex w-[380px] flex-shrink-0 flex-col border-r border-border">
          {/* Search + filter bar */}
          <div className="border-b border-border px-3 py-2">
            <div className="flex items-center gap-1.5 rounded-md border border-border bg-muted/40 px-2.5 py-1.5">
              <Search className="h-3.5 w-3.5 text-muted-foreground" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search inbox..."
                className="flex-1 bg-transparent text-sm outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring placeholder:text-muted-foreground"
              />
            </div>
            <div className="mt-2 flex items-center gap-0.5 overflow-x-auto">
              {FILTERS.map((f) => (
                <button
                  key={f.key}
                  onClick={() => setFilter(f.key)}
                  className={cn(
                    "whitespace-nowrap rounded-md px-2.5 py-1 text-xs font-medium transition-colors",
                    filter === f.key
                      ? "bg-accent text-accent-foreground"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  )}
                >
                  {f.label}
                </button>
              ))}
              <div className="ml-auto flex-shrink-0">
                <Button variant="ghost" size="icon" className="h-6 w-6">
                  <Filter className="h-3.5 w-3.5 text-muted-foreground" />
                </Button>
              </div>
            </div>
          </div>

          {/* Actions strip */}
          <div className="flex items-center justify-between border-b border-border px-3 py-1.5">
            <span className="text-[11px] text-muted-foreground">{filteredItems.length} items</span>
            <div className="flex gap-1">
              <Button variant="ghost" size="icon" className="h-6 w-6" title="Mark all read">
                <CheckCheck className="h-3.5 w-3.5 text-muted-foreground" />
              </Button>
              <Button variant="ghost" size="icon" className="h-6 w-6" title="Archive all read">
                <Archive className="h-3.5 w-3.5 text-muted-foreground" />
              </Button>
              <Button variant="ghost" size="icon" className="h-6 w-6" title="Refresh">
                <RotateCcw className="h-3.5 w-3.5 text-muted-foreground" />
              </Button>
            </div>
          </div>

          {/* List */}
          <div className="flex-1 overflow-y-auto">
            {error ? (
              <div
                role="status"
                aria-label={error instanceof SpineNetworkError && (error.status === 401 || error.status === 403) ? "Access denied" : "Inbox unavailable"}
                className="m-4 rounded-lg border border-border bg-muted/30 p-4 text-sm text-muted-foreground"
              >
                {error instanceof SpineNetworkError && (error.status === 401 || error.status === 403)
                  ? "You are not permitted to read this inbox."
                  : "Inbox is temporarily unavailable."}
              </div>
            ) : filteredItems.length === 0 ? (
              <div className="flex flex-col items-center justify-center gap-3 py-16">
                <Inbox className="h-8 w-8 text-muted-foreground/40" />
                <p className="text-sm text-muted-foreground">No items match this filter</p>
              </div>
            ) : (
              filteredItems.map((item) => (
                <InboxItemRow
                  key={item.id}
                  item={item}
                  selected={selectedId === item.id}
                  onSelect={() => {
                    setSelectedId(item.id);
                    markRead(item.id);
                  }}
                />
              ))
            )}
          </div>
        </div>

        {/* Right: detail */}
        <div className="min-w-0 flex-1 overflow-hidden">
          {selectedItem ? (
            <InboxDetailPanel
              item={selectedItem}
              onClose={() => setSelectedId(null)}
              onArchive={archiveItem}
              onMarkRead={markRead}
            />
          ) : (
            <div className="flex h-full flex-col items-center justify-center gap-3">
              <Inbox className="h-10 w-10 text-muted-foreground/30" />
              <p className="text-sm text-muted-foreground">Select an item to read</p>
            </div>
          )}
        </div>
      </div>
    </ProjectionShell>
  );
}
