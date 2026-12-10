import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { PageHero } from "@/components/page-hero";
import { ProductFrame } from "@/components/product-frame";
import { INDUSTRIES } from "@/components/pages/registry-public-page";
import { Button } from "@/components/ui/button";

export function generateStaticParams() {
  return INDUSTRIES.map((industry) => ({ slug: industry.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const industry = INDUSTRIES.find((item) => item.slug === slug);
  if (!industry) return {};
  return {
    title: `${industry.name} — SpineWorkspace`,
    description: industry.summary,
    alternates: { canonical: `/industries/${industry.slug}` },
  };
}

export default async function IndustryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const industry = INDUSTRIES.find((item) => item.slug === slug);
  if (!industry) notFound();

  return (
    <ProductFrame>
      <PageHero
        badge="Industry"
        headline={industry.name}
        subhead={industry.summary}
        primaryCta={{ label: "Choose a domain", href: "/domains" }}
        secondaryCta={{ label: "All industries", href: "/industries" }}
      />
      <section className="mx-auto flex max-w-7xl flex-wrap gap-3 px-5 py-12 sm:px-8">
        {INDUSTRIES.map((item) => (
          <Button key={item.slug} asChild variant={item.slug === industry.slug ? "default" : "outline"} className="min-h-11">
            <Link href={`/industries/${item.slug}`} aria-current={item.slug === industry.slug ? "page" : undefined}>
              {item.name}
            </Link>
          </Button>
        ))}
      </section>
    </ProductFrame>
  );
}
