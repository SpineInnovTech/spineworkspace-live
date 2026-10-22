import { PageHero } from "@/components/page-hero";
import { ProductFrame } from "@/components/product-frame";
import { ClaimNote } from "@/components/product-sections";
import type { RouteHero } from "@/lib/route-content";

/**
 * Thin page renderer used by the routes still awaiting their full body. It
 * shows the page's master hero (eyebrow, one H1, intro, CTAs) so navigation
 * never 404s while the deeper body is built. One H1 per page (section 26.H).
 */
export function MasterHeroPage({ hero }: { hero: RouteHero }) {
  return (
    <ProductFrame>
      <PageHero hero={hero} />
      <ClaimNote />
    </ProductFrame>
  );
}
