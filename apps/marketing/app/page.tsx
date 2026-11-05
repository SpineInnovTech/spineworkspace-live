import { Metadata } from "next";
import { headers } from "next/headers";

import { DomainDoor } from "@/components/domain-door";
import { LensAuthDoor } from "@/components/lens-auth-door";
import { ProductFrame } from "@/components/product-frame";
import { ProductHome } from "@/components/product-home";
import { marketingFontClassName } from "./fonts";
import { domainDoorContent } from "@/lib/domain-door-content";
import { launchSolutionByHost } from "@/lib/launch-solutions";
import { MARKETING_POSITIONING } from "@/lib/marketing-positioning";
import { getLensFromHost } from "@/lib/workspace-lenses";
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
    title: "Spine Intelligence Platform — Shared business context. Governed intelligence.",
    description: MARKETING_POSITIONING.platform.supporting,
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
    return <DomainDoor id={launch.id} />;
  }

  if (lens) {
    return <LensAuthDoor lens={lens} fontClassName={marketingFontClassName} />;
  }

  return (
    <ProductFrame>
      <ProductHome />
    </ProductFrame>
  );
}
