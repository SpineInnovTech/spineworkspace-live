"use client";

import { ProjectionRecordList } from "@/components/projections/projection-record-list";

export interface SalesOpsDashboardProps {
  className?: string;
}

export function SalesOpsDashboard({ className }: SalesOpsDashboardProps = {}) {
  return (
    <div className={className ? `w-full h-full overflow-y-auto ${className}` : "w-full h-full overflow-y-auto"} data-testid="salesops-dashboard">
      <ProjectionRecordList label="Sales" />
    </div>
  );
}

export default SalesOpsDashboard;
