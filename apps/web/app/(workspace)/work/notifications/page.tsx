"use client";

import { NotificationsWorkbench } from "@/components/workbenches/notifications-workbench";

export default function NotificationsPage() {
  return (
    <NotificationsWorkbench
      destination={{
        label: "Notifications",
        href: "/work/notifications",
        entity: "Notification",
        projection: "feed",
        capability: "work:read",
        description:
          "Workspace event stream — connectors, pipelines, agents, governance, and security",
        syncModes: ["webhook"],
        sourceSystems: ["platform", "governance", "connectors"],
      }}
    />
  );
}
