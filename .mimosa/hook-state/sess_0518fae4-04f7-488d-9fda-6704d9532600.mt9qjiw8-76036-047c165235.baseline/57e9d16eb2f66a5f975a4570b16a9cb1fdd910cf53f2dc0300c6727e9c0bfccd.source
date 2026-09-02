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
import {
  Archive,
  Bell,
  BellOff,
  Check,
  CheckCheck,
  ChevronRight,
  Circle,
  Link2,
  RadioTower,
  Sparkles,
  X,
} from "lucide-react";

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

const NOTIFICATIONS: Notification[] = [
  {
    id: "N-001",
    kind: "signal",
    title: "Churn risk: CloudMatrix usage down 34%",
    body: "API call volume dropped significantly over the last 14 days. Health score is now 51/100. Renewal due in 47 days.",
    source: "Twin · Health Monitor",
    timestamp: "8:31 AM",
    read: false,
    priority: "urgent",
    linkedEntity: { id: "ACC-309", name: "CloudMatrix Inc", type: "Account" },
    twinAction: "Start rescue playbook",
  },
  {
    id: "N-002",
    kind: "approval",
    title: "Approval waiting: Meridian Tier 1 promotion",
    body: "Twin has prepared an approval request for promoting Meridian Financial from Tier 2 to Tier 1 support.",
    source: "Approvals",
    timestamp: "7:45 AM",
    read: false,
    priority: "high",
    linkedEntity: { id: "ACC-517", name: "Meridian Financial", type: "Account" },
    twinAction: "Review approval",
  },
  {
    id: "N-003",
    kind: "mention",
    title: "Marcus Webb mentioned you in #deal-bravo",
    body: '"@nirmal I need pricing guidance before my 2 PM call. CFO is pushing back on the $180k ACV."',
    source: "Slack · #deal-bravo",
    timestamp: "8:52 AM",
    read: false,
    priority: "high",
    linkedEntity: { id: "DEA-771", name: "Bravo Industries $180k", type: "Deal" },
    twinAction: "Compose reply",
  },
  {
    id: "N-004",
    kind: "status_change",
    title: "Deal stage update: Acme Corp moved to Verbal Commit",
    body: "Sarah Kimura's call resulted in a verbal commitment for the $480k/year 3-year renewal. SLA clause is the only remaining blocker.",
    source: "Spine · Deal Tracker",
    timestamp: "10:45 AM",
    read: true,
    priority: "normal",
    linkedEntity: { id: "DEA-882", name: "Enterprise Renewal $480k", type: "Deal" },
  },
  {
    id: "N-005",
    kind: "signal",
    title: "Q3 pipeline gap detected: $380k below target",
    body: "RevOps analysis identifies three at-risk deals with a combined value of $380k. Board prep is Friday.",
    source: "Twin · Revenue Intelligence",
    timestamp: "Yesterday · 3:00 PM",
    read: true,
    priority: "high",
    linkedEntity: { id: "RPT-221", name: "Q3 Pipeline Report", type: "Report" },
    twinAction: "Schedule review meeting",
  },
  {
    id: "N-006",
    kind: "approval",
    title: "Contract countersign needed: Pinnacle Group",
    body: "Both open legal items resolved. Linda Foster expects countersigned contract by Thursday. $240k deal ready to close.",
    source: "Deal Workflow",
    timestamp: "Yesterday · 9:00 AM",
    read: true,
    priority: "high",
    linkedEntity: { id: "DEA-667", name: "$240k New Business", type: "Deal" },
    twinAction: "Open contract",
  },
  {
    id: "N-007",
    kind: "status_change",
    title: "Onboarding week 3 escalation — Vertex Systems",
    body: "Priya Nair has escalated the SAML SSO blocker. CTO has asked for executive update.",
    source: "Customer Success",
    timestamp: "Yesterday · 2:15 PM",
    read: true,
    priority: "high",
    linkedEntity: { id: "ACC-104", name: "Vertex Systems", type: "Account" },
    twinAction: "Send CTO update",
  },
  {
    id: "N-008",
    kind: "system",
    title: "Weekly performance report ready",
    body: "Your personalized weekly digest is available. 3 wins, 2 risks, and 5 recommended actions.",
    source: "Twin · Weekly Digest",
    timestamp: "Mon · 9:00 AM",
    read: true,
    priority: "normal",
  },
];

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

export function NotificationsWorkbench({ destination }: { destination: ProjectionDestination }) {
  const [items, setItems] = useState(NOTIFICATIONS);
  const [selectedId, setSelectedId] = useState<string | null>(items[0].id);
  const selected = items.find((n) => n.id === selectedId) ?? null;

  const markAllRead = () => setItems((prev) => prev.map((n) => ({ ...n, read: true })));
  const markRead = (id: string) =>
    setItems((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  const archive = (id: string) => {
    setItems((prev) => prev.filter((n) => n.id !== id));
    setSelectedId(null);
  };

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

          {items.map((notif) => {
            const kindMeta = KIND_META[notif.kind];
            const KindIcon = kindMeta.icon;
            const isSelected = selectedId === notif.id;

            return (
              <button
                key={notif.id}
                onClick={() => {
                  setSelectedId(isSelected ? null : notif.id);
                  markRead(notif.id);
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
              </button>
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
