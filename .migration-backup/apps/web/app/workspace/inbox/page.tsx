"use client";

import { InboxWorkbench } from "@/components/workbenches/inbox-workbench";

export default function InboxPage() {
  return (
    <InboxWorkbench
      destination={{
        label: "Inbox",
        href: "/workspace/inbox",
        entity: "InboxItem",
        projection: "feed",
        capability: "work:read",
        description: "Unified operational inbox — every channel requiring response or action",
        syncModes: ["webhook", "connector"],
        sourceSystems: ["email", "chat", "crm", "ticketing"],
      }}
    />
  );
}
