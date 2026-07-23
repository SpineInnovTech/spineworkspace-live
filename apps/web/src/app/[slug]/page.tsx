import { notFound } from "next/navigation";
import { MarketingPage } from "../_components/route-views";
import { MARKETING_SLUGS, type MarketingSlug } from "../_lib/workbench-routes";

export function generateStaticParams() {
  return MARKETING_SLUGS.map((slug) => ({ slug }));
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!MARKETING_SLUGS.includes(slug as MarketingSlug)) notFound();
  return <MarketingPage slug={slug} />;
}
