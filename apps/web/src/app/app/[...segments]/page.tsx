import { notFound } from "next/navigation";
import { WorkbenchRoute } from "../../_components/route-views";
import { LEGACY_APP_MODULES } from "../../_lib/workbench-routes";

const routes = [
  ...LEGACY_APP_MODULES.map((module) => [module]),
  ...LEGACY_APP_MODULES.map((module) => ["work", module]),
  ...LEGACY_APP_MODULES.map((module) => ["personal", module]),
];

export function generateStaticParams() {
  return routes.map((segments) => ({ segments }));
}

export default async function Page({ params }: { params: Promise<{ segments: string[] }> }) {
  const { segments } = await params;
  const isKnownRoute = routes.some(
    (route) =>
      route.length === segments.length && route.every((part, index) => part === segments[index])
  );
  if (!isKnownRoute) notFound();
  return <WorkbenchRoute />;
}
