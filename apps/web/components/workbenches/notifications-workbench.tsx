"use client";

// Notifications Workbench — workspace event stream from the Common sidebar.
// Connectors, pipelines, agents, skills, workflows, governance, security, platform events.
// Part of the Self-Organizing Workspace: events flow into Spine, notifications surface them.

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import type { ProjectionDestination } from "@/lib/projections";
import { ProjectionShell } from "@/components/projections/projection-shell";
import { useNotificationsList, useNotificationsMarkRead } from "@/lib/spine-network/hooks";
import {
  Archive,
  AlertTriangle,
  Bell,
  BellOff,
  CheckCheck,
  ChevronRight,
  Circle,
  Link2,
  X,
} from "lucide-react";

// This workbench renders only what `useNotificationsList` returns from the
// Spine network. There is no sample/demo data here — an empty backend
// response renders an honest empty state below.
type NotifKind = "info" | "warning" | "success" | "error" | "action_required";

interface Notification {
  id: string;
  kind: NotifKind;
  title: string;
  body: string;
  timestamp: string;
  read: boolean;
  actionUrl?: string;
  linkedEntity?: { id: string; name: string; type: string };
}

const KIND_META: Record<NotifKind, { icon: React.ElementType; color: string; label: string }> = {
  info: { icon: Bell, color: "text-blue-400", label: "Info" },
  warning: { icon: AlertTriangle, color: "text-amber-400", label: "Warning" },
  success: { icon: Circle, color: "text-emerald-400", label: "Update" },
  error: { icon: AlertTriangle, color: "text-red-400", label: "Alert" },
  action_required: { icon: CheckCheck, color: "text-violet-400", label: "Action required" },
};

export function NotificationsWorkbench({ destination }: { destination: ProjectionDestination }) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [localArchived, setLocalArchived] = useState<Set<string>>(new Set());
  const { data, isLoading } = useNotificationsList({ status: "all", limit: 50, offset: 0 });
  const { markRead: markReadRemote } = useNotificationsMarkRead();

  const items: Notification[] = data.notifications
    .filter((n) => !localArchived.has(n.id))
    .map((n) => ({
      id: n.id,
      kind: n.type,
      title: n.title,
      body: n.message,
      timestamp: n.timestamp,
      read: n.read,
      actionUrl: n.actionUrl,
      linkedEntity: n.linkedEntity,
    }));

  const selected = items.find((n) => n.id === selectedId) ?? null;

  const markAllRead = () => {
    const unreadIds = items.filter((n) => !n.read).map((n) => n.id);
    if (unreadIds.length > 0) {
      void markReadRemote({ notificationIds: unreadIds });
    }
  };
  const markRead = (id: string) => {
    void markReadRemote({ notificationIds: [id] });
  };
  const archive = (id: string) => {
    setLocalArchived((prev) => new Set(prev).add(id));
    setSelectedId(null);
  };

  const unreadCount = items.filter((n) => !n.read).length;

  return (
    <ProjectionShell
      breadcrumb={["My Work", "Notifications"]}
      title="Notifications"
      description="Events surfaced from your connected systems — signals, approvals, and status changes."
      entity="notification"
      projection="feed"
      projectionSwitcher={["feed"]}
      activeProjection="feed"
      savedViews={["All", "Unread"]}
      selected={
        selected
          ? {
              id: selected.id,
              title: selected.title,
              type: selected.kind,
              subtitle: KIND_META[selected.kind].label,
            }
          : null
      }
    >
      <div className="-m-6 flex h-[calc(100%+3rem)] overflow-hidden">
        {/* List */}
        <div className="flex min-w-0 flex-1 flex-col overflow-y-auto">
          {/* Toolbar */}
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
              disabled={unreadCount === 0}
            >
              <CheckCheck className="h-3.5 w-3.5" /> Mark all read
            </Button>
          </div>

          {isLoading && (
            <div className="flex flex-col items-center justify-center gap-2 py-16 text-center">
              <Bell className="h-6 w-6 animate-pulse text-muted-foreground/40" />
              <p className="text-xs text-muted-foreground">Loading notifications…</p>
            </div>
          )}

          {!isLoading && items.length === 0 && (
            <div className="flex flex-col items-center justify-center gap-2 py-16 text-center">
              <BellOff className="h-6 w-6 text-muted-foreground/40" />
              <p className="text-xs text-muted-foreground">No notifications</p>
              <p className="px-6 text-[10px] text-muted-foreground/70">
                Events from your connected systems will appear here once they are available.
              </p>
            </div>
          )}

          {items.map((notif) => {
            const kindMeta = KIND_META[notif.kind];
            const KindIcon = kindMeta.icon;
            const isSelected = selectedId === notif.id;

            return (
              <button
                key={notif.id}
                onClick={() => {
                  setSelectedId(isSelected ? null : notif.id);
                  if (!notif.read) markRead(notif.id);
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
              </button>
            );
          })}
        </div>

        {/* Detail panel */}
        {selected && (
          <aside className="hidden w-[340px] flex-shrink-0 overflow-y-auto border-l border-border bg-card/70 xl:block">
            <div className="sticky top-0 flex items-center justify-between border-b border-border bg-card px-4 py-3">
              <div className="flex items-center gap-2">
                <p className="text-sm font-semibold truncate">{KIND_META[selected.kind].label}</p>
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
                </div>
                <h3 className="text-sm font-semibold leading-snug">{selected.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                  {selected.body}
                </p>
              </div>

              {selected.actionUrl && (
                <>
                  <Separator />
                  <Button size="sm" variant="outline" className="w-full gap-1.5" asChild>
                    <a href={selected.actionUrl} target="_blank" rel="noreferrer">
                      Open related action
                      <ChevronRight className="h-3.5 w-3.5" />
                    </a>
                  </Button>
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
