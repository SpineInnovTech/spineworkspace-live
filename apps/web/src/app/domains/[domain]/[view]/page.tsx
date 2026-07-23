import { notFound } from "next/navigation";
import { DomainRouteShell } from "@/components/l1/domains/domain-route-shell";
import {
  domainRouteManifest,
  isValidDomainRoute,
} from "@/components/l1/domains/domain-route-manifest";

export function generateStaticParams() {
  return Object.entries(domainRouteManifest).flatMap(([domain, views]) =>
    views.filter((view) => view !== "dashboard").map((view) => ({ domain, view }))
  );
}

export default async function DomainViewPage({
  params,
}: {
  params: Promise<{ domain: string; view: string }>;
}) {
  const { domain, view } = await params;
  if (!isValidDomainRoute(domain, view)) notFound();
  return <DomainRouteShell domainId={domain} viewId={view} />;
}
