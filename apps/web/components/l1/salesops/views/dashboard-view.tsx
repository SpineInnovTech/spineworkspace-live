"use client";

import { ProjectionRecordList } from "@/components/projections/projection-record-list";

export function SalesopsDashboardView() {
  return (
    <div className="w-full h-full overflow-y-auto" data-testid="salesops-dashboard-view">
      <ProjectionRecordList label="Sales" />
    </div>
  );
}

export default SalesopsDashboardView;
