"use client";

import { ProjectionRecordList } from "@/components/projections/projection-record-list";

export function CockpitView() {
  return (
    <div className="w-full h-full overflow-y-auto" data-testid="cockpit-view">
      <ProjectionRecordList label="Organization" />
    </div>
  );
}

export default CockpitView;
