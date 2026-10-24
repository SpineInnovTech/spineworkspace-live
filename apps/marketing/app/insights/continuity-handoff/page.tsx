import { SPINE_OPEN_GRAPH_IMAGES } from "@/lib/spine-social";
import type { Metadata } from "next";

import { ContinuityHandoffInsightPage } from "@/components/pages/continuity-handoff-insight-page";
import { ROUTE_HERO } from "@/lib/route-content";

const hero = ROUTE_HERO["/insights/continuity-handoff"];

export const metadata: Metadata = {
  title: hero.title,
  description: hero.description,
  alternates: { canonical: "/insights/continuity-handoff" },
  openGraph: {
    images: SPINE_OPEN_GRAPH_IMAGES,
    title: hero.title,
    description: hero.description,
    url: "/insights/continuity-handoff",
  },
};

export default function Page() {
  return <ContinuityHandoffInsightPage />;
}
