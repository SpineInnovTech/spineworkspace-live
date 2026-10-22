import type { Metadata } from "next";

import { WhyPage } from "@/components/pages/why-page";
import { ROUTE_HERO } from "@/lib/route-content";

const hero = ROUTE_HERO["/why"];

export const metadata: Metadata = {
  title: hero.title,
  description: hero.description,
  alternates: { canonical: "/why" },
  openGraph: {
    title: hero.title,
    description: hero.description,
    url: "/why",
  },
};

export default function Page() {
  return <WhyPage />;
}
