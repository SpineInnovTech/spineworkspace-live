"use client";

import { PersonalActivityWorkbench } from "@/components/workbenches/personal-activity-workbench";

export default function ActivityLogPage() {
  return (
    <PersonalActivityWorkbench
      destination={{
        label: "Activity",
        href: "/workspace/personal/activity",
        entity: "personal_activity",
        projection: "feed",
        capability: "work:read",
        description: "Personal operational timeline — work history and decisions",
        syncModes: [],
        sourceSystems: ["personal-memory"],
      }}
    />
  );
}
