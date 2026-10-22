import type { Metadata } from "next";

import { InsightsOverviewPage } from "@/components/pages/insights-overview-page";
import { ROUTE_HERO } from "@/lib/route-content";

const hero = ROUTE_HERO["/insights"];

export const metadata: Metadata = {
  title: hero.title,
  description: hero.description,
  alternates: { canonical: "/insights" },
};

export default function Page() {
  return <InsightsOverviewPage />;
}
