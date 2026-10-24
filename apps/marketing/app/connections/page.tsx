import { SPINE_OPEN_GRAPH_IMAGES } from "@/lib/spine-social";
import type { Metadata } from "next";

import { ConnectionsPage } from "@/components/pages/connections-page";
import { ROUTE_HERO } from "@/lib/route-content";

const hero = ROUTE_HERO["/connections"];

export const metadata: Metadata = {
  title: hero.title,
  description: hero.description,
  alternates: { canonical: "/connections" },
  openGraph: {
    images: SPINE_OPEN_GRAPH_IMAGES,
    title: hero.title,
    description: hero.description,
    url: "/connections",
  },
};

export default function Page() {
  return <ConnectionsPage />;
}
