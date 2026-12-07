import { PageHero } from "@/components/page-hero";
import { ProductFrame } from "@/components/product-frame";
import { ClaimNote, PageFinalCta } from "@/components/product-sections";
import { Section, SectionHeader } from "@/components/marketing/section";
import { MagicCard } from "@/components/ui/magic-card";
import { MarketingCtaLink } from "@/components/marketing-cta";
import { readSolutionTopic, SOLUTION_TOPICS, type SolutionTopicSlug } from "@/lib/public-solution-topics";
import type { RouteHero } from "@/lib/route-content";

export function SolutionTopicPage({ topic, hero }: { topic: NonNullable<ReturnType<typeof readSolutionTopic>>; hero: RouteHero }) {
  return (
    <ProductFrame>
      <PageHero hero={hero} />
      <Section id="approach">
        <SectionHeader headline={`How Spine Platform supports ${topic.name.toLowerCase()}`} />
        <ul className="grid gap-5 lg:grid-cols-2">
          {topic.sections.map(({ title, body }) => (
            <li key={title}>
              <MagicCard className="h-full" innerClassName="space-y-3 p-6">
                <p className="text-lg font-semibold text-foreground">{title}</p>
                <p className="text-base leading-relaxed text-muted-foreground">{body}</p>
              </MagicCard>
            </li>
          ))}
        </ul>
      </Section>
      <PageFinalCta titleId="solution-next" title="Explore your next step"
        lead="Availability depends on your sources, permissions and supported capabilities. Discuss your requirements before planning a rollout."
        actions={[topic.contact, { ...topic.related, variant: "secondary" }]} />
      <ClaimNote />
    </ProductFrame>
  );
}

const GROUPS: readonly { id: string; title: string; topics: readonly SolutionTopicSlug[] }[] = [
  { id: "technology", title: "Technology solutions", topics: ["enterprise-integration", "data-context", "enterprise-ai", "business-automation"] },
  { id: "business-outcomes", title: "Business outcomes", topics: ["business-intelligence", "continuity"] },
];

export function SolutionTopicDirectory() {
  return GROUPS.map(({ id, title, topics }) => (
    <Section key={id} id={id} variant={id === "technology" ? "white" : "soft"}>
      <SectionHeader headline={title} align="left" />
      <ul className="grid gap-5 sm:grid-cols-2">
        {topics.map((slug) => (
          <li key={slug}>
            <MagicCard className="h-full" innerClassName="flex h-full flex-col items-start gap-4 p-6">
              <p className="flex-1 text-base leading-relaxed text-muted-foreground">{SOLUTION_TOPICS[slug].intro}</p>
              <MarketingCtaLink href={`/solutions/${slug}`} variant="secondary" showArrow>
                {SOLUTION_TOPICS[slug].name}
              </MarketingCtaLink>
            </MagicCard>
          </li>
        ))}
      </ul>
    </Section>
  ));
}
