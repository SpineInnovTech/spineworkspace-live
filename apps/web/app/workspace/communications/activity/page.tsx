"use client";

import { ActivityFeedWorkbench } from "@/components/workbenches/activity-feed-workbench";

export default function ActivityFeedPage() {
  return (
    <ActivityFeedWorkbench
      destination={{
        label: "Activity",
        href: "/workspace/communications/activity",
        entity: "timeline_event",
        projection: "feed",
        capability: "work:read",
        description: "Real-time signals from your work, team, and connected accounts",
        syncModes: ["webhook", "connector"],
        sourceSystems: ["spine", "signals"],
      }}
    />
  );
}
