import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";

import { DomainDoor } from "@/components/domain-door";
import { SolutionTopicPage } from "@/components/pages/solution-topic-page";
import { readSolutionTopic, SOLUTION_TOPIC_SLUGS } from "@/lib/public-solution-topics";
import {
  launchSolutionByApexPath,
  launchSolutionHref,
  type LaunchSolutionId,
} from "@/lib/launch-solutions";
import { routeHero } from "@/lib/route-content";

type Props = {
  params: Promise<{ slug: string }>;
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
};

const STATIC_SLUGS: LaunchSolutionId[] = [
  "revops",
  "marketing",
  "content",
  "service",
  "support",
  "productengineering",
  "humanresources",
  "legal",
  "founderops",
  "personal",
  "ops",
];

export function generateStaticParams() {
  return [...STATIC_SLUGS, ...SOLUTION_TOPIC_SLUGS].map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const path = `/solutions/${slug}` as const;
  const hero = routeHero(path);
  if (!hero) return {};
  return {
    title: hero.title,
    description: hero.description,
    alternates: { canonical: path },
    ...(readSolutionTopic(slug) && { openGraph: { title: hero.heading, description: hero.description, url: path } }),
  };
}

export default async function Page({ params, searchParams }: Props) {
  const { slug } = await params;
  const topic = readSolutionTopic(slug);
  const hero = topic ? routeHero(`/solutions/${slug}`) : null;
  if (topic && hero) return <SolutionTopicPage topic={topic} hero={hero} />;
  const sp = searchParams ? await searchParams : {};
  const isPreview = sp.preview === "1" || process.env.NODE_ENV === "development";

  const door = launchSolutionByApexPath(`/solutions/${slug}`);
  if (!door) {
    notFound();
  }

  // In local development or with ?preview=1, render the DomainDoor directly
  if (isPreview) {
    return <DomainDoor id={door.id} />;
  }

  // In production apex navigation, permanentRedirect to subdomain door
  permanentRedirect(launchSolutionHref(door));
}
