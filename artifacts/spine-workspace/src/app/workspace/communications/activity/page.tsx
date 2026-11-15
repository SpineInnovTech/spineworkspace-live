"use client";

import { ActivityFeedWorkbench } from "@/components/workbenches/activity-feed-workbench";

export default function ActivityFeedPage() {
  return (
    <ActivityFeedWorkbench
      destination={{
        label: "Activity Feed",
        href: "/workspace/communications/activity",
        entity: "timeline_event",
        projection: "feed",
        capability: "work:read",
        description: "Operational activity for this workspace",
        syncModes: ["webhook", "connector"],
        sourceSystems: ["spine", "signals"],
      }}
    />
  );
}
