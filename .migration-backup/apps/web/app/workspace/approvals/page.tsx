"use client";

import { Suspense } from "react";
import { ApprovalsWorkbench } from "@/components/workbenches/approvals-workbench";

export default function ApprovalsPage() {
  return (
    <Suspense
      fallback={
        <div className="flex h-64 w-full items-center justify-center p-8 text-sm text-muted-foreground">
          Loading approvals…
        </div>
      }
    >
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
    </Suspense>
  );
}
