"use client";

import type { ReactNode } from "react";
import { OverviewCenter } from "@/components/board/overview-board";
import { ContinuityConsole } from "@/components/continuity/continuity-console";

/** The console home body: status, readiness, then continuity. */
export function ConsoleCenter({ readiness }: { readiness: ReactNode }) {
  return (
    <div className="space-y-6">
      <OverviewCenter />
      {readiness}
      <ContinuityConsole mode="summary" />
    </div>
  );
}
