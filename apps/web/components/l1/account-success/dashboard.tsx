"use client";

import { ProjectionRecordList } from "@/components/projections/projection-record-list";

export interface AccountSuccessDashboardProps {
  domain?: string;
  className?: string;
}

export function AccountSuccessDashboard({ className }: AccountSuccessDashboardProps = {}) {
  return (
    <div className={className ? `w-full h-full overflow-y-auto ${className}` : "w-full h-full overflow-y-auto"} data-testid="account-success-dashboard">
      <ProjectionRecordList label="Account Success" />
    </div>
  );
}

export default AccountSuccessDashboard;
