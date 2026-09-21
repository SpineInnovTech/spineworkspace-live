"use client";

import { ApprovalsWorkbench } from "@/components/workbenches/approvals-workbench";

export default function ApprovalsPage() {
  return (
    <ApprovalsWorkbench
      destination={{
        label: "Approvals",
        href: "/workspace/approvals",
        entity: "Approval",
        projection: "feed",
        capability: "work:approve",
        description: "Human-in-the-loop governance — pending decisions requiring sign-off",
        syncModes: ["workflow"],
        sourceSystems: ["governance"],
      }}
    />
  );
}
