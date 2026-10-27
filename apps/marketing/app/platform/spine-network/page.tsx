import type { Metadata } from "next";

import { SpineNetworkPage } from "@/components/pages/spine-network-page";
import { ROUTE_HERO } from "@/lib/route-content";

const hero = ROUTE_HERO["/platform/spine-network"];

export const metadata: Metadata = {
  title: hero.title,
  description: hero.description,
  alternates: { canonical: "/platform/spine-network" },
  openGraph: {
    title: hero.title,
    description: hero.description,
    url: "/platform/spine-network",
  },
};

export default function Page() {
  return <SpineNetworkPage />;
}
