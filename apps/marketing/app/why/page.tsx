import { SPINE_OPEN_GRAPH_IMAGES } from "@/lib/spine-social";
import type { Metadata } from "next";

import { WhyPage } from "@/components/pages/why-page";
import { ROUTE_HERO } from "@/lib/route-content";

const hero = ROUTE_HERO["/why"];

export const metadata: Metadata = {
  title: hero.title,
  description: hero.description,
  alternates: { canonical: "/why" },
  openGraph: {
    images: SPINE_OPEN_GRAPH_IMAGES,
    title: hero.title,
    description: hero.description,
    url: "/why",
  },
};

export default function Page() {
  return <WhyPage />;
}
