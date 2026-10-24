import { SPINE_OPEN_GRAPH_IMAGES } from "@/lib/spine-social";
import type { Metadata } from "next";

import { PlatformOverviewPage } from "@/components/pages/platform-overview-page";
import { ROUTE_HERO } from "@/lib/route-content";

const hero = ROUTE_HERO["/platform"];

export const metadata: Metadata = {
  title: hero.title,
  description: hero.description,
  alternates: { canonical: "/platform" },
  openGraph: {
    images: SPINE_OPEN_GRAPH_IMAGES,
    title: hero.title,
    description: hero.description,
    url: "/platform",
  },
};

export default function Page() {
  return <PlatformOverviewPage />;
}
