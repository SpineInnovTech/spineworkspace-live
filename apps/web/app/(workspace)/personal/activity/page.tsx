"use client";

import { PersonalActivityWorkbench } from "@/components/workbenches/personal-activity-workbench";

export default function ActivityLogPage() {
  return (
    <PersonalActivityWorkbench
      destination={{
        label: "My Activity",
        href: "/personal/activity",
        entity: "personal_activity",
        projection: "feed",
        capability: "work:read",
        description: "Actions performed by or involving you",
        syncModes: [],
        sourceSystems: ["personal-memory"],
      }}
    />
  );
}
