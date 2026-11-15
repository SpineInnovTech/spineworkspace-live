"use client";

import { useState } from "react";
import {
  Bell,
  Check,
  CheckCheck,
  Info,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  ShieldAlert,
  ExternalLink,
} from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useNotificationsList, useNotificationsMarkRead } from "@/lib/spine-network/hooks";

const TYPE_CONFIG = {
  info: {
    icon: Info,
    color: "text-blue-500",
    bg: "bg-blue-500/10",
  },
  warning: {
    icon: AlertTriangle,
    color: "text-amber-500",
    bg: "bg-amber-500/10",
  },
  success: {
    icon: CheckCircle2,
    color: "text-emerald-500",
    bg: "bg-emerald-500/10",
  },
  error: {
    icon: XCircle,
    color: "text-red-500",
    bg: "bg-red-500/10",
  },
  action_required: {
    icon: ShieldAlert,
    color: "text-purple-500",
    bg: "bg-purple-500/10",
  },
} as const;

export function NotificationCenter() {
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState("all");
  const { data, mutate } = useNotificationsList(
    open ? { status: tab === "unread" ? "unread" : "all", limit: 50 } : null,
    { revalidate: true }
  );
  const { markRead } = useNotificationsMarkRead();

  const handleMarkRead = async (ids: string[]) => {
    await markRead({ notificationIds: ids });
    mutate();
  };

  const handleMarkAllRead = async () => {
    const unreadIds = data.notifications.filter((n) => !n.read).map((n) => n.id);
    if (unreadIds.length) {
      await handleMarkRead(unreadIds);
    }
  };

  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / 60000);
    if (minutes < 1) return "Just now";
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    return `${Math.floor(hours / 24)}d ago`;
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon" className="relative" aria-label="Notifications">
          <Bell className="h-[18px] w-[18px]" />
          {data.unreadCount > 0 && (
            <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-destructive px-1 text-[10px] font-bold text-destructive-foreground">
              {data.unreadCount > 99 ? "99+" : data.unreadCount}
            </span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[380px] p-0" align="end" sideOffset={8}>
        <div className="flex items-center justify-between px-4 py-3">
          <h3 className="text-sm font-semibold">Notifications</h3>
          <div className="flex items-center gap-1">
            {data.unreadCount > 0 && (
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    onClick={handleMarkAllRead}
                    aria-label="Mark all as read"
                  >
                    <CheckCheck className="h-4 w-4" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Mark all as read</TooltipContent>
              </Tooltip>
            )}
          </div>
        </div>

        <Separator />

        <Tabs value={tab} onValueChange={setTab}>
          <TabsList className="w-full rounded-none border-b bg-transparent p-0">
            <TabsTrigger
              value="all"
              className="flex-1 rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent"
            >
              All
            </TabsTrigger>
            <TabsTrigger
              value="unread"
              className="flex-1 rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent"
            >
              Unread
              {data.unreadCount > 0 && (
                <Badge variant="secondary" className="ml-1.5 h-5 px-1.5 text-[10px]">
                  {data.unreadCount}
                </Badge>
              )}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="all" className="m-0">
            <NotificationList
              notifications={data.notifications}
              formatTime={formatTime}
              onMarkRead={handleMarkRead}
            />
          </TabsContent>
          <TabsContent value="unread" className="m-0">
            <NotificationList
              notifications={data.notifications.filter((n) => !n.read)}
              formatTime={formatTime}
              onMarkRead={handleMarkRead}
            />
          </TabsContent>
        </Tabs>
      </PopoverContent>
    </Popover>
  );
}

function NotificationList({
  notifications,
  formatTime,
  onMarkRead,
}: {
  notifications: Array<{
    id: string;
    type: keyof typeof TYPE_CONFIG;
    title: string;
    message: string;
    timestamp: string;
    read: boolean;
    actionUrl?: string;
    linkedEntity?: { id: string; type: string; name: string };
  }>;
  formatTime: (ts: string) => string;
  onMarkRead: (ids: string[]) => void;
}) {
  if (!notifications.length) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
        <Bell className="mb-2 h-8 w-8 opacity-30" />
        <p className="text-sm">All caught up</p>
      </div>
    );
  }

  return (
    <ScrollArea className="max-h-[400px]">
      <div className="divide-y">
        {notifications.map((n) => {
          const config = TYPE_CONFIG[n.type] || TYPE_CONFIG.info;
          const Icon = config.icon;

          return (
            <div
              key={n.id}
              className={cn(
                "flex gap-3 px-4 py-3 transition-colors hover:bg-muted/50",
                !n.read && "bg-accent/30"
              )}
            >
              <div
                className={cn(
                  "mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full",
                  config.bg
                )}
              >
                <Icon className={cn("h-3.5 w-3.5", config.color)} />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                  <p className={cn("text-sm", !n.read && "font-medium")}>{n.title}</p>
                  <span className="shrink-0 text-[10px] text-muted-foreground">
                    {formatTime(n.timestamp)}
                  </span>
                </div>
                <p className="mt-0.5 text-xs text-muted-foreground line-clamp-2">{n.message}</p>
                <div className="mt-1.5 flex items-center gap-2">
                  {n.linkedEntity && (
                    <Badge variant="outline" className="h-5 text-[10px]">
                      {n.linkedEntity.type}: {n.linkedEntity.name}
                    </Badge>
                  )}
                  {n.actionUrl && (
                    <Button variant="ghost" size="sm" className="h-5 px-1.5 text-[10px]">
                      <ExternalLink className="mr-1 h-3 w-3" />
                      View
                    </Button>
                  )}
                  {!n.read && (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="ml-auto h-5 px-1.5 text-[10px]"
                      onClick={() => onMarkRead([n.id])}
                    >
                      <Check className="mr-1 h-3 w-3" />
                      Read
                    </Button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </ScrollArea>
  );
}
