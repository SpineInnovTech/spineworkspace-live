import type { AppNotification } from "../types";

export const seedNotifications: AppNotification[] = [
  {
    id: "notif_1",
    kind: "approval",
    title: "New approval requested",
    body: "AI Twin wants to send a renewal risk brief for Globex Corp.",
    createdAt: "2026-07-12T07:15:00Z",
    read: false,
    href: "/governance",
  },
  {
    id: "notif_2",
    kind: "pipeline",
    title: "Salesforce hydration in progress",
    body: "Normalize stage running — 640 records processed so far.",
    createdAt: "2026-07-12T07:00:00Z",
    read: false,
    href: "/pipeline",
  },
  {
    id: "notif_3",
    kind: "twin",
    title: "New Twin insight",
    body: "Initech shows expansion readiness based on usage and engagement signals.",
    createdAt: "2026-07-12T06:42:00Z",
    read: false,
    href: "/twin",
  },
  {
    id: "notif_4",
    kind: "governance",
    title: "Approval decision recorded",
    body: "Archival of 1,204 stale HubSpot contacts was approved by Priya Nair.",
    createdAt: "2026-07-10T09:05:00Z",
    read: true,
    href: "/governance",
  },
  {
    id: "notif_5",
    kind: "system",
    title: "Zendesk connection needs attention",
    body: "Scopes granted are insufficient for the requested sync. Reconnect to continue.",
    createdAt: "2026-07-09T02:12:00Z",
    read: true,
    href: "/integrations",
  },
];
