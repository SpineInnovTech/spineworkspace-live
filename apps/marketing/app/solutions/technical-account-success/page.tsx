import type { Metadata } from "next";
import { permanentRedirect } from "next/navigation";

import { DomainDoor } from "@/components/domain-door";
import { launchSolutionByApexPath, launchSolutionOrigin } from "@/lib/launch-solutions";
import { ROUTE_HERO } from "@/lib/route-content";

const PATH = "/solutions/technical-account-success" as const;
const hero = ROUTE_HERO[PATH];

export const metadata: Metadata = {
  title: hero.title,
  description: hero.description,
  alternates: { canonical: PATH },
};

export default async function Page({
  searchParams,
}: {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = searchParams ? await searchParams : {};
  const isPreview = sp.preview === "1" || process.env.NODE_ENV === "development";
  const door = launchSolutionByApexPath(PATH);
  if (!door) return null;

  if (isPreview) {
    return <DomainDoor id={door.id} />;
  }

  permanentRedirect(`${launchSolutionOrigin(door)}/`);
}
