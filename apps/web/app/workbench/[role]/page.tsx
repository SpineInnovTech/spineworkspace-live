"use client";

import React, { Suspense } from "react";
import { useParams } from "next/navigation";
import { Skeleton } from "@/components/ui/skeleton";
import {
  FounderDashboard,
  SalesDashboard,
  CSDashboard,
  MarketingDashboard,
  FinanceDashboard,
  OperationsDashboard,
  ProductDashboard,
  EngineeringDashboard,
  AdminDashboard,
} from "@/components/workbench/dashboards";

const DASHBOARDS: Record<string, React.ComponentType> = {
  founder: FounderDashboard,
  sales: SalesDashboard,
  "customer-success": CSDashboard,
  marketing: MarketingDashboard,
  finance: FinanceDashboard,
  operations: OperationsDashboard,
  product: ProductDashboard,
  engineering: EngineeringDashboard,
  admin: AdminDashboard,
};

function DashboardSkeleton() {
  return (
    <div className="space-y-8 p-6">
      <Skeleton className="h-10 w-64" />
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {Array(3)
          .fill(0)
          .map((_, i) => (
            <Skeleton key={i} className="h-32" />
          ))}
      </div>
    </div>
  );
}

export default function WorkbenchPage() {
  const params = useParams();
  const role = params.role as string;

  const DashboardComponent = DASHBOARDS[role];

  if (!DashboardComponent) {
    return (
      <div className="p-6 text-center">
        <p className="text-muted-foreground">Role "{role}" not found</p>
      </div>
    );
  }

  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <DashboardComponent />
    </Suspense>
  );
}
