"use client";

import { useEffect } from "react";
import { Network } from "lucide-react";
import { RecordsSurface } from "./records-surface";
import { useActiveContext } from "@/components/l1/workbench/active-context-provider";
import { TwinPlacement } from "@/components/l1/workbench/twin-placement";

export function BookOfRecordsLineageView() {
  const { publishContext } = useActiveContext();
  useEffect(() => {
    publishContext({
      route: "/workspace/work/book-of-records/lineage",
      viewId: "lineage",
      eventType: "view.opened",
      metadata: { workState: "lineage" },
    });
  }, [publishContext]);

  return (
    <>
      <RecordsSurface
        eyebrow="Provenance"
        title="Data lineage"
        summary="Entity provenance and data lineage across authorized sources."
        emptyTitle="No lineage graph in this slice"
        emptyBody="Lineage nodes appear when Spine returns relationship + provenance edges."
        icon={Network}
      />
      <TwinPlacement surface="book-of-records" anchor="lineage" />
    </>
  );
}
