"use client";

import { EmailWorkbench } from "@/components/workbenches/email-workbench";

export default function EmailPage() {
  return (
    <EmailWorkbench
      destination={{
        label: "Email",
        href: "/workspace/communications/email",
        entity: "EmailThread",
        projection: "feed",
        capability: "work:read",
        description: "Multi-provider inbox with AI summaries, draft generation, and CRM linking",
        syncModes: ["connector", "webhook"],
        sourceSystems: ["gmail", "outlook", "crm"],
      }}
    />
  );
}
