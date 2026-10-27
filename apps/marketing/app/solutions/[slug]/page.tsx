import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";

import { DomainDoor } from "@/components/domain-door";
import {
  launchSolutionByApexPath,
  launchSolutionOrigin,
  type LaunchSolutionId,
} from "@/lib/launch-solutions";
import { ROUTE_HERO } from "@/lib/route-content";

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
  return STATIC_SLUGS.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const path = `/solutions/${slug}` as const;
  const hero = ROUTE_HERO[path];
  if (!hero) return {};
  return {
    title: hero.title,
    description: hero.description,
    alternates: { canonical: path },
  };
}

export default async function Page({ params, searchParams }: Props) {
  const { slug } = await params;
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
  permanentRedirect(`${launchSolutionOrigin(door)}/`);
}
