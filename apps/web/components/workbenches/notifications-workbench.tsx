"use client";

// Notifications Workbench — workspace event stream from the Common sidebar.
// Connectors, pipelines, agents, skills, workflows, governance, security, platform events.
// Part of the Self-Organizing Workspace: events flow into Spine, notifications surface them.

import { useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import type { ProjectionDestination } from "@/lib/projections";
import { ProjectionShell } from "@/components/projections/projection-shell";
import { useSpineBusinessContext, type SpineRow } from "@/lib/spine-business-context";
import {
  Archive,
  Bell, 
  Check,
  CheckCheck,
  ChevronRight,
  Circle,
  Link2,
  RadioTower,
  Sparkles,
  X} from "lucide-react";

type NotifKind = "signal" | "approval" | "mention" | "status_change" | "system";
type NotifPriority = "urgent" | "high" | "normal";

interface Notification {
  id: string;
  kind: NotifKind;
  title: string;
  body: string;
  source: string;
  timestamp: string;
  read: boolean;
  priority: NotifPriority;
  linkedEntity?: { id: string; name: string; type: string };
  twinAction?: string;
}

function mapSignal(row: SpineRow): Notification | null {
  const data = row.data ?? {};
  const id = row.id ?? "";
  const title = row.name ?? "";
  if (!id || !title) return null;
  const severity = String(data.severity ?? "normal");
  const priority: NotifPriority = severity === "critical" ? "urgent" : severity === "high" ? "high" : "normal";
  const updated = typeof row.status === "string" ? row.status : "";
  return {
    id,
    kind: "signal",
    title,
    body: String(data.description ?? ""),
    source: "Spine signal",
    timestamp: updated || "—",
    read: updated === "acknowledged",
    priority,
    linkedEntity: typeof data.entity_id === "string"
      ? { id: data.entity_id, name: data.entity_id, type: String(data.entity_type ?? "entity") }
      : undefined,
  };
}

const KIND_META: Record<NotifKind, { icon: React.ElementType; color: string; label: string }> = {
  signal: { icon: RadioTower, color: "text-amber-400", label: "Signal" },
  approval: { icon: CheckCheck, color: "text-violet-400", label: "Approval" },
  mention: { icon: Bell, color: "text-blue-400", label: "Mention" },
  status_change: { icon: Circle, color: "text-emerald-400", label: "Update" },
  system: { icon: Sparkles, color: "text-muted-foreground", label: "System" },
};

const PRIORITY_META: Record<NotifPriority, { className: string }> = {
  urgent: { className: "bg-red-500/15 text-red-400 border-red-500/20" },
  high: { className: "bg-amber-500/15 text-amber-400 border-amber-500/20" },
  normal: { className: "bg-muted text-muted-foreground border-border" },
};

export function NotificationsWorkbench({ destination: _destination }: { destination: ProjectionDestination }) {
  const spine = useSpineBusinessContext(false);
  const [mutationError, setMutationError] = useState<string | null>(null);
  const [readLocally, setReadLocally] = useState<Record<string, boolean>>({});
  const items = useMemo(() => spine.signals.flatMap((row) => {
    const note = mapSignal(row);
    if (!note) return [];
    if (readLocally[note.id]) {
      return [{ ...note, read: true }];
    }
    return [note];
  }), [spine.signals, readLocally]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = items.find((n) => n.id === selectedId) ?? null;

  const acknowledgeSignal = async (id: string) => {
    setMutationError(null);
    setReadLocally((prev) => ({ ...prev, [id]: true }));
    try {
      const res = await fetch(`/api/spine/signals/${encodeURIComponent(id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "acknowledge" }),
      });
      if (res.status === 403) {
        setReadLocally((prev) => {
          const next = { ...prev };
          delete next[id];
          return next;
        });
        setMutationError("You are not permitted to acknowledge this signal.");
        return;
      }
      if (!res.ok) {
        setReadLocally((prev) => {
          const next = { ...prev };
          delete next[id];
          return next;
        });
        setMutationError("Spine did not accept the signal update.");
        return;
      }
      spine.reload();
    } catch {
      setReadLocally((prev) => {
        const next = { ...prev };
        delete next[id];
        return next;
      });
      setMutationError("Signal acknowledge is unavailable.");
    }
  };

  const markAllRead = () => {
    for (const item of items.filter((n) => !n.read)) {
      void acknowledgeSignal(item.id);
    }
  };
  const markRead = (id: string) => {
    void acknowledgeSignal(id);
  };
  const archive = (_id: string) => {};

  const unreadCount = items.filter((n) => !n.read).length;

  return (
    <ProjectionShell
      breadcrumb={["My Work", "Notifications"]}
      title="Notifications"
      description="Signals, approvals, mentions, and status changes — surfaced by Twin and your connected systems."
      entity="notification"
      projection="feed"
      projectionSwitcher={["feed"]}
      activeProjection="feed"
      savedViews={["All", "Unread", "Signals", "Approvals", "Mentions"]}
      selected={
        selected
          ? {
              id: selected.id,
              title: selected.title,
              type: selected.kind,
              subtitle: selected.source,
            }
          : null
      }
    >
      <div className="-m-6 flex h-[calc(100%+3rem)] overflow-hidden">
        {/* List */}
        <div className="flex min-w-0 flex-1 flex-col overflow-y-auto">
          {/* Toolbar */}
          {mutationError ? (
            <p className="border-b border-border bg-destructive/10 px-5 py-2 text-xs text-destructive">
              {mutationError}
            </p>
          ) : null}
          <div className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-border bg-card/80 px-5 py-2.5 backdrop-blur">
            <div className="flex items-center gap-2">
              <Bell className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm font-medium">{unreadCount} unread</span>
            </div>
            <Button
              variant="ghost"
              size="sm"
              className="gap-1.5 text-xs text-muted-foreground"
              onClick={markAllRead}
            >
              <CheckCheck className="h-3.5 w-3.5" /> Mark all read
            </Button>
          </div>

          {items.length === 0 && (
            <p className="px-5 py-10 text-sm text-muted-foreground">
              {spine.status === "loading"
                ? "Loading signals from Spine…"
                : spine.status === "denied"
                  ? "You are not permitted to read these notifications."
                  : spine.status === "unavailable"
                    ? "Spine signals are unavailable. No notifications were invented."
                    : "No signals in Spine."}
            </p>
          )}
          {items.map((notif) => {
            const kindMeta = KIND_META[notif.kind];
            const KindIcon = kindMeta.icon;
            const isSelected = selectedId === notif.id;

            return (
              <div
                key={notif.id}
                role="button"
                tabIndex={0}
                onClick={() => {
                  setSelectedId(isSelected ? null : notif.id);
                  markRead(notif.id);
                }}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    setSelectedId(isSelected ? null : notif.id);
                  }
                }}
                className={cn(
                  "group flex w-full items-start gap-3 border-b border-border px-5 py-4 text-left transition-colors",
                  isSelected ? "bg-accent" : "hover:bg-muted/40",
                  !notif.read && "bg-card/80"
                )}
              >
                {/* Unread dot + icon */}
                <div className="mt-0.5 flex flex-shrink-0 items-center gap-2">
                  {!notif.read ? (
                    <span className="h-2 w-2 rounded-full bg-primary" />
                  ) : (
                    <span className="h-2 w-2" />
                  )}
                  <div
                    className={cn(
                      "flex h-7 w-7 items-center justify-center rounded-full bg-muted",
                      kindMeta.color
                    )}
                  >
                    <KindIcon className="h-3.5 w-3.5" />
                  </div>
                </div>

                {/* Content */}
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <p
                      className={cn(
                        "text-sm",
                        !notif.read ? "font-semibold text-foreground" : "text-foreground/80"
                      )}
                    >
                      {notif.title}
                    </p>
                    <span className="flex-shrink-0 text-[11px] text-muted-foreground">
                      {notif.timestamp}
                    </span>
                  </div>
                  <p className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                    {notif.body}
                  </p>
                  <div className="mt-1.5 flex items-center gap-2">
                    <span className={cn("text-[10px] font-medium", kindMeta.color)}>
                      {kindMeta.label}
                    </span>
                    {notif.priority !== "normal" && (
                      <Badge
                        variant="outline"
                        className={cn(
                          "px-1.5 py-0 text-[10px]",
                          PRIORITY_META[notif.priority].className
                        )}
                      >
                        {notif.priority === "urgent" ? "Urgent" : "High"}
                      </Badge>
                    )}
                    {notif.twinAction && (
                      <span className="flex items-center gap-1 text-[10px] text-primary">
                        <Sparkles className="h-2.5 w-2.5" /> {notif.twinAction}
                      </span>
                    )}
                  </div>
                </div>

                {/* Quick archive */}
                <button
                  className="mt-0.5 hidden flex-shrink-0 rounded p-1 text-muted-foreground hover:bg-muted group-hover:block"
                  onClick={(e) => {
                    e.stopPropagation();
                    archive(notif.id);
                  }}
                  aria-label="Archive notification"
                >
                  <Archive className="h-3.5 w-3.5" />
                </button>
              </div>
            );
          })}
        </div>

        {/* Detail panel */}
        {selected && (
          <aside className="hidden w-[340px] flex-shrink-0 overflow-y-auto border-l border-border bg-card/70 xl:block">
            <div className="sticky top-0 flex items-center justify-between border-b border-border bg-card px-4 py-3">
              <div className="flex items-center gap-2">
                <p className="text-sm font-semibold truncate">{selected.source}</p>
              </div>
              <div className="flex items-center gap-1">
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7"
                  onClick={() => archive(selected.id)}
                  aria-label="Archive"
                >
                  <Archive className="h-3.5 w-3.5" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7"
                  onClick={() => setSelectedId(null)}
                >
                  <X className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>

            <div className="flex flex-col gap-4 p-4">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <Badge variant="outline" className="text-[10px]">
                    {KIND_META[selected.kind].label}
                  </Badge>
                  {selected.priority !== "normal" && (
                    <Badge
                      variant="outline"
                      className={cn("text-[10px]", PRIORITY_META[selected.priority].className)}
                    >
                      {selected.priority === "urgent" ? "Urgent" : "High"}
                    </Badge>
                  )}
                </div>
                <h3 className="text-sm font-semibold leading-snug">{selected.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                  {selected.body}
                </p>
              </div>

              {selected.twinAction && (
                <>
                  <Separator />
                  <div className="rounded-lg border border-primary/20 bg-primary/5 p-3">
                    <div className="mb-1.5 flex items-center gap-2">
                      <Sparkles className="h-3.5 w-3.5 text-primary" />
                      <p className="text-xs font-semibold text-primary">Twin suggestion</p>
                    </div>
                    <p className="text-sm font-medium">{selected.twinAction}</p>
                    <div className="mt-3 flex gap-2">
                      <Button size="sm" className="flex-1 gap-1.5">
                        <Check className="h-3.5 w-3.5" /> Accept
                      </Button>
                      <Button size="sm" variant="outline">
                        Dismiss
                      </Button>
                    </div>
                  </div>
                </>
              )}

              {selected.linkedEntity && (
                <>
                  <Separator />
                  <div>
                    <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                      Linked entity
                    </p>
                    <button className="flex w-full items-center gap-2 rounded-md border border-border bg-muted/20 px-3 py-2 text-sm hover:bg-muted">
                      <Link2 className="h-3.5 w-3.5 text-muted-foreground" />
                      <span className="flex-1 truncate font-medium">
                        {selected.linkedEntity.name}
                      </span>
                      <Badge variant="outline" className="text-[10px]">
                        {selected.linkedEntity.type}
                      </Badge>
                      <ChevronRight className="h-3.5 w-3.5 text-muted-foreground" />
                    </button>
                  </div>
                </>
              )}
            </div>
          </aside>
        )}
      </div>
    </ProjectionShell>
  );
}
