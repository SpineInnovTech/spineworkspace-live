"use client";

import { useEffect } from "react";
import { Camera } from "lucide-react";
import { RecordsSurface } from "./records-surface";
import { useActiveContext } from "@/components/l1/workbench/active-context-provider";
import { TwinPlacement } from "@/components/l1/workbench/twin-placement";

export function BookOfRecordsSnapshotsView() {
  const { publishContext } = useActiveContext();
  useEffect(() => {
    publishContext({
      route: "/workspace/work/book-of-records/snapshots",
      viewId: "snapshots",
      eventType: "view.opened",
      metadata: { workState: "snapshots" },
    });
  }, [publishContext]);

  return (
    <>
      <RecordsSurface
        eyebrow="History"
        title="Snapshots"
        summary="Point-in-time entity snapshots retained for audit and recovery."
        emptyTitle="No snapshots in this slice"
        emptyBody="Snapshots appear when Spine retains authorized point-in-time entity captures."
        icon={Camera}
      />
      <TwinPlacement surface="book-of-records" anchor="snapshots" />
    </>
  );
}
