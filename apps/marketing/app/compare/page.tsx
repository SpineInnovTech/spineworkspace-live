import { SPINE_OPEN_GRAPH_IMAGES } from "@/lib/spine-social";
import type { Metadata } from "next";

import { ComparePage } from "@/components/pages/compare-page";
import { ROUTE_HERO } from "@/lib/route-content";

const hero = ROUTE_HERO["/compare"];

export const metadata: Metadata = {
  title: hero.title,
  description: hero.description,
  alternates: { canonical: "/compare" },
  openGraph: {
    images: SPINE_OPEN_GRAPH_IMAGES,
    title: hero.title,
    description: hero.description,
    url: "/compare",
  },
};

export default function Page() {
  return <ComparePage />;
}
