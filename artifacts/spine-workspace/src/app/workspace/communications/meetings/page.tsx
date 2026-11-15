"use client";

import { MeetingsWorkbench } from "@/components/workbenches/meetings-workbench";

export default function MeetingsPage() {
  return (
    <MeetingsWorkbench
      destination={{
        label: "Meetings",
        href: "/workspace/communications/meetings",
        entity: "Meeting",
        projection: "feed",
        capability: "work:read",
        description: "Meeting operating system — preparation, briefing, recording, and follow-ups",
        syncModes: ["connector", "webhook"],
        sourceSystems: ["gong", "zoom", "teams"],
      }}
    />
  );
}
