"use client";

import { CallsWorkbench } from "@/components/workbenches/calls-workbench";

export default function CallsPage() {
  return (
    <CallsWorkbench
      destination={{
        label: "Calls",
        href: "/workspace/communications/calls",
        entity: "CallRecord",
        projection: "feed",
        capability: "work:read",
        description: "Voice communication with transcripts, CRM linking, and entity extraction",
        syncModes: ["connector", "webhook"],
        sourceSystems: ["gong", "dialpad", "crm"],
      }}
    />
  );
}
