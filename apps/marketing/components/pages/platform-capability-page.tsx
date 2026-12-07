import { PageHero } from "@/components/page-hero";
import { ProductFrame } from "@/components/product-frame";
import { Section, SectionHeader } from "@/components/marketing/section";
import { MarketingCtaLink } from "@/components/marketing-cta";
import { MagicCard } from "@/components/ui/magic-card";
import { PLATFORM_PAGES, type PlatformPageSlug } from "@/lib/public-platform-pages";

export function PlatformCapabilityPage({ slug }: { slug: PlatformPageSlug }) {
  const { hero, section, entries, ordered, boundary, related } = PLATFORM_PAGES[slug];
  const List = ordered ? "ol" : "ul";
  return (
    <ProductFrame>
      <PageHero hero={hero} />
      <Section id={section.id} className="scroll-mt-24">
        <SectionHeader headline={section.headline} body={section.body} align="left" />
        <List className={ordered ? "grid max-w-4xl gap-3" : "grid gap-5 md:grid-cols-2"}>
          {entries.map(({ title, body }, index) => (
            <li key={title}>
              <MagicCard className="h-full" innerClassName="flex h-full items-start gap-4 p-6">
                {ordered && <span aria-hidden="true" className="shrink-0 rounded-full border bg-muted px-3 py-2 text-sm font-semibold text-foreground">{index + 1}</span>}
                <div className="min-w-0 space-y-2">
                  <p className="text-lg font-semibold text-foreground">{title}</p>
                  <p className="text-base leading-relaxed text-muted-foreground">{body}</p>
                </div>
              </MagicCard>
            </li>
          ))}
        </List>
      </Section>
      <Section variant="soft">
        <SectionHeader headline={boundary.title} body={boundary.body} align="left" />
        <div className="flex flex-wrap gap-3">
          <MarketingCtaLink href={related.href} showArrow>{related.label}</MarketingCtaLink>
          <MarketingCtaLink href="/platform#platform-components" variant="secondary">All Platform capabilities</MarketingCtaLink>
        </div>
      </Section>
    </ProductFrame>
  );
}
