import { notFound } from "next/navigation";
import { WorkbenchRoute } from "../../../../_components/route-views";
import {
  DEPARTMENT_IDS,
  isDepartment,
  modulesForDepartment,
} from "../../../../_lib/workbench-routes";

export function generateStaticParams() {
  return DEPARTMENT_IDS.flatMap((department) =>
    modulesForDepartment(department).map((module) => ({ department, module }))
  );
}

export default async function Page({
  params,
}: {
  params: Promise<{ department: string; module: string }>;
}) {
  const { department, module } = await params;
  if (!isDepartment(department) || !modulesForDepartment(department).includes(module as never)) {
    notFound();
  }
  return <WorkbenchRoute routeBase={`/workspace/${department}`} />;
}
