import { Metadata } from "next";
import { headers } from "next/headers";

import { DomainDoor } from "@/components/domain-door";
import { LensAuthDoor } from "@/components/lens-auth-door";
import { ProductFrame } from "@/components/product-frame";
import { marketingFontClassName } from "./fonts";
import { domainDoorContent } from "@/lib/domain-door-content";
import { launchSolutionByHost } from "@/lib/launch-solutions";
import { MARKETING_POSITIONING } from "@/lib/marketing-positioning";
import { getLensFromHost, lensDoorHost } from "@/lib/workspace-lenses";
import { marketingRequestHost } from "@/lib/public-request-origin";

export async function generateMetadata(): Promise<Metadata> {
  const host = marketingRequestHost(await headers());
  const lens = getLensFromHost(host);
  const launch = lens ? launchSolutionByHost(lens.hostLabel) : null;

  if (launch) {
    const door = domainDoorContent(launch.id);
    const hero = door.hero;
    const origin = `https://${launch.hostLabel}.spineworkspace.com`;
    return {
      title: hero.title,
      description: hero.description,
      alternates: { canonical: `${origin}/` },
      openGraph: {
        title: hero.title,
        description: hero.description,
        url: `${origin}/`,
      },
    };
  }

  if (lens) {
    const origin = `https://${lens.hostLabel}.spineworkspace.com`;
    const title = `${lens.title} — SpineWorkspace`;
    const description = lens.body;
    return {
      title,
      description,
      alternates: { canonical: `${origin}/` },
      openGraph: {
        title,
        description,
        url: `${origin}/`,
      },
    };
  }

  return {
    title: "SpineWorkspace — Humans Govern. AI Helps.",
    description: MARKETING_POSITIONING.summary,
    alternates: { canonical: "/" },
    openGraph: {
      title: MARKETING_POSITIONING.social.title,
      description: MARKETING_POSITIONING.social.description,
      url: "/",
    },
  };
}

export default async function Home() {
  const host = marketingRequestHost(await headers());
  const lens = getLensFromHost(host);
  const launch = lens ? launchSolutionByHost(lens.hostLabel) : null;

  if (launch) {
    // A solution composition host shares its door's page but keeps its own sign-in label.
    return <DomainDoor id={launch.id} entryHostLabel={lensDoorHost(host) ?? undefined} />;
  }

  if (lens) {
    return <LensAuthDoor lens={lens} fontClassName={marketingFontClassName} />;
  }

  const { SpineMarketingHome } = await import("@/components/home/spine-marketing-home");
  return (
    <ProductFrame>
      <SpineMarketingHome />
    </ProductFrame>
  );
}
