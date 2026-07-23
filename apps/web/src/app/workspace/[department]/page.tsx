import { notFound } from "next/navigation";
import { WorkbenchRoute } from "../../_components/route-views";
import { DEPARTMENT_IDS, isDepartment } from "../../_lib/workbench-routes";

export function generateStaticParams() {
  return DEPARTMENT_IDS.map((department) => ({ department }));
}

export default async function Page({ params }: { params: Promise<{ department: string }> }) {
  const { department } = await params;
  if (!isDepartment(department)) notFound();
  return <WorkbenchRoute routeBase={`/workspace/${department}`} />;
}
