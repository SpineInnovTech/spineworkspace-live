"use client";

import { ProjectionRecordList } from "@/components/projections/projection-record-list";

export function CSTodayView() {
  return (
    <div className="w-full h-full overflow-y-auto" data-testid="cs-today-view">
      <ProjectionRecordList label="Account Success" />
    </div>
  );
}

export default CSTodayView;
