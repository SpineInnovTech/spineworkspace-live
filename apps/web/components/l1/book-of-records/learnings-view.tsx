"use client";

import { useEffect } from "react";
import { Lightbulb } from "lucide-react";
import { RecordsSurface } from "./records-surface";
import { useActiveContext } from "@/components/l1/workbench/active-context-provider";
import { TwinPlacement } from "@/components/l1/workbench/twin-placement";

export function BookOfRecordsLearningsView() {
  const { publishContext } = useActiveContext();
  useEffect(() => {
    publishContext({
      route: "/workspace/work/book-of-records/learnings",
      viewId: "learnings",
      eventType: "view.opened",
      metadata: { workState: "learnings" },
    });
  }, [publishContext]);

  return (
    <>
      <RecordsSurface
        eyebrow="Memory"
        title="Organizational learnings"
        summary="Retrospectives and promoted learnings under governed org memory."
        emptyTitle="No learnings in this slice"
        emptyBody="Learnings appear after triage → governance → publish into org_memory."
        icon={Lightbulb}
      />
      <TwinPlacement surface="book-of-records" anchor="learnings" />
    </>
  );
}
