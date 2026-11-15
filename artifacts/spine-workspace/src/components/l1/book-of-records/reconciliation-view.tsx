"use client";

import { useEffect } from "react";
import { CheckCircle } from "lucide-react";
import { RecordsSurface } from "./records-surface";
import { useActiveContext } from "@/components/l1/workbench/active-context-provider";
import { TwinPlacement } from "@/components/l1/workbench/twin-placement";

export function BookOfRecordsReconciliationView() {
  const { publishContext } = useActiveContext();
  useEffect(() => {
    publishContext({
      route: "/workspace/work/book-of-records/reconciliation",
      viewId: "reconciliation",
      eventType: "view.opened",
      metadata: { workState: "reconciliation" },
    });
  }, [publishContext]);

  return (
    <>
      <RecordsSurface
        eyebrow="Integrity"
        title="Reconciliation"
        summary="Data reconciliation and integrity checks across Spine and source systems."
        emptyTitle="No reconciliation rows in this slice"
        emptyBody="Reconciliation work appears when integrity projections return open diffs."
        icon={CheckCircle}
      />
      <TwinPlacement surface="book-of-records" anchor="reconciliation" />
    </>
  );
}
