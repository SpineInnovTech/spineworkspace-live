"use client";

import { useEffect } from "react";
import { Shield } from "lucide-react";
import { RecordsSurface } from "./records-surface";
import { useActiveContext } from "@/components/l1/workbench/active-context-provider";
import { TwinPlacement } from "@/components/l1/workbench/twin-placement";

export function BookOfRecordsComplianceView() {
  const { publishContext } = useActiveContext();
  useEffect(() => {
    publishContext({
      route: "/workspace/work/book-of-records/compliance",
      viewId: "compliance",
      eventType: "view.opened",
      metadata: { workState: "compliance" },
    });
  }, [publishContext]);

  return (
    <>
      <RecordsSurface
        eyebrow="Controls"
        title="Compliance"
        summary="Compliance status and control posture over canonical records."
        emptyTitle="No compliance metrics in this slice"
        emptyBody="Control status appears when compliance projections return tenant-scoped metrics."
        icon={Shield}
      />
      <TwinPlacement surface="book-of-records" anchor="compliance" />
    </>
  );
}
