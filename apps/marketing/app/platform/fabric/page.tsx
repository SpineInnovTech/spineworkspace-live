import type { Metadata } from "next";

import { FabricPage } from "@/components/pages/fabric-page";
import { ROUTE_HERO } from "@/lib/route-content";

const hero = ROUTE_HERO["/platform/fabric"];

export const metadata: Metadata = {
  title: hero.title,
  description: hero.description,
  alternates: { canonical: "/platform/fabric" },
  openGraph: {
    title: hero.title,
    description: hero.description,
    url: "/platform/fabric",
  },
};

export default function Page() {
  return <FabricPage />;
}
