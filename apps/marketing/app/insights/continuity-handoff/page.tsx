import type { Metadata } from "next";

import { MasterHeroPage } from "@/components/master-hero-page";
import { ROUTE_HERO } from "@/lib/route-content";

const hero = ROUTE_HERO["/insights/continuity-handoff"];

export const metadata: Metadata = {
  title: hero.title,
  description: hero.description,
  alternates: { canonical: "/insights/continuity-handoff" },
};

export default function Page() {
  return <MasterHeroPage hero={hero} />;
}
