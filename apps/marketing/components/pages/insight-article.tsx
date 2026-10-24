import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { PageHero } from "@/components/page-hero";
import { ProductFrame } from "@/components/product-frame";
import type { RouteHero } from "@/lib/route-content";
export type InsightSection = { heading: string; body: string[] };
export function InsightArticle({ hero, category, byline, sections, closing, cta }: {
  hero: RouteHero; category: string; byline: string; sections: InsightSection[]; closing: string; cta: { label: string; href: string };
}) {
  return <ProductFrame><PageHero hero={{ ...hero, visualSlug: undefined, primary: undefined, secondary: undefined }} />
    <article className="ws-short-article"><p className="ws-article-byline">{category} · {byline}</p><ol>{sections.map((section, index) => <li key={section.heading}><span className="ws-article-number">0{index + 1}</span><div><h2>{section.heading}</h2>{section.body.map(paragraph => <p key={paragraph}>{paragraph}</p>)}</div></li>)}</ol><blockquote>{closing}</blockquote>
      <Link className="ws-story-link" href={cta.href}>{cta.label}<ArrowRight size={15} aria-hidden="true" /></Link>
    </article>
  </ProductFrame>;
}
