import { SPINE_OPEN_GRAPH_IMAGES } from "@/lib/spine-social";
import type { Metadata } from "next";

import { SecurityPage } from "@/components/pages/security-page";
import { ROUTE_HERO } from "@/lib/route-content";

const hero = ROUTE_HERO["/security"];

export const metadata: Metadata = {
  title: hero.title,
  description: hero.description,
  alternates: { canonical: "/security" },
  openGraph: {
    images: SPINE_OPEN_GRAPH_IMAGES,
    title: hero.title,
    description: hero.description,
    url: "/security",
  },
};

export default function Page() {
  return <SecurityPage />;
}
