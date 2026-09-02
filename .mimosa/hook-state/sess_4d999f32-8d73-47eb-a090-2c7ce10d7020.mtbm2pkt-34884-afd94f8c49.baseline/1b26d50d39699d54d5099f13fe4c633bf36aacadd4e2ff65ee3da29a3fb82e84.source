import { RoleBasedWorkbench } from "@/components/workbench/role-based-workbench";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Workbench – Department Views",
  description: "Your role-based departmental workbench with entities, KPIs, and views",
};

export default function WorkbenchPage() {
  // In production, user role/department would come from auth context
  // For now using defaults
  return <RoleBasedWorkbench userRole="finance_manager" userDepartment="Finance" />;
}
