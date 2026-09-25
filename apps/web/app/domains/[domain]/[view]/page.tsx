import { notFound } from "next/navigation";
import { DomainRouteShell } from "@/components/l1/domain-route-shell";
import { isValidDomainRoute } from "@/components/l1/domain-route-manifest";

interface DomainViewPageProps {
  params: Promise<{ domain: string; view: string }>;
}

export default async function DomainViewPage({ params }: DomainViewPageProps) {
  const { domain, view } = await params;

  if (!isValidDomainRoute(domain, view)) {
    notFound();
  }

  return <DomainRouteShell domainId={domain} viewId={view} />;
}

export function generateStaticParams() {
  // Import dynamically to avoid client-module boundary issues
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { domainRouteManifest } = require("@/components/l1/domain-route-manifest");
  const params: Array<{ domain: string; view: string }> = [];
  for (const [domain, views] of Object.entries(domainRouteManifest as Record<string, string[]>)) {
    for (const view of views) {
      params.push({ domain, view });
    }
  }
  return params;
}