"use client";

import { useMemo, useState } from "react";
import { CheckCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader, PageShell } from "@/components/patterns/page-header";
import { NotificationItem } from "@/components/patterns/notification-item";
import { seedNotifications } from "@/lib/data/seed/notifications";
import type { AppNotification, NotificationKind } from "@/lib/data/types";

const filters: { id: NotificationKind | "all"; label: string }[] = [
  { id: "all", label: "All" },
  { id: "approval", label: "Approvals" },
  { id: "pipeline", label: "Pipeline" },
  { id: "governance", label: "Governance" },
  { id: "twin", label: "AI Twin" },
  { id: "system", label: "System" },
];

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<AppNotification[]>(seedNotifications);
  const [filter, setFilter] = useState<NotificationKind | "all">("all");

  const filtered = useMemo(() => notifications.filter((n) => filter === "all" || n.kind === filter), [notifications, filter]);
  const unreadCount = notifications.filter((n) => !n.read).length;

  function markRead(id: string) {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  }

  function markAllRead() {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }

  return (
    <PageShell className="max-w-3xl">
      <PageHeader
        eyebrow="Manage"
        title="Notifications"
        description={`${unreadCount} unread notification${unreadCount === 1 ? "" : "s"}`}
        actions={
          <Button variant="outline" size="sm" className="gap-1.5" onClick={markAllRead} disabled={unreadCount === 0}>
            <CheckCheck className="size-4" />
            Mark all read
          </Button>
        }
      />

      <div className="flex flex-wrap gap-1.5">
        {filters.map((f) => (
          <Button
            key={f.id}
            size="sm"
            variant={filter === f.id ? "default" : "outline"}
            className="rounded-full"
            onClick={() => setFilter(f.id)}
          >
            {f.label}
          </Button>
        ))}
      </div>

      <div className="space-y-2.5">
        {filtered.map((notification) => (
          <NotificationItem key={notification.id} notification={notification} onRead={markRead} />
        ))}
        {filtered.length === 0 && (
          <p className="py-16 text-center text-sm text-muted-foreground">You&apos;re all caught up.</p>
        )}
      </div>
    </PageShell>
  );
}
