import Link from "next/link";
import { Bell, ShieldCheck, Sparkles, Waypoints, Settings2 } from "lucide-react";
import { cn } from "@/lib/utils";
import type { AppNotification, NotificationKind } from "@/lib/data/types";
import { formatRelativeTime } from "@/lib/format";

const kindMeta: Record<NotificationKind, { icon: typeof Bell; bg: string }> = {
  approval: { icon: ShieldCheck, bg: "bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-400" },
  pipeline: { icon: Waypoints, bg: "bg-blue-100 text-blue-700 dark:bg-blue-500/15 dark:text-blue-400" },
  governance: { icon: ShieldCheck, bg: "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400" },
  twin: { icon: Sparkles, bg: "bg-primary/10 text-primary" },
  system: { icon: Settings2, bg: "bg-muted text-muted-foreground" },
};

interface NotificationItemProps {
  notification: AppNotification;
  onRead?: (id: string) => void;
}

export function NotificationItem({ notification, onRead }: NotificationItemProps) {
  const meta = kindMeta[notification.kind];
  const Icon = meta.icon;

  const content = (
    <div
      className={cn(
        "flex items-start gap-3 rounded-xl border border-border px-4 py-3.5 transition-colors hover:bg-accent/40",
        notification.read ? "bg-card" : "bg-primary/[0.03]"
      )}
      onClick={() => onRead?.(notification.id)}
    >
      <div className={cn("flex size-9 shrink-0 items-center justify-center rounded-full", meta.bg)}>
        <Icon className="size-4" />
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <p className={cn("text-sm", notification.read ? "font-medium text-foreground" : "font-semibold text-foreground")}>
            {notification.title}
          </p>
          {!notification.read && <span className="size-1.5 shrink-0 rounded-full bg-primary" />}
        </div>
        <p className="text-sm text-muted-foreground">{notification.body}</p>
        <p className="mt-1 text-xs text-muted-foreground">{formatRelativeTime(notification.createdAt)}</p>
      </div>
    </div>
  );

  if (notification.href) {
    return <Link href={notification.href}>{content}</Link>;
  }
  return content;
}
