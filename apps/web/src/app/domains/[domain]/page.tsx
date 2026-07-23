import { notFound } from "next/navigation";
import { DomainRouteShell } from "@/components/l1/domains/domain-route-shell";
import { domainRouteIds, isValidDomainRoute } from "@/components/l1/domains/domain-route-manifest";

export function generateStaticParams() {
  return domainRouteIds.map((domain) => ({ domain }));
}

export default async function DomainDashboardPage({
  params,
}: {
  params: Promise<{ domain: string }>;
}) {
  const { domain } = await params;
  if (!isValidDomainRoute(domain)) notFound();
  return <DomainRouteShell domainId={domain} viewId="dashboard" />;
}
