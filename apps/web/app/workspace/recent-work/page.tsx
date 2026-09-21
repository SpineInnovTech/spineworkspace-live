"use client";

import { RecentWorkWorkbench } from "@/components/workbenches/recent-work-workbench";

export default function RecentWorkPage() {
  return (
    <RecentWorkWorkbench
      destination={{
        label: "Recent Work",
        href: "/workspace/recent-work",
        entity: "recent_entity",
        projection: "feed",
        capability: "work:read",
        description: "Recently viewed and worked-on entities",
        syncModes: [],
        sourceSystems: ["personal-memory"],
      }}
    />
  );
}
