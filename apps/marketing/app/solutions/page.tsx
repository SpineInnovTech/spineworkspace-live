import type { Metadata } from "next";

import { SolutionsOverviewPage } from "@/components/pages/solutions-overview-page";
import { ROUTE_HERO } from "@/lib/route-content";

const hero = ROUTE_HERO["/solutions"];

export const metadata: Metadata = {
  title: hero.title,
  description: hero.description,
  alternates: { canonical: "/solutions" },
  openGraph: {
    title: hero.title,
    description: hero.description,
    url: "/solutions",
  },
};

export default function Page() {
  return <SolutionsOverviewPage />;
}
