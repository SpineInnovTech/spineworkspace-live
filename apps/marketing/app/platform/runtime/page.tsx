import type { Metadata } from "next";

import { MasterHeroPage } from "@/components/master-hero-page";
import { ROUTE_HERO } from "@/lib/route-content";

const hero = ROUTE_HERO["/platform/runtime"];

export const metadata: Metadata = {
  title: hero.title,
  description: hero.description,
  alternates: { canonical: "/platform/runtime" },
};

export default function Page() {
  return <MasterHeroPage hero={hero} />;
}
