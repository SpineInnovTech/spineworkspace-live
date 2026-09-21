"use client";

import { MyWorkWorkbench } from "@/components/workbenches/my-work-workbench";

export default function MyWorkPage() {
  return (
    <MyWorkWorkbench
      destination={{
        label: "My Work",
        href: "/workspace/my-work",
        entity: "work_item",
        projection: "feed",
        capability: "work:read",
        description: "Everything assigned to you across all functions",
        syncModes: ["webhook", "connector"],
        sourceSystems: ["spine", "governance"],
      }}
    />
  );
}
