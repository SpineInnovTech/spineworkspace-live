import { SPINE_OPEN_GRAPH_IMAGES } from "@/lib/spine-social";
import type { Metadata } from "next";

import { HowItWorksPage } from "@/components/pages/how-it-works-page";
import { ROUTE_HERO } from "@/lib/route-content";

const hero = ROUTE_HERO["/how-it-works"];

export const metadata: Metadata = {
  title: hero.title,
  description: hero.description,
  alternates: { canonical: "/how-it-works" },
  openGraph: {
    images: SPINE_OPEN_GRAPH_IMAGES,
    title: hero.title,
    description: hero.description,
    url: "/how-it-works",
  },
};

export default function Page() {
  return <HowItWorksPage />;
}
