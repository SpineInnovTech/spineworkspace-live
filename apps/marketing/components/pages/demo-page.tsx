import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PageHero } from "@/components/page-hero";
import { ProductFrame } from "@/components/product-frame";
import { WorkbenchHeroPreview } from "@/components/workbench/workbench-hero-preview";
import { ROUTE_HERO } from "@/lib/route-content";
export function DemoPage() {
  return <ProductFrame>
    <PageHero hero={{ ...ROUTE_HERO["/demo"], visualSlug: undefined }} />
    <section className="ws-home-section" aria-label="Interactive illustrative walkthrough"><p className="ws-example-disclosure">Illustrative example · Fictional account scenario</p><div className="ws-demo-product"><WorkbenchHeroPreview /></div><p className="ws-demo-caption">Northstar’s account review is approaching. Its integration milestone needs confirmation. Review the evidence before making a new commitment.</p></section>
    <section className="ws-final-cta ws-page-final-cta"><h2>See what this could look like for your work.</h2><Link className="ws-btn ws-btn-primary" href="/get-started">Bring a workflow<ArrowRight size={16} aria-hidden="true" /></Link></section>
  </ProductFrame>;
}
