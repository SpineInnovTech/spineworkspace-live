"use client";

import { useEffect } from "react";
import { Clock } from "lucide-react";
import { RecordsSurface } from "./records-surface";
import { useActiveContext } from "@/components/l1/workbench/active-context-provider";
import { TwinPlacement } from "@/components/l1/workbench/twin-placement";

export function BookOfRecordsEpisodesView() {
  const { publishContext } = useActiveContext();
  useEffect(() => {
    publishContext({
      route: "/workspace/work/book-of-records/episodes",
      viewId: "episodes",
      eventType: "view.opened",
      metadata: { workState: "episodes" },
    });
  }, [publishContext]);

  return (
    <>
      <RecordsSurface
        eyebrow="Timeline"
        title="Business episodes"
        summary="Chronological business episodes and events from Spine continuity."
        emptyTitle="No episodes in this slice"
        emptyBody="Episodes appear when continuity projections return tenant-scoped timeline events."
        icon={Clock}
      />
      <TwinPlacement surface="book-of-records" anchor="episodes" />
    </>
  );
}
