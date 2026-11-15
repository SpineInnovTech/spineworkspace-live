"use client";

import { CalendarWorkbench } from "@/components/workbenches/calendar-workbench";

export default function CalendarPage() {
  return (
    <CalendarWorkbench
      destination={{
        label: "Calendar",
        href: "/workspace/communications/calendar",
        entity: "CalendarEvent",
        projection: "calendar",
        capability: "work:read",
        description: "Multi-provider scheduling with AI scheduling and linked entities",
        syncModes: ["connector", "webhook"],
        sourceSystems: ["google-calendar", "outlook-calendar"],
      }}
    />
  );
}
