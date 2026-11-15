"use client";

import { Card } from "@/components/ui/card";
import { ProjectionStateView } from "@/components/projections/projection-state-view";

/**
 * Spine timeline surface — empty until `/api/spine/timeline` (or gateway equivalent) is bound.
 */
export function OperationalTimeline() {
  return (
    <Card className="p-6">
      <ProjectionStateView
        state="empty"
        message="Operational timeline events appear when authorized Spine timeline read is bound."
      />
    </Card>
  );
}
