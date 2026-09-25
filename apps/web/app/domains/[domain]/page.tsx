import { notFound } from "next/navigation";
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
}

export default async function DomainLandingPage({ params }: DomainLandingPageProps) {
  const { domain: publicName } = await params;

  const internalId = resolveDomainId(publicName);
  if (!internalId || !domainRouteManifest[internalId]) {
    notFound();
  }

  return <DomainLandingContent domainId={internalId} publicName={publicName} />;
}