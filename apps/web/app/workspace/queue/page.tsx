"use client";

import { QueueWorkbench } from "@/components/workbenches/queue-workbench";

export default function QueuePage() {
  return (
    <QueueWorkbench
      destination={{
        label: "My Queue",
        href: "/workspace/queue",
        entity: "QueueItem",
        projection: "feed",
        capability: "work:read",
        description:
          "Dynamic execution queue — priority engine, OODA, signals, and AI prioritization",
        syncModes: ["webhook", "workflow"],
        sourceSystems: ["priority-engine", "governance"],
      }}
    />
  );
}
