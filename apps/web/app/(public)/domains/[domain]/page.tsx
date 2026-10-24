import { notFound, redirect } from "next/navigation";
import { publicSolutionEntryUrl } from "@spineworkspace/workbench-config";
import { resolveDomainId } from "@/lib/domain-aliases";
import { domainRouteManifest } from "@/components/l1/domain-route-manifest";
import { DomainLandingContent } from "./landing-content";

/**
 * /domains/[domain] — public domain landing page.
 *
 * Resolves public domain names (sales, productengineering) to internal
 * canonical IDs (salesops, product-engineering) via the alias map.
 *
 * Does NOT expose operational views, Spine data, or Twin context.
 * CTA routes to /login with entry_domain preserved for post-auth routing.
 */

interface DomainLandingPageProps {
  params: Promise<{ domain: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function DomainLandingPage({ params, searchParams }: DomainLandingPageProps) {
  const { domain: publicName } = await params;

  const values = await searchParams;
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(values)) if (typeof value === "string") query.set(key, value);
  const target = publicSolutionEntryUrl(publicName, query.toString());
  if (target) redirect(target);

  const internalId = resolveDomainId(publicName);
  if (!internalId || !domainRouteManifest[internalId]) {
    notFound();
  }

  return <DomainLandingContent domainId={internalId} publicName={publicName} />;
}